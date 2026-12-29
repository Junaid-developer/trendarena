import { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  Lock,
  LogOut,
  Mail,
  Plus,
  Save,
  Trash2,
  Upload,
  Users,
  Wand2,
  LayoutTemplate,
  Loader2,
  Pencil,
} from 'lucide-react';
import {
  CATEGORIES,
  FORMAT_LABELS,
  getCategoryBySlug,
} from '../shared/categories.ts';
import type {
  AdConfig,
  AdNetwork,
  AdPlacementId,
  AdminAuthStatus,
  Article,
  ArticleFormat,
  ArticleStatus,
  ContactMessageRecord,
  SubscriberRecord,
} from '../shared/types.ts';
import { usePageSeo } from '../lib/seo.ts';
import { formatEditorialDate } from '../lib/format.ts';

interface AdminPageProps {
  onContentChange: () => void;
}

type AdminTab = 'articles' | 'ads' | 'subscribers' | 'messages';

interface ArticleFormState {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  contentText: string;
  categorySlug: string;
  format: ArticleFormat;
  author: string;
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  tagsText: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  status: ArticleStatus;
  featured: boolean;
  trending: boolean;
  isSample: boolean;
}

const EMPTY_FORM: ArticleFormState = {
  title: '',
  slug: '',
  excerpt: '',
  contentText: '',
  categorySlug: 'football-soccer',
  format: 'news',
  author: 'TrendArena Editorial Desk',
  imageUrl: '',
  imageAlt: '',
  imageCaption: '',
  tagsText: '',
  seoTitle: '',
  seoDescription: '',
  canonicalUrl: '',
  status: 'draft',
  featured: false,
  trending: false,
  isSample: false,
};

