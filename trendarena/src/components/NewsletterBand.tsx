import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export function NewsletterBand() {
  const [email, setEmail] = useState('');
  const [sports, setSports] = useState(true);
  const [entertainment, setEntertainment] = useState(true);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'error'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setStatus({ type: 'error', message: 'Please enter an email address.' });
      return;
    }

    const prefs = [
      ...(sports ? ['Sports'] : []),
      ...(entertainment ? ['Entertainment'] : []),
    ];
    if (prefs.length === 0) prefs.push('Sports', 'Entertainment');

    setLoading(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, preferences: prefs }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: 'error', message: data.error || 'Could not subscribe right now.' });
      } else {
        setStatus({ type: 'ok', message: data.message || 'Subscribed to TrendArena.' });
        setEmail('');
      }
    } catch {
      setStatus({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="bg-[#0B1B36] text-white"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-6">
          <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#F97316]">
            EDITORIAL DIGEST
          </p>
          <h2
            id="newsletter-heading"
            className="font-display headline-balance mt-2 text-3xl font-semibold leading-tight text-white sm:text-4xl"
          >
            Morning Sports &amp; Entertainment Briefings
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-300">
            Receive curated previews, tournament schedules, and cinema features tailored for global readers across North America, Europe, South Asia, and Australia.
          </p>
        </div>

        <div className="lg:col-span-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-sm border border-white/20 bg-[#13294D] px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-[#F97316] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-sm bg-[#F97316] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#EA580C] disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Subscribing...' : 'Subscribe'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sports}
                  onChange={(e) => setSports(e.target.checked)}
                  className="accent-[#F97316]"
                />
                <span>Sports Desk</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={entertainment}
                  onChange={(e) => setEntertainment(e.target.checked)}
                  className="accent-[#F97316]"
                />
                <span>Entertainment Desk</span>
              </label>
            </div>

            {status && (
              <p
                role="status"
                className={`inline-flex items-center gap-2 text-xs font-medium ${
                  status.type === 'ok' ? 'text-emerald-300' : 'text-orange-300'
                }`}
              >
                {status.type === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>{status.message}</span>
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
