import type { IncomingMessage, ServerResponse } from 'node:http';
import { SEED_ARTICLES, SEED_FIXTURES, SEED_PROFILES } from '../server/seedData.ts';
import { CATEGORIES, DEFAULT_AD_CONFIG } from '../src/shared/categories.ts';

type VercelRequest = IncomingMessage & { url?: string; method?: string };
type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

function sendError(res: VercelResponse, status: number, message: string) {
  res.status(status).json({ error: message });
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const url = new URL(req.url || '/', 'https://trendarena.invalid');
  const pathname = url.pathname.replace(/\\/+$/, '') || '/';
  const method = req.method || 'GET';

  if (method === 'GET' && pathname === '/api/articles') {
    let articles = SEED_ARTICLES.filter((article) => article.status === 'published');
    const section = url.searchParams.get('section');
    const category = url.searchParams.get('category');
    const format = url.searchParams.get('format');
    const query = url.searchParams.get('q')?.trim().toLowerCase();
    if (section === 'sports' || section === 'entertainment') articles = articles.filter((a) => a.section === section);
    if (category) articles = articles.filter((a) => a.categorySlug === category);
    if (format) articles = articles.filter((a) => a.format === format);
    if (url.searchParams.get('featured') === 'true') articles = articles.filter((a) => a.featured);
    if (url.searchParams.get('trending') === 'true') articles = articles.filter((a) => a.trending);
    if (query) articles = articles.filter((a) =>
      a.title.toLowerCase().includes(query) ||
      a.excerpt.toLowerCase().includes(query) ||
      a.tags.some((tag) => tag.toLowerCase().includes(query)) ||
      a.categorySlug.toLowerCase().includes(query)
    );
    articles = [...articles].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
    const limit = Number(url.searchParams.get('limit'));
    if (Number.isFinite(limit) && limit > 0) articles = articles.slice(0, Math.min(limit, 100));
    return res.status(200).json({ articles, total: articles.length });
  }

  const articleMatch = pathname.match(/^\\/api\\/articles\\/([^/]+)$/);
  if (method === 'GET' && articleMatch) {
    const slug = decodeURIComponent(articleMatch[1]);
    const article = SEED_ARTICLES.find((a) => a.slug === slug && a.status === 'published');
    if (!article) return sendError(res, 404, 'Article not found.');
    const related = SEED_ARTICLES
      .filter((a) => a.status === 'published' && a.id !== article.id)
      .sort((a, b) => {
        const scoreA = a.categorySlug === article.categorySlug ? 2 : a.section === article.section ? 1 : 0;
        const scoreB = b.categorySlug === article.categorySlug ? 2 : b.section === article.section ? 1 : 0;
        return scoreB - scoreA || Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
      })
      .slice(0, 4);
    return res.status(200).json({ article, related });
  }

  if (method === 'GET' && pathname === '/api/fixtures') {
    const category = url.searchParams.get('category');
    const fixtures = category ? SEED_FIXTURES.filter((f) => f.categorySlug === category) : SEED_FIXTURES;
    return res.status(200).json({ fixtures });
  }

  if (method === 'GET' && pathname === '/api/profiles') {
    const category = url.searchParams.get('category');
    const profiles = category ? SEED_PROFILES.filter((p) => p.categorySlug === category) : SEED_PROFILES;
    return res.status(200).json({ profiles });
  }

  if (method === 'GET' && pathname === '/api/ad-config') {
    return res.status(200).json({ adConfig: DEFAULT_AD_CONFIG });
  }

  // The current project stores CMS data in local JSON files and sessions in memory.
  // Those are not durable across Vercel serverless invocations. Fail closed rather
  // than report a successful save that could silently disappear.
  if (pathname.startsWith('/api/admin') || pathname.startsWith('/api/auth') ||
      pathname === '/api/newsletter' || pathname === '/api/contact' ||
      pathname.startsWith('/api/ai/')) {
    res.setHeader('Cache-Control', 'no-store');
    return sendError(
      res,
      503,
      'This feature is temporarily unavailable on the serverless deployment. Persistent database and secure session storage must be configured before enabling it.'
    );
  }

  return sendError(res, 404, 'API route not found.');
}
