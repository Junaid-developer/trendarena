import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  CATEGORIES,
  DEFAULT_AD_CONFIG,
  LEGAL_PAGES,
  getCategoryBySlug,
  isSafeHttpOrLocalUrl,
  slugify,
} from './src/shared/categories.ts';
import type {
  AdConfig,
  AdPlacementId,
  Article,
  ArticleFormat,
  ArticleStatus,
  ContactMessageRecord,
  FixtureItem,
  ProfileItem,
  SubscriberRecord,
} from './src/shared/types.ts';
import { SEED_ARTICLES, SEED_FIXTURES, SEED_PROFILES } from './server/seedData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IS_PROD = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');

// Vercel functions have an ephemeral, read-only deployment filesystem.
// Local development keeps the JSON store; Vercel serves seeded read-only content.
if (!process.env.VERCEL) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Server-only Gemini client (never exposed to browser)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim() || '';
const ai = GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

interface StoredData {
  articles: Article[];
  fixtures: FixtureItem[];
  profiles: ProfileItem[];
  adConfig: AdConfig;
  subscribers: SubscriberRecord[];
  messages: ContactMessageRecord[];
  adminPasswordHash: string | null; // format: salt:hash (scrypt)
}

function loadStore(): StoredData {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoredData>;
      return {
        articles: Array.isArray(parsed.articles) ? parsed.articles : SEED_ARTICLES,
        fixtures: Array.isArray(parsed.fixtures) ? parsed.fixtures : SEED_FIXTURES,
        profiles: Array.isArray(parsed.profiles) ? parsed.profiles : SEED_PROFILES,
        adConfig: parsed.adConfig?.slots ? parsed.adConfig : DEFAULT_AD_CONFIG,
        subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
        messages: Array.isArray(parsed.messages) ? parsed.messages : [],
        adminPasswordHash:
          typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
      };
    }
  } catch (err) {
    console.error('Failed to read store.json, initializing fresh seed store:', err);
  }

  const initial: StoredData = {
    articles: SEED_ARTICLES,
    fixtures: SEED_FIXTURES,
    profiles: SEED_PROFILES,
    adConfig: DEFAULT_AD_CONFIG,
    subscribers: [],
    messages: [],
    adminPasswordHash: null,
  };
  if (!process.env.VERCEL) saveStore(initial);
  return initial;
}

function saveStore(data: StoredData): void {
  if (process.env.VERCEL) {
    throw new Error('Persistent storage is not configured for this deployment.');
  }
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store = loadStore();

// Crypto helpers for server-side admin authentication
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function verifyEnvPasscode(candidate: string): boolean {
  const configured = process.env.ADMIN_PASSCODE?.trim();
  if (!configured) return false;
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(a, b);
}

// Ephemeral in-memory session store (no localStorage tokens on client)
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const sessions = new Map<string, number>();

function createSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function isValidSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const exp = sessions.get(token);
  if (!exp) return false;
  if (Date.now() > exp) {
    sessions.delete(token);
    return false;
  }
  return true;
}

// Periodic cleanup of expired sessions
setInterval(() => {
  const now = Date.now();
  for (const [tok, exp] of sessions.entries()) {
    if (now > exp) sessions.delete(tok);
  }
}, 1000 * 60 * 15).unref();

// Lightweight in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(keyPrefix: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
    }
    bucket.count += 1;
    return next();
  };
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  if (!isValidSessionToken(token)) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in to the TrendArena CMS.' });
  }
  return next();
}

function resolveBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL') {
    try {
      return new URL(envUrl).origin;
    } catch {
      // fall through
    }
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const VALID_FORMATS: Set<string> = new Set([
  'news',
  'preview',
  'result',
  'schedule',
  'team-profile',
  'player-profile',
  'tournament',
  'analysis',
  'interview',
  'feature',
]);

const VALID_STATUSES: Set<string> = new Set(['published', 'draft']);
const VALID_AD_NETWORKS: Set<string> = new Set(['none', 'adsterra', 'monetag']);
const VALID_SLOTS: AdPlacementId[] = [
  'header-banner',
  'below-featured',
  'between-listings',
  'article-content',
  'sidebar-unit',
  'footer-banner',
];

