import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { usePageSeo } from '../lib/seo.ts';
import { LEGAL_PAGES } from '../shared/categories.ts';
import { Link } from '../lib/router.tsx';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';

type LegalSlug = (typeof LEGAL_PAGES)[number]['slug'];

interface PolicyContent {
  title: string;
  eyebrow: string;
  summary: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
}

const POLICIES: Record<Exclude<LegalSlug, 'contact'>, PolicyContent> = {
  about: {
    title: 'About TrendArena',
    eyebrow: 'PUBLICATION PROFILE',
    summary:
      'TrendArena is an international English-language digital media platform created to bring authoritative, balanced Sports and Entertainment journalism to readers across every generation.',
    sections: [
      {
        heading: 'Global Audience, Clear Perspective',
        paragraphs: [
          'Our editorial desks are structured for readers across the United States, United Kingdom, Canada, Australia, India, Pakistan, Europe, and international markets. Whether you follow Sunday football in North America, Test cricket across hemispheres, European soccer evenings, or global cinema premieres, TrendArena organizes coverage around clarity and accessibility.',
        ],
      },
      {
        heading: 'Two Pillars: Sports & Entertainment',
        paragraphs: [
          'Our Sports desk unites American Sports (NFL, NBA, MLB, NHL, NASCAR, UFC / MMA) and International Sports (Cricket, Football / Soccer, Tennis, Formula 1, Golf, Rugby) with dedicated spaces for news, match previews, schedules, profiles, tournament coverage, and analysis.',
          'Our Entertainment desk spans Celebrity News, Hollywood, Movies, TV Shows and Streaming, Music, Entertainment Trends, Red Carpet Events, and Celebrity Interviews.',
        ],
      },
      {
        heading: 'Built for Editorial Integrity',
        paragraphs: [
          'Every article published inside TrendArena is designed to distinguish confirmed facts from opinion or preview templates. During launch preview, demonstration articles are explicitly labeled as Sample Editorial Content until replaced by verified newsroom dispatches.',
        ],
      },
    ],
  },
  'editorial-policy': {
    title: 'Editorial Policy',
    eyebrow: 'JOURNALISM STANDARDS',
    summary:
      'TrendArena adheres to transparent fact-checking, fair attribution, clear separation between news reporting and commentary, and prompt corrections.',
    sections: [
      {
        heading: 'Verification & Attribution',
        paragraphs: [
          'Journalists and editors publishing on TrendArena verify schedules, official statements, match statistics, and release announcements against primary sources before marking any article as published. Unverified rumors, fabricated quotes, and invented breaking news are strictly prohibited.',
        ],
      },
      {
        heading: 'Labels, Opinion & Sample Content',
        paragraphs: [
          'Analysis pieces, tactical previews, and opinion columns are clearly tagged by editorial format so readers always know whether they are reading a news report, a feature essay, or a schedule guide. Placeholder articles used to showcase layouts carry a visible Sample Editorial notice.',
        ],
      },
      {
        heading: 'Corrections & Updates',
        paragraphs: [
          'When factual updates are necessary, articles are edited transparently with updated timestamps. Readers may flag potential errors directly via our Contact Us page.',
        ],
      },
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    eyebrow: 'DATA PROTECTION',
    summary:
      'This Privacy Policy outlines how TrendArena collects, uses, and protects limited information supplied by readers and newsletter subscribers.',
    sections: [
      {
        heading: 'Information You Provide',
        paragraphs: [
          'When you subscribe to the TrendArena editorial digest or submit an inquiry through the Contact Us form, we store the information you intentionally submit (such as your email address, name, and message) strictly to deliver digests or respond to your request.',
        ],
      },
      {
        heading: 'Advertising & Third-Party Partners',
        paragraphs: [
          'TrendArena reserves clearly labeled display placements prepared for approved advertising partners including Adsterra and Monetag. Third-party ad scripts are not activated until publisher accounts are verified and approved. When enabled in production, those partners may process standard non-sensitive request metadata governed by their respective privacy policies.',
        ],
      },
      {
        heading: 'Security & Data Requests',
        paragraphs: [
          'Administrative tools and reader submissions are protected behind authenticated server endpoints. Readers may request removal of newsletter subscriptions or contact submissions through the Contact Us page.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    eyebrow: 'USAGE AGREEMENT',
    summary:
      'By accessing TrendArena, you agree to use published content, schedules, and interactive features lawfully and respectfully.',
    sections: [
      {
        heading: 'Intellectual Property',
        paragraphs: [
          'Original articles, editorial graphics, layout architecture, and branding published on TrendArena may not be republished commercially without written permission. Sample editorial photography and demonstration text are provided solely to illustrate the platform.',
        ],
      },
      {
        heading: 'Acceptable Use',
        paragraphs: [
          'Readers and visitors may not attempt to bypass administrative authentication, disrupt website availability, scrape protected endpoints, or submit spam or malicious payloads through public forms.',
        ],
      },
      {
        heading: 'Updates to Terms',
        paragraphs: [
          'TrendArena may revise these terms periodically as new coverage desks, regional editions, or approved monetization integrations launch.',
        ],
      },
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    eyebrow: 'DISCLOSURE',
    summary:
      'Important disclosures regarding sample editorial articles, sports scheduling templates, external links, and advertising placements.',
    sections: [
      {
        heading: 'Sample Content Notice',
        paragraphs: [
          'Articles, fixture slots, and team/player profile templates currently flagged as Sample Editorial Content exist purely to demonstrate TrendArena’s digital publishing features, responsive layout, and SEO structure. They do not claim to report live breaking news, official match scores, real athlete quotes, or verified statistics.',
        ],
      },
      {
        heading: 'No Financial or Betting Advice',
        paragraphs: [
          'Sports previews and tactical commentary published on TrendArena are informational and editorial in nature. Nothing on this site constitutes financial, legal, or wagering advice.',
        ],
      },
      {
        heading: 'Advertising Disclosure',
        paragraphs: [
          'Display advertising zones reserved for Adsterra and Monetag are clearly labeled as advertisements and separated visually from editorial headlines. No artificial impressions, clicks, or misleading popups are generated.',
        ],
      },
    ],
  },
  'cookie-policy': {
    title: 'Cookie Policy',
    eyebrow: 'BROWSER STORAGE',
    summary:
      'How TrendArena uses essential technical state and how future approved advertising integrations interact with cookies.',
    sections: [
      {
        heading: 'Essential Operation',
        paragraphs: [
          'TrendArena keeps public browsing lightweight and minimizes unnecessary browser storage. Administrator authentication tokens are held strictly in volatile memory during active CMS sessions and cleared automatically when signing out or refreshing.',
        ],
      },
      {
        heading: 'Advertising & Consent Controls',
        paragraphs: [
          'Before activating live third-party advertising tags from Adsterra or Monetag in regions requiring explicit consent (such as the EEA and UK), publishers should deploy an appropriate consent management platform aligned with applicable regulations.',
        ],
      },
    ],
  },
};

export function LegalPage({ slug }: { slug: LegalSlug }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const isContact = slug === 'contact';
  const policy = !isContact ? POLICIES[slug] : null;
  const pageTitle = isContact ? 'Contact Us – TrendArena' : `${policy?.title} – TrendArena`;
  const pageDesc = isContact
    ? 'Contact the TrendArena editorial desk regarding story pitches, corrections, partnerships, or advertising inquiries.'
    : policy?.summary || '';

  usePageSeo({
    title: pageTitle,
    description: pageDesc,
    canonicalPath: `/${slug}`,
  });

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not send message.' });
      } else {
        setFeedback({ type: 'ok', text: data.message || 'Message received.' });
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: isContact ? 'Contact Us' : policy?.title ?? 'Page' },
        ]}
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="rounded-sm border border-slate-200 bg-white p-6 sm:p-10">
            <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#EA580C]">
              {isContact ? 'EDITORIAL DESK' : policy?.eyebrow}
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold text-[#0B1B36] sm:text-4xl">
              {isContact ? 'Contact Us' : policy?.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {pageDesc}
            </p>

            {isContact ? (
              <form onSubmit={handleContactSubmit} className="mt-8 space-y-5 border-t border-slate-200 pt-7">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[#0B1B36]">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-[#0B1B36]">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#0B1B36]">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    minLength={3}
                    maxLength={140}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Editorial inquiry, correction, advertising partnership..."
                    className="mt-1.5 w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-[#0B1B36]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    minLength={15}
                    maxLength={3000}
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-sm bg-[#0B1B36] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>

                {feedback && (
                  <p
                    role="status"
                    className={`flex items-center gap-2 text-xs font-medium ${
                      feedback.type === 'ok' ? 'text-emerald-700' : 'text-[#EA580C]'
                    }`}
                  >
                    {feedback.type === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                    <span>{feedback.text}</span>
                  </p>
                )}
              </form>
            ) : (
              <div className="mt-8 space-y-7 border-t border-slate-200 pt-7">
                {policy?.sections.map((sec) => (
                  <section key={sec.heading}>
                    <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
                      {sec.heading}
                    </h2>
                    <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700">
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="rounded-sm border border-slate-200 bg-white p-5">
            <h2 className="font-mono-tabular mb-3 border-b border-slate-200 pb-2 text-xs font-semibold tracking-wider text-[#0B1B36]">
              PUBLICATION DIRECTORY
            </h2>
            <ul className="space-y-2 text-sm">
              {LEGAL_PAGES.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={p.path}
                    className={`block py-1 ${
                      p.slug === slug
                        ? 'font-semibold text-[#EA580C]'
                        : 'text-slate-700 hover:text-[#1D4ED8]'
                    }`}
                  >
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