export function AdminPage({ onContentChange }: AdminPageProps) {
  usePageSeo({
    title: 'Admin CMS Dashboard – TrendArena',
    description: 'Protected TrendArena editorial management dashboard for articles, SEO metadata, and monetization settings.',
    canonicalPath: '/admin',
  });

  // Session token kept strictly in React state memory (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [cmsUnavailable, setCmsUnavailable] = useState(false);

  const [tab, setTab] = useState<AdminTab>('articles');
  const [articles, setArticles] = useState<Article[]>([]);
  const [adConfig, setAdConfig] = useState<AdConfig | null>(null);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const [editing, setEditing] = useState<ArticleFormState | null>(null);
  const [uploading, setUploading] = useState(false);
  const [savingArticle, setSavingArticle] = useState(false);
  const [savingAds, setSavingAds] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const showToast = (type: 'ok' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then(async (res) => {
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setCmsUnavailable(true);
          setAuthError(data.error || 'The CMS backend is not configured for this deployment.');
          return;
        }
        setAuthStatus(data as AdminAuthStatus);
      })
      .catch(() => {
        if (active) setAuthError('Could not check admin status.');
      });
    return () => {
      active = false;
    };
  }, []);

  const authFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token) headers.set('Authorization', `Bearer ${token}`);
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...init, headers });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Your session expired. Please sign in again.');
      }
      return res;
    },
    [token]
  );

  const loadAdminData = useCallback(async () => {
    if (!token) return;
    try {
      const [artRes, adRes, subRes, msgRes] = await Promise.all([
        authFetch('/api/admin/articles'),
        fetch('/api/ad-config'),
        authFetch('/api/admin/subscribers'),
        authFetch('/api/admin/messages'),
      ]);
      if (artRes.ok) {
        const d = await artRes.json();
        setArticles(d.articles || []);
      }
      if (adRes.ok) {
        const d = await adRes.json();
        setAdConfig(d.adConfig || null);
      }
      if (subRes.ok) {
        const d = await subRes.json();
        setSubscribers(d.subscribers || []);
      }
      if (msgRes.ok) {
        const d = await msgRes.json();
        setMessages(d.messages || []);
      }
    } catch {
      showToast('error', 'Failed to refresh CMS data.');
    }
  }, [authFetch, token]);

  useEffect(() => {
    if (token) loadAdminData();
  }, [token, loadAdminData]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput.length < 8) {
      setAuthError('Choose a password with at least 8 characters.');
      return;
    }
    if (passwordInput !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not initialize admin account.');
      } else {
        setToken(data.token);
        setAuthStatus({ configured: true, envManaged: false, needsSetup: false });
        setPasswordInput('');
        setConfirmPassword('');
      }
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Sign-in failed.');
      } else {
        setToken(data.token);
        setPasswordInput('');
      }
    } catch {
      setAuthError('Network error during sign-in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await authFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    }
    setToken(null);
    setEditing(null);
  };

  const openEditArticle = (art: Article) => {
    setEditing({
      id: art.id,
      title: art.title,
      slug: art.slug,
      excerpt: art.excerpt,
      contentText: art.content.join('\n\n'),
      categorySlug: art.categorySlug,
      format: art.format,
      author: art.author,
      imageUrl: art.imageUrl,
      imageAlt: art.imageAlt,
      imageCaption: art.imageCaption || '',
      tagsText: art.tags.join(', '),
      seoTitle: art.seoTitle,
      seoDescription: art.seoDescription,
      canonicalUrl: art.canonicalUrl || '',
      status: art.status,
      featured: art.featured,
      trending: art.trending,
      isSample: art.isSample,
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Image must be smaller than 5 MB.');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('File read error'));
        reader.readAsDataURL(file);
      });
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Image upload failed.');
      } else {
        setEditing((prev) => (prev ? { ...prev, imageUrl: data.url } : null));
        showToast('ok', 'Featured image uploaded securely.');
      }
    } catch {
      showToast('error', 'Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateBrief = async () => {
    if (!editing || aiTopic.trim().length < 5) {
      showToast('error', 'Enter a brief topic (at least 5 characters) first.');
      return;
    }
    setAiBusy(true);
    try {
      const catName = getCategoryBySlug(editing.categorySlug)?.name ?? editing.categorySlug;
      const res = await authFetch('/api/admin/ai-brief', {
        method: 'POST',
        body: JSON.stringify({ topic: aiTopic.trim(), categoryName: catName }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Could not generate editorial brief.');
      } else if (data.brief) {
        setEditing((prev) =>
          prev
            ? {
                ...prev,
                title: data.brief.headline || prev.title,
                excerpt: data.brief.excerpt || prev.excerpt,
                seoTitle: data.brief.seoTitle || prev.seoTitle,
                seoDescription: data.brief.seoDescription || prev.seoDescription,
                tagsText: Array.isArray(data.brief.tags) ? data.brief.tags.join(', ') : prev.tagsText,
                contentText: Array.isArray(data.brief.outlineParagraphs)
                  ? data.brief.outlineParagraphs.join('\n\n')
                  : prev.contentText,
              }
            : null
        );
        showToast('ok', 'Editorial brief drafted. Review and verify before publishing.');
      }
    } catch {
      showToast('error', 'Network error while generating brief.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleSaveArticle = async (publishNow?: ArticleStatus) => {
    if (!editing) return;
    setSavingArticle(true);
    const payload = {
      title: editing.title,
      slug: editing.slug,
      excerpt: editing.excerpt,
      content: editing.contentText,
      categorySlug: editing.categorySlug,
      format: editing.format,
      author: editing.author,
      imageUrl: editing.imageUrl,
      imageAlt: editing.imageAlt || editing.title,
      imageCaption: editing.imageCaption,
      tags: editing.tagsText,
      seoTitle: editing.seoTitle,
      seoDescription: editing.seoDescription,
      canonicalUrl: editing.canonicalUrl,
      status: publishNow ?? editing.status,
      featured: editing.featured,
      trending: editing.trending,
      isSample: editing.isSample,
    };

    try {
      const url = editing.id ? `/api/admin/articles/${editing.id}` : '/api/admin/articles';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Could not save article.');
      } else {
        showToast('ok', editing.id ? 'Article updated.' : 'Article created.');
        setEditing(null);
        await loadAdminData();
        onContentChange();
      }
    } catch {
      showToast('error', 'Network error while saving article.');
    } finally {
      setSavingArticle(false);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/articles/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        showToast('error', 'Failed to delete article.');
      } else {
        setConfirmDeleteId(null);
        showToast('ok', 'Article deleted.');
        await loadAdminData();
        onContentChange();
      }
    } catch {
      showToast('error', 'Network error while deleting article.');
    }
  };

  const handleSaveAdConfig = async () => {
    if (!adConfig) return;
    setSavingAds(true);
    try {
      const res = await authFetch('/api/admin/ad-config', {
        method: 'PUT',
        body: JSON.stringify(adConfig),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Failed to save ad settings.');
      } else {
        setAdConfig(data.adConfig);
        showToast('ok', 'Monetization placement settings saved.');
        onContentChange();
      }
    } catch {
      showToast('error', 'Network error while saving ad configuration.');
    } finally {
      setSavingAds(false);
    }
  };

  // Do not present a misleading login/setup form when the serverless backend
  // has intentionally disabled auth because durable database/session storage is absent.
  if (cmsUnavailable) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-sm border border-amber-200 bg-white p-7 sm:p-8">
          <div className="flex items-center gap-2 text-[#EA580C]">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <span className="font-mono-tabular text-xs font-semibold tracking-wider">
              CMS SETUP REQUIRED
            </span>
          </div>
          <h1 className="font-display mt-3 text-3xl font-semibold text-[#0B1B36]">
            Admin CMS is not connected yet
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            The public website is running, but secure CMS login and content changes are paused on this deployment.
            TrendArena needs a persistent database and secure session storage before admin access can be enabled.
            No password or article changes have been saved.
          </p>
          {authError && (
            <p role="status" className="mt-4 rounded-sm bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
              {authError}
            </p>
          )}
          <a
            href="/"
            className="mt-6 inline-flex rounded-sm bg-[#0B1B36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Return to TrendArena
          </a>
        </div>
      </div>
    );
  }

  // Unauthenticated View (First-run Setup OR Login)
  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="rounded-sm border border-slate-200 bg-white p-7 sm:p-8">
          <div className="flex items-center gap-2 text-[#EA580C]">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <span className="font-mono-tabular text-xs font-semibold tracking-wider">
              PROTECTED CMS
            </span>
          </div>
          <h1 className="font-display mt-3 text-3xl font-semibold text-[#0B1B36]">
            {authStatus?.needsSetup ? 'Initialize Admin Access' : 'TrendArena Admin Sign In'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {authStatus?.needsSetup
              ? 'No admin password has been configured yet. Create a secure password (stored as a salted server-side hash) to claim the CMS dashboard. Setting ADMIN_PASSCODE in server environment variables always overrides this fallback.'
              : 'Enter your TrendArena CMS password to manage articles, featured media, SEO metadata, and Adsterra / Monetag placement settings.'}
          </p>

          <form
            onSubmit={authStatus?.needsSetup ? handleSetup : handleLogin}
            className="mt-6 space-y-4"
          >
            <div>
              <label htmlFor="admin-pw" className="block text-xs font-semibold text-[#0B1B36]">
                {authStatus?.needsSetup ? 'Create Admin Password (min 8 chars)' : 'Admin Password'}
              </label>
              <input
                id="admin-pw"
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                autoComplete={authStatus?.needsSetup ? 'new-password' : 'current-password'}
                className="mt-1.5 w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            {authStatus?.needsSetup && (
              <div>
                <label htmlFor="admin-pw-confirm" className="block text-xs font-semibold text-[#0B1B36]">
                  Confirm Password
                </label>
                <input
                  id="admin-pw-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className="mt-1.5 w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            )}

            {authError && (
              <p role="alert" className="text-xs font-medium text-[#EA580C]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-sm bg-[#0B1B36] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
            >
              {authLoading
                ? 'Verifying...'
                : authStatus?.needsSetup
                  ? 'Set Password & Open CMS'
                  : 'Sign In to CMS'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Top CMS Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#EA580C]">
            EDITORIAL DASHBOARD
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#0B1B36]">
            TrendArena CMS
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setEditing({ ...EMPTY_FORM })}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#F97316] px-4 py-2 text-xs font-semibold text-white hover:bg-[#EA580C] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Article
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1B36] hover:border-[#0B1B36] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className={`mb-5 rounded-sm border px-4 py-3 text-xs font-medium ${
            toast.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-orange-200 bg-orange-50 text-orange-900'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mb-7 flex flex-wrap gap-1 rounded bg-slate-200/80 p-1 w-fit">
        {(
          [
            ['articles', 'Articles', FileText],
            ['ads', 'Adsterra & Monetag', LayoutTemplate],
            ['subscribers', `Subscribers (${subscribers.length})`, Users],
            ['messages', `Messages (${messages.length})`, Mail],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              if (id !== 'articles') setEditing(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === id ? 'bg-[#0B1B36] text-white' : 'text-slate-700 hover:text-[#0B1B36]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* Article Editor Drawer/Panel */}
      {tab === 'articles' && editing && (
        <div className="mb-8 rounded-sm border border-slate-300 bg-white p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
              {editing.id ? 'Edit Article' : 'Create New Article'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-semibold text-slate-500 hover:text-[#0B1B36] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {/* Optional Editorial Brief Helper (Server-side Gemini) */}
          <div className="mb-6 rounded-sm border border-slate-200 bg-[#F4F6F9] p-4">
            <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#1D4ED8]">
              EDITORIAL BRIEF ASSISTANT
            </p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="Describe an original angle (e.g., How T20 franchise calendars affect Test bowlers)"
                className="flex-1 rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none"
              />
              <button
                type="button"
                disabled={aiBusy}
                onClick={handleGenerateBrief}
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#0B1B36] disabled:opacity-60 cursor-pointer"
              >
                {aiBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" />
                )}
                Draft Outline &amp; SEO
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0B1B36]">Headline *</label>
              <input
                type="text"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="mt-1 w-full rounded-sm border border-slate-300 px-3.5 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1B36]">Category *</label>
              <select
                value={editing.categorySlug}
                onChange={(e) => setEditing({ ...editing, categorySlug: e.target.value })}
                className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.section === 'sports' ? 'Sports' : 'Entertainment'} — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1B36]">Format</label>
              <select
                value={editing.format}
                onChange={(e) =>
                  setEditing({ ...editing, format: e.target.value as ArticleFormat })
                }
                className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
              >
                {(Object.entries(FORMAT_LABELS) as Array<[ArticleFormat, string]>).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0B1B36]">
                Summary / Excerpt *
              </label>
              <textarea
                rows={2}
                value={editing.excerpt}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                className="mt-1 w-full rounded-sm border border-slate-300 px-3.5 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0B1B36]">
                Article Content * (separate paragraphs with blank line; start subheadings with &quot;## &quot;)
              </label>
              <textarea
                rows={8}
                value={editing.contentText}
                onChange={(e) => setEditing({ ...editing, contentText: e.target.value })}
                className="mt-1 w-full rounded-sm border border-slate-300 px-3.5 py-2 text-sm leading-relaxed focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1B36]">
                Featured Image URL or Upload
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={editing.imageUrl}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  placeholder="/src/assets/... or upload file"
                  className="flex-1 rounded-sm border border-slate-300 px-3 py-2 text-xs focus:border-[#1D4ED8] focus:outline-none"
                />
                <label className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1B36] hover:bg-slate-100 cursor-pointer whitespace-nowrap">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  {uploading ? 'Uploading...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1B36]">Image Alt Text</label>
              <input
                type="text"
                value={editing.imageAlt}
                onChange={(e) => setEditing({ ...editing, imageAlt: e.target.value })}
                className="mt-1 w-full rounded-sm border border-slate-300 px-3 py-2 text-xs focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1B36]">Tags (comma separated)</label>
              <input
                type="text"
                value={editing.tagsText}
                onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
                placeholder="Cricket, World Cup, Strategy"
                className="mt-1 w-full rounded-sm border border-slate-300 px-3 py-2 text-xs focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1B36]">URL Slug (optional)</label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="auto-generated-from-headline"
                className="mt-1 w-full rounded-sm border border-slate-300 px-3 py-2 text-xs focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1B36]">SEO Meta Title</label>
              <input
                type="text"
                value={editing.seoTitle}
                onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                className="mt-1 w-full rounded-sm border border-slate-300 px-3 py-2 text-xs focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1B36]">
                SEO Meta Description
              </label>
              <input
                type="text"
                value={editing.seoDescription}
                onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                className="mt-1 w-full rounded-sm border border-slate-300 px-3 py-2 text-xs focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-4 text-xs text-[#0B1B36]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="accent-[#F97316]"
                />
                <span>Mark Featured</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.trending}
                  onChange={(e) => setEditing({ ...editing, trending: e.target.checked })}
                  className="accent-[#F97316]"
                />
                <span>Mark Trending</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isSample}
                  onChange={(e) => setEditing({ ...editing, isSample: e.target.checked })}
                  className="accent-[#1D4ED8]"
                />
                <span>Label as Sample Content</span>
              </label>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              disabled={savingArticle}
              onClick={() => handleSaveArticle('published')}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#0B1B36] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Publish Now
            </button>
            <button
              type="button"
              disabled={savingArticle}
              onClick={() => handleSaveArticle('draft')}
              className="rounded-sm border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-[#0B1B36] hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              Save as Draft
            </button>
          </div>
        </div>
      )}

      {/* Articles Table */}
      {tab === 'articles' && (
        <div className="overflow-x-auto rounded-sm border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Headline</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Flags</th>
                <th className="px-4 py-3 font-semibold">Updated</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {articles.map((art) => (
                <tr key={art.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-medium text-[#0B1B36] max-w-sm">
                    <p className="line-clamp-1">{art.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">/{art.slug}</p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                    {getCategoryBySlug(art.categorySlug)?.shortName ?? art.categorySlug}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        art.status === 'published' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {art.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                    {[
                      art.featured ? 'Featured' : null,
                      art.trending ? 'Trending' : null,
                      art.isSample ? 'Sample' : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || '—'}
                  </td>
                  <td className="px-4 py-3.5 font-mono-tabular text-slate-600 whitespace-nowrap">
                    {formatEditorialDate(art.updatedAt || art.publishedAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    {confirmDeleteId === art.id ? (
                      <span className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteArticle(art.id)}
                          className="rounded bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded border border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditArticle(art)}
                          className="mr-2 inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-[11px] font-medium text-[#0B1B36] hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(art.id)}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-[11px] font-medium text-red-700 hover:border-red-400 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Adsterra & Monetag Integration Manager */}
      {tab === 'ads' && adConfig && (
        <div className="space-y-6 rounded-sm border border-slate-200 bg-white p-6">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
              Adsterra &amp; Monetag Placement Manager
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Configure responsive ad slots ready for genuine publisher scripts after approval. No fake publisher IDs, impressions, or clicks are generated.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-xs text-[#0B1B36]">
            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
              <input
                type="checkbox"
                checked={adConfig.globalAdsEnabled}
                onChange={(e) =>
                  setAdConfig({ ...adConfig, globalAdsEnabled: e.target.checked })
                }
                className="accent-[#F97316]"
              />
              Enable ad placement areas site-wide
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
              <input
                type="checkbox"
                checked={adConfig.adsTxtReady}
                onChange={(e) => setAdConfig({ ...adConfig, adsTxtReady: e.target.checked })}
                className="accent-[#1D4ED8]"
              />
              ads.txt verified after publisher approval
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(Object.keys(adConfig.slots) as AdPlacementId[]).map((slotId) => {
              const slot = adConfig.slots[slotId];
              return (
                <div
                  key={slotId}
                  className="rounded-sm border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#0B1B36]">{slot.label}</h3>
                      <p className="font-mono-tabular text-[11px] text-slate-500">
                        {slot.dimensions}
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slot.enabled}
                        onChange={(e) =>
                          setAdConfig({
                            ...adConfig,
                            slots: {
                              ...adConfig.slots,
                              [slotId]: { ...slot, enabled: e.target.checked },
                            },
                          })
                        }
                        className="accent-[#F97316]"
                      />
                      Active
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600">
                        Network
                      </label>
                      <select
                        value={slot.network}
                        onChange={(e) =>
                          setAdConfig({
                            ...adConfig,
                            slots: {
                              ...adConfig.slots,
                              [slotId]: {
                                ...slot,
                                network: e.target.value as AdNetwork,
                              },
                            },
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="adsterra">Adsterra</option>
                        <option value="monetag">Monetag</option>
                        <option value="none">Unassigned</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600">
                        Zone / Unit Reference
                      </label>
                      <input
                        type="text"
                        value={slot.zoneIdPlaceholder}
                        placeholder="Approved zone label"
                        onChange={(e) =>
                          setAdConfig({
                            ...adConfig,
                            slots: {
                              ...adConfig.slots,
                              [slotId]: {
                                ...slot,
                                zoneIdPlaceholder: e.target.value,
                              },
                            },
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={savingAds}
            onClick={handleSaveAdConfig}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#0B1B36] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            {savingAds ? 'Saving...' : 'Save Monetization Settings'}
          </button>
        </div>
      )}

      {/* Subscribers Tab */}
      {tab === 'subscribers' && (
        <div className="overflow-x-auto rounded-sm border border-slate-200 bg-white">
          {subscribers.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-600">
              No newsletter subscribers yet. Signups submitted on the homepage appear here.
            </p>
          ) : (
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Desks</th>
                  <th className="px-4 py-3 font-semibold">Subscribed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-medium text-[#0B1B36]">{s.email}</td>
                    <td className="px-4 py-3 text-slate-600">{s.preferences.join(' · ')}</td>
                    <td className="px-4 py-3 font-mono-tabular text-slate-500">
                      {formatEditorialDate(s.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Contact Messages Inbox */}
      {tab === 'messages' && (
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="rounded-sm border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              No editorial contact inquiries yet.
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="rounded-sm border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs">
                  <span className="font-semibold text-[#0B1B36]">{m.subject}</span>
                  <span className="font-mono-tabular text-slate-500">
                    {formatEditorialDate(m.createdAt)}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#1D4ED8]">
                  From {m.name} ({m.email})
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                  {m.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