// File upload image signature detection (prevents spoofed MIME uploads)
function detectImageExtension(buffer: Buffer): '.png' | '.jpg' | '.webp' | '.gif' | null {
  if (buffer.length < 12) return null;
  // PNG
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return '.png';
  }
  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }
  // GIF
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) {
    return '.gif';
  }
  // WEBP (RIFF....WEBP)
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));

// Until a durable database is connected, keep the Vercel deployment read-only.
// AI analysis remains available when its server-side key is configured.
app.use((req, res, next) => {
  if (
    process.env.VERCEL &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) &&
    req.path !== '/api/ai/analyze'
  ) {
    return res.status(503).json({
      error: 'This feature is temporarily unavailable until persistent storage is configured.',
    });
  }
  return next();
});

// Security headers (iframe-compatible)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Serve validated uploaded images strictly from UPLOAD_DIR
app.get('/api/uploads/:filename', (req, res) => {
  const filename = path.basename(String(req.params.filename || ''));
  if (!/^[a-zA-Z0-9._-]+\.(png|jpg|webp|gif)$/.test(filename)) {
    return res.status(400).json({ error: 'Invalid filename' });
  }
  const resolvedPath = path.resolve(UPLOAD_DIR, filename);
  if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
    return res.status(404).json({ error: 'Image not found' });
  }
  return res.sendFile(resolvedPath);
});

// --- SEO Routes: robots.txt & sitemap.xml ---
app.get('/robots.txt', (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.send(body);
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  const today = new Date().toISOString().slice(0, 10);
  const urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [
    { loc: `${baseUrl}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
    { loc: `${baseUrl}/sports`, lastmod: today, changefreq: 'daily', priority: '0.9' },
    { loc: `${baseUrl}/entertainment`, lastmod: today, changefreq: 'daily', priority: '0.9' },
    { loc: `${baseUrl}/search`, lastmod: today, changefreq: 'weekly', priority: '0.5' },
  ];

  for (const cat of CATEGORIES) {
    urls.push({
      loc: `${baseUrl}/category/${cat.slug}`,
      lastmod: today,
      changefreq: 'daily',
      priority: '0.8',
    });
  }

  for (const legal of LEGAL_PAGES) {
    urls.push({
      loc: `${baseUrl}${legal.path}`,
      lastmod: today,
      changefreq: 'monthly',
      priority: '0.4',
    });
  }

  for (const article of store.articles.filter((a) => a.status === 'published')) {
    urls.push({
      loc: `${baseUrl}/article/${article.slug}`,
      lastmod: (article.updatedAt || article.publishedAt).slice(0, 10),
      changefreq: 'weekly',
      priority: article.featured ? '0.9' : '0.7',
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${escapeXml(u.changefreq)}</changefreq>
    <priority>${escapeXml(u.priority)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  return res.send(xml);
});

// --- Public Content Endpoints ---
app.get('/api/articles', (req, res) => {
  const { section, category, format, q, featured, trending, limit } = req.query;
  let items = store.articles.filter((a) => a.status === 'published');

  if (typeof section === 'string' && (section === 'sports' || section === 'entertainment')) {
    items = items.filter((a) => a.section === section);
  }
  if (typeof category === 'string' && category.trim()) {
    items = items.filter((a) => a.categorySlug === category.trim());
  }
  if (typeof format === 'string' && VALID_FORMATS.has(format)) {
    items = items.filter((a) => a.format === format);
  }
  if (featured === 'true') {
    items = items.filter((a) => a.featured);
  }
  if (trending === 'true') {
    items = items.filter((a) => a.trending);
  }
  if (typeof q === 'string' && q.trim()) {
    const query = q.trim().toLowerCase();
    items = items.filter(
      (a) =>
        a.title.toLowerCase().includes(query) ||
        a.excerpt.toLowerCase().includes(query) ||
        a.tags.some((t) => t.toLowerCase().includes(query)) ||
        a.categorySlug.toLowerCase().includes(query)
    );
  }

  items = [...items].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  const parsedLimit = Number(limit);
  if (Number.isFinite(parsedLimit) && parsedLimit > 0) {
    items = items.slice(0, Math.min(parsedLimit, 100));
  }

  return res.json({ articles: items, total: items.length });
});

app.get('/api/articles/:slug', (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const article = store.articles.find((a) => a.slug === slug && a.status === 'published');
  if (!article) {
    return res.status(404).json({ error: 'Article not found' });
  }
  const related = store.articles
    .filter((a) => a.status === 'published' && a.id !== article.id)
    .sort((a, b) => {
      const scoreA = a.categorySlug === article.categorySlug ? 2 : a.section === article.section ? 1 : 0;
      const scoreB = b.categorySlug === article.categorySlug ? 2 : b.section === article.section ? 1 : 0;
      if (scoreA !== scoreB) return scoreB - scoreA;
      return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    })
    .slice(0, 4);
  return res.json({ article, related });
});

app.get('/api/fixtures', (req, res) => {
  const { category } = req.query;
  let fixtures = store.fixtures;
  if (typeof category === 'string' && category.trim()) {
    fixtures = fixtures.filter((f) => f.categorySlug === category.trim());
  }
  return res.json({ fixtures });
});

app.get('/api/profiles', (req, res) => {
  const { category } = req.query;
  let profiles = store.profiles;
  if (typeof category === 'string' && category.trim()) {
    profiles = profiles.filter((p) => p.categorySlug === category.trim());
  }
  return res.json({ profiles });
});

app.get('/api/ad-config', (_req, res) => {
  return res.json({ adConfig: store.adConfig });
});

// --- Newsletter & Contact Forms ---
app.post('/api/newsletter', rateLimit('newsletter', 10, 60_000), (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const preferences = Array.isArray(req.body?.preferences)
    ? req.body.preferences.filter((p: unknown) => typeof p === 'string').slice(0, 5)
    : ['Sports', 'Entertainment'];

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const existing = store.subscribers.find((s) => s.email === email);
  if (existing) {
    return res.json({ ok: true, alreadySubscribed: true, message: 'This email is already subscribed.' });
  }

  const record: SubscriberRecord = {
    id: `sub-${crypto.randomUUID().slice(0, 8)}`,
    email,
    preferences,
    createdAt: new Date().toISOString(),
  };
  store.subscribers.unshift(record);
  saveStore(store);

  return res.status(201).json({
    ok: true,
    alreadySubscribed: false,
    message: 'Subscribed to TrendArena editorial digests.',
  });
});

app.post('/api/contact', rateLimit('contact', 8, 60_000), (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ error: 'Please enter your name (2–100 characters).' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (subject.length < 3 || subject.length > 140) {
    return res.status(400).json({ error: 'Please enter a subject (3–140 characters).' });
  }
  if (message.length < 15 || message.length > 3000) {
    return res.status(400).json({ error: 'Please include a message (15–3,000 characters).' });
  }

  const record: ContactMessageRecord = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    name,
    email,
    subject,
    message,
    createdAt: new Date().toISOString(),
  };
  store.messages.unshift(record);
  saveStore(store);

  return res.status(201).json({ ok: true, message: 'Thank you. Your inquiry has been received by the editorial desk.' });
});

// --- Server-Side Gemini AI Endpoints (free-tier gemini-helium with high thinking) ---
app.post('/api/ai/analyze', rateLimit('ai-analyze', 10, 60_000), async (req, res) => {
  if (!ai) {
    return res.status(503).json({
      error:
        'AI analysis is currently unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
    });
  }
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  const articleTitle = typeof req.body?.articleTitle === 'string' ? req.body.articleTitle.trim() : '';
  const articleContext = typeof req.body?.articleContext === 'string' ? req.body.articleContext.trim() : '';

  if (question.length < 5 || question.length > 600) {
    return res.status(400).json({ error: 'Please ask a question between 5 and 600 characters.' });
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are an editorial research analyst for TrendArena, a global sports and entertainment publication. Provide balanced, thoughtful, clear analysis in plain English (max 220 words). Do not fabricate breaking news, live scores, future outcomes, or quotes. Clearly distinguish general sporting/cultural context from confirmed facts.',
      input: [
        articleTitle ? `Article Topic: ${articleTitle.slice(0, 200)}` : '',
        articleContext ? `Excerpt: ${articleContext.slice(0, 1200)}` : '',
        `Reader Question: ${question}`,
      ]
        .filter(Boolean)
        .join('\n\n'),
      generation_config: {
        thinking_level: 'high',
      },
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      return res.status(502).json({ error: 'The analysis service returned an empty response.' });
    }
    return res.json({ answer });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unable to complete analysis request.';
    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      return res.status(429).json({
        error: 'Analysis quota temporarily reached. Please try again shortly or check Settings > Secrets.',
      });
    }
    return res.status(502).json({ error: 'Could not generate editorial analysis right now.' });
  }
});

// --- Admin Authentication Routes ---
app.get('/api/auth/status', (_req, res) => {
  const envManaged = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const configured = envManaged || Boolean(store.adminPasswordHash);
  return res.json({
    configured,
    envManaged,
    needsSetup: !configured,
  });
});

app.post('/api/auth/setup', rateLimit('auth-setup', 6, 60_000), (req, res) => {
  const envManaged = Boolean(process.env.ADMIN_PASSCODE?.trim());
  if (envManaged || store.adminPasswordHash) {
    return res.status(409).json({ error: 'Admin password is already configured.' });
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Choose a password between 8 and 128 characters.' });
  }
  store.adminPasswordHash = hashPassword(password);
  saveStore(store);

  const token = createSession();
  return res.status(201).json({ ok: true, token });
});

app.post('/api/auth/login', rateLimit('auth-login', 10, 60_000), (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    return res.status(400).json({ error: 'Password is required.' });
  }

  const envManaged = Boolean(process.env.ADMIN_PASSCODE?.trim());
  let valid = false;

  if (envManaged) {
    valid = verifyEnvPasscode(password);
  } else if (store.adminPasswordHash) {
    valid = verifyPasswordHash(password, store.adminPasswordHash);
  } else {
    return res.status(409).json({ error: 'Admin setup has not been completed yet.' });
  }

  if (!valid) {
    return res.status(401).json({ error: 'Incorrect admin password.' });
  }

  const token = createSession();
  return res.json({ ok: true, token });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  if (token) sessions.delete(token);
  return res.json({ ok: true });
});

// --- Protected CMS Admin Routes ---
app.get('/api/admin/articles', requireAdmin, (_req, res) => {
  const sorted = [...store.articles].sort(
    (a, b) => Date.parse(b.updatedAt || b.publishedAt) - Date.parse(a.updatedAt || a.publishedAt)
  );
  return res.json({ articles: sorted });
});

function sanitizeArticlePayload(body: Record<string, unknown>, existing?: Article): {
  article?: Article;
  error?: string;
} {
  const title = typeof body.title === 'string' ? body.title.trim() : existing?.title || '';
  if (title.length < 4 || title.length > 180) {
    return { error: 'Headline must be between 4 and 180 characters.' };
  }

  const rawCategory =
    typeof body.categorySlug === 'string' ? body.categorySlug.trim() : existing?.categorySlug || '';
  const cat = getCategoryBySlug(rawCategory);
  if (!cat) {
    return { error: 'Please select a valid TrendArena category.' };
  }

  const excerpt = typeof body.excerpt === 'string' ? body.excerpt.trim() : existing?.excerpt || '';
  if (excerpt.length < 10 || excerpt.length > 420) {
    return { error: 'Summary / description must be between 10 and 420 characters.' };
  }

  const contentRaw = body.content;
  let content: string[] = existing?.content || [];
  if (Array.isArray(contentRaw)) {
    content = contentRaw
      .map((line) => (typeof line === 'string' ? line.trim() : ''))
      .filter(Boolean)
      .slice(0, 60);
  } else if (typeof contentRaw === 'string') {
    content = contentRaw
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, 60);
  }
  if (content.length === 0) {
    return { error: 'Article content must contain at least one paragraph.' };
  }

  const rawFormat = typeof body.format === 'string' ? body.format : existing?.format || 'news';
  const format = (VALID_FORMATS.has(rawFormat) ? rawFormat : 'news') as ArticleFormat;

  const rawStatus = typeof body.status === 'string' ? body.status : existing?.status || 'draft';
  const status = (VALID_STATUSES.has(rawStatus) ? rawStatus : 'draft') as ArticleStatus;

  const rawImageUrl =
    typeof body.imageUrl === 'string' ? body.imageUrl.trim() : existing?.imageUrl || '';
  if (rawImageUrl && !isSafeHttpOrLocalUrl(rawImageUrl)) {
    return { error: 'Featured image URL must be a relative path or valid http/https URL.' };
  }

  const imageAlt =
    typeof body.imageAlt === 'string' ? body.imageAlt.trim().slice(0, 220) : existing?.imageAlt || title;

  const imageCaption =
    typeof body.imageCaption === 'string'
      ? body.imageCaption.trim().slice(0, 240)
      : existing?.imageCaption || '';

  let tags: string[] = existing?.tags || [];
  if (Array.isArray(body.tags)) {
    tags = body.tags
      .map((t) => (typeof t === 'string' ? t.trim().slice(0, 40) : ''))
      .filter(Boolean)
      .slice(0, 12);
  } else if (typeof body.tags === 'string') {
    tags = body.tags
      .split(',')
      .map((t) => t.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 12);
  }

  const rawSlug =
    typeof body.slug === 'string' && body.slug.trim()
      ? slugify(body.slug)
      : existing?.slug || slugify(title);
  const slug = rawSlug || `article-${Date.now()}`;

  const wordCount = content.join(' ').split(/\s+/).filter(Boolean).length;
  const readTimeMinutes = Math.max(1, Math.round(wordCount / 210));
  const now = new Date().toISOString();

  const seoTitle =
    typeof body.seoTitle === 'string' && body.seoTitle.trim()
      ? body.seoTitle.trim().slice(0, 120)
      : `${title.slice(0, 62)} – TrendArena`;
  const seoDescription =
    typeof body.seoDescription === 'string' && body.seoDescription.trim()
      ? body.seoDescription.trim().slice(0, 200)
      : excerpt.slice(0, 160);

  const canonicalRaw =
    typeof body.canonicalUrl === 'string' ? body.canonicalUrl.trim() : existing?.canonicalUrl || '';
  const canonicalUrl = canonicalRaw && isSafeHttpOrLocalUrl(canonicalRaw) ? canonicalRaw : undefined;

  const author =
    typeof body.author === 'string' && body.author.trim()
      ? body.author.trim().slice(0, 80)
      : existing?.author || 'TrendArena Editorial Desk';

  const article: Article = {
    id: existing?.id || `art-${crypto.randomUUID().slice(0, 8)}`,
    slug,
    title,
    excerpt,
    content,
    section: cat.section,
    categorySlug: cat.slug,
    format,
    author,
    authorRole: existing?.authorRole || 'TrendArena Staff',
    publishedAt:
      existing?.publishedAt || (status === 'published' ? now : now),
    updatedAt: now,
    readTimeMinutes,
    imageUrl: rawImageUrl,
    imageAlt,
    imageCaption: imageCaption || undefined,
    tags,
    seoTitle,
    seoDescription,
    canonicalUrl,
    status,
    featured: typeof body.featured === 'boolean' ? body.featured : Boolean(existing?.featured),
    trending: typeof body.trending === 'boolean' ? body.trending : Boolean(existing?.trending),
    isSample: typeof body.isSample === 'boolean' ? body.isSample : existing ? existing.isSample : false,
    views: existing?.views ?? 0,
  };

  return { article };
}

app.post('/api/admin/articles', requireAdmin, (req, res) => {
  const { article, error } = sanitizeArticlePayload((req.body || {}) as Record<string, unknown>);
  if (error || !article) {
    return res.status(400).json({ error: error || 'Invalid article payload.' });
  }
  if (store.articles.some((a) => a.slug === article.slug)) {
    article.slug = `${article.slug}-${crypto.randomUUID().slice(0, 4)}`;
  }
  store.articles.unshift(article);
  saveStore(store);
  return res.status(201).json({ article });
});

app.put('/api/admin/articles/:id', requireAdmin, (req, res) => {
  const id = String(req.params.id || '');
  const idx = store.articles.findIndex((a) => a.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Article not found.' });
  }
  const { article, error } = sanitizeArticlePayload(
    (req.body || {}) as Record<string, unknown>,
    store.articles[idx]
  );
  if (error || !article) {
    return res.status(400).json({ error: error || 'Invalid article payload.' });
  }
  if (store.articles.some((a) => a.slug === article.slug && a.id !== id)) {
    article.slug = `${article.slug}-${crypto.randomUUID().slice(0, 4)}`;
  }
  store.articles[idx] = article;
  saveStore(store);
  return res.json({ article });
});

app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
  const id = String(req.params.id || '');
  const before = store.articles.length;
  store.articles = store.articles.filter((a) => a.id !== id);
  if (store.articles.length === before) {
    return res.status(404).json({ error: 'Article not found.' });
  }
  saveStore(store);
  return res.json({ ok: true });
});

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return res.status(400).json({ error: 'Please upload a valid PNG, JPG, WEBP, or GIF image.' });
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    return res.status(400).json({ error: 'Image must be smaller than 5 MB.' });
  }

  const ext = detectImageExtension(buffer);
  if (!ext) {
    return res.status(400).json({ error: 'Unsupported or corrupted image file.' });
  }

  const filename = `ta-${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const target = path.resolve(UPLOAD_DIR, filename);
  if (!target.startsWith(UPLOAD_DIR + path.sep)) {
    return res.status(400).json({ error: 'Invalid upload destination.' });
  }

  fs.writeFileSync(target, buffer);
  return res.status(201).json({ url: `/api/uploads/${filename}` });
});

app.put('/api/admin/ad-config', requireAdmin, (req, res) => {
  const body = (req.body || {}) as Partial<AdConfig>;
  const updated: AdConfig = {
    globalAdsEnabled: Boolean(body.globalAdsEnabled ?? store.adConfig.globalAdsEnabled),
    adsterraPublisherNote:
      typeof body.adsterraPublisherNote === 'string'
        ? body.adsterraPublisherNote.trim().slice(0, 240)
        : store.adConfig.adsterraPublisherNote,
    monetagPublisherNote:
      typeof body.monetagPublisherNote === 'string'
        ? body.monetagPublisherNote.trim().slice(0, 240)
        : store.adConfig.monetagPublisherNote,
    adsTxtReady: Boolean(body.adsTxtReady ?? store.adConfig.adsTxtReady),
    slots: { ...store.adConfig.slots },
  };

  if (body.slots && typeof body.slots === 'object') {
    for (const slotId of VALID_SLOTS) {
      const incoming = body.slots[slotId];
      if (!incoming) continue;
      updated.slots[slotId] = {
        ...updated.slots[slotId],
        enabled: Boolean(incoming.enabled),
        network: VALID_AD_NETWORKS.has(incoming.network) ? incoming.network : 'none',
        zoneIdPlaceholder:
          typeof incoming.zoneIdPlaceholder === 'string'
            ? incoming.zoneIdPlaceholder.trim().slice(0, 80)
            : '',
        scriptSnippetNote:
          typeof incoming.scriptSnippetNote === 'string'
            ? incoming.scriptSnippetNote.trim().slice(0, 320)
            : '',
      };
    }
  }

  store.adConfig = updated;
  saveStore(store);
  return res.json({ adConfig: store.adConfig });
});

app.get('/api/admin/subscribers', requireAdmin, (_req, res) => {
  return res.json({ subscribers: store.subscribers });
});

app.get('/api/admin/messages', requireAdmin, (_req, res) => {
  return res.json({ messages: store.messages });
});

app.post('/api/admin/ai-brief', requireAdmin, rateLimit('ai-brief', 10, 60_000), async (req, res) => {
  if (!ai) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
    });
  }
  const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
  const categoryName = typeof req.body?.categoryName === 'string' ? req.body.categoryName.trim() : '';
  if (topic.length < 5 || topic.length > 260) {
    return res.status(400).json({ error: 'Enter a topic between 5 and 260 characters.' });
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are the managing editor of TrendArena. Generate an original, non-sensational editorial brief template for a journalist. Do NOT fabricate real breaking news, quotes, scores, or dates.',
      input: `Category: ${categoryName || 'Sports & Entertainment'}\nTopic: ${topic}`,
      generation_config: {
        thinking_level: 'high',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: { type: 'string' },
            excerpt: { type: 'string' },
            seoTitle: { type: 'string' },
            seoDescription: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            outlineParagraphs: { type: 'array', items: { type: 'string' } },
          },
          required: ['headline', 'excerpt', 'seoTitle', 'seoDescription', 'tags', 'outlineParagraphs'],
        },
      },
      store: false,
    });

    const parsed = JSON.parse(interaction.output_text || '{}');
    return res.json({ brief: parsed });
  } catch {
    return res.status(502).json({ error: 'Failed to generate editorial brief. Please try again.' });
  }
});

// Helper to inject per-route SEO meta tags into index.html
function injectSeoMetadata(html: string, reqPath: string, baseUrl: string): string {
  let title = 'TrendArena – Global Sports & Entertainment News';
  let description =
    'TrendArena delivers global coverage of NFL, NBA, Cricket, Football, Formula 1, Hollywood, movies, TV streaming, and music with analysis and schedules.';
  let canonical = `${baseUrl}${reqPath === '/' ? '/' : reqPath}`;
  let ogType = 'website';

  if (reqPath.startsWith('/article/')) {
    const slug = reqPath.replace('/article/', '').split('/')[0];
    const art = store.articles.find((a) => a.slug === slug && a.status === 'published');
    if (art) {
      title = art.seoTitle || `${art.title} – TrendArena`;
      description = art.seoDescription || art.excerpt;
      canonical = art.canonicalUrl || `${baseUrl}/article/${art.slug}`;
      ogType = 'article';
    }
  } else if (reqPath.startsWith('/category/')) {
    const slug = reqPath.replace('/category/', '').split('/')[0];
    const cat = getCategoryBySlug(slug);
    if (cat) {
      title = cat.seoTitle;
      description = cat.seoDescription;
    }
  } else if (reqPath === '/sports') {
    title = 'Sports – American & International Coverage – TrendArena';
    description = 'Global sports news, previews, fixtures, profiles, and analysis across NFL, NBA, Cricket, Football, Formula 1, and more.';
  } else if (reqPath === '/entertainment') {
    title = 'Entertainment – Hollywood, Movies, TV & Music – TrendArena';
    description = 'Coverage of celebrity news, Hollywood, movies, TV streaming, music, red carpet events, and interviews.';
  }

  let out = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtmlAttr(title)}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtmlAttr(description)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${ogType}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`
  );
  out = out.replace(
    '</head>',
    `  <link rel="canonical" href="${escapeHtmlAttr(canonical)}" />\n  </head>`
  );
  return out;
}

export default app;

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) return next();
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        const reqPathname = req.originalUrl.split('?')[0] || '/';
        const withSeo = injectSeoMetadata(template, reqPathname, resolveBaseUrl(req));
        res.status(200).set({ 'Content-Type': 'text/html' }).end(withSeo);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));

    app.get('*', (req, res) => {
      if (req.originalUrl.startsWith('/api/')) {
        return res.status(404).json({ error: 'API route not found' });
      }
      const indexPath = path.resolve(distDir, 'index.html');
      const template = fs.readFileSync(indexPath, 'utf-8');
      const withSeo = injectSeoMetadata(template, req.path, resolveBaseUrl(req));
      return res.status(200).set({ 'Content-Type': 'text/html' }).send(withSeo);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TrendArena server listening on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start TrendArena server:', err);
    process.exit(1);
  });
}
