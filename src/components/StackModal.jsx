import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_MAP,
  DOCUMENT_META,
  downloadPortalsCsv,
  FILTER_TAGS,
  JOB_WEBSITES,
} from '../data/jobAtlasData.js';

export function StackModal({
  open,
  pinnedIds,
  onTogglePin,
  onClearPins,
  onClose,
}) {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('all');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const pinnedSites = useMemo(
    () =>
      pinnedIds
        .map((id) => JOB_WEBSITES.find((s) => s.id === id))
        .filter(Boolean),
    [pinnedIds]
  );

  const filteredSites = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JOB_WEBSITES.filter((site) => {
      if (tag !== 'all' && !site.tags.includes(tag)) return false;
      if (!q) return true;
      const cat = CATEGORY_MAP[site.categoryId]?.title?.toLowerCase() || '';
      return (
        site.name.toLowerCase().includes(q) ||
        site.domain.toLowerCase().includes(q) ||
        site.description.toLowerCase().includes(q) ||
        cat.includes(q)
      );
    });
  }, [query, tag]);

  const handleCopy = async () => {
    const lines = [
      `My Germany Job Board Stack (${pinnedSites.length} portals)`,
      `Verified: ${DOCUMENT_META.verifiedDate}`,
      '',
      ...pinnedSites.map((s, i) => `${i + 1}. ${s.name} — ${s.url}\n   ${s.description}`),
      '',
      'Reminder: Set a job alert using your German job title + Deutschland or city, and read every ad to the end.',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (!open) return null;

  const coreCount = pinnedSites.filter((s) => s.isCore).length;
  const nicheCount = pinnedSites.length - coreCount;
  const overLimit = pinnedSites.length > 5;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/75 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="stack-modal-title"
    >
      <div
        className="glass-panel flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-alabaster/10 px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-brass">
              Summary &amp; Complete Index · Verified {DOCUMENT_META.verifiedDate}
            </p>
            <h2
              id="stack-modal-title"
              className="mt-1 font-display text-3xl font-medium text-alabaster sm:text-4xl"
            >
              50 Job Websites &amp; Your Pick-5 Stack
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadPortalsCsv(pinnedSites.length > 0 ? pinnedSites : JOB_WEBSITES, pinnedSites.length > 0 ? 'my-germany-job-stack.csv' : 'germany-50-job-websites.csv')}
              className="hidden items-center gap-1.5 rounded-full border border-alabaster/15 px-3.5 py-2 font-mono text-[10px] uppercase tracking-wider text-alabaster transition-colors hover:border-brass/60 hover:text-brass sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close index modal"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-alabaster/15 text-sageMuted transition-colors hover:border-brass/60 hover:text-alabaster"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {/* Active Stack Strip */}
          <div
            className={`rounded-xl border p-4 ${
              overLimit
                ? 'border-amber-400/50 bg-amber-500/10'
                : 'border-brass/30 bg-brass/[0.06]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className={overLimit ? 'text-amber-300' : 'text-brass'}>
                    My Stack: {pinnedSites.length} / 5
                  </span>
                  <span className="text-sageMuted">
                    ({coreCount} core · {nicheCount} field)
                  </span>
                </div>
                <p className="mt-1 text-xs text-alabaster/80">
                  {overLimit
                    ? "Rule #1 reminder: Don't use all 50. Trim to 3–5 focused portals (2–3 big boards + 1–2 for your field)."
                    : 'Pick 2–3 big boards plus 1–2 portals dedicated to your field for maximum signal.'}
                </p>
              </div>
              {pinnedSites.length > 0 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brass px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-obsidian transition-colors hover:bg-[#ebd198]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Stack'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClearPins}
                    aria-label="Clear pinned stack"
                    className="inline-flex items-center gap-1 rounded-full border border-alabaster/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-sageMuted transition-colors hover:border-red-400/50 hover:text-red-300"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                </div>
              )}
            </div>

            {pinnedSites.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {pinnedSites.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onTogglePin(s.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brass/50 bg-obsidian/55 px-3 py-1 text-xs text-alabaster transition-colors hover:border-red-400/60"
                    title="Click to remove from stack"
                  >
                    <span>{s.name}</span>
                    <X className="h-3 w-3 text-brass" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search & Tag Filters */}
          <div className="mt-5 flex flex-col gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sageMuted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by portal name, domain, role (e.g. Disponent, visa, salary, automotive)..."
                className="w-full rounded-xl border border-alabaster/15 bg-obsidian/65 py-2.5 pl-10 pr-10 text-sm text-alabaster placeholder:text-sageMuted/70 focus:border-brass/60 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-alabaster/15 text-brass transition-colors hover:border-brass/60 hover:bg-brass/15"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FILTER_TAGS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTag(t.id)}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                    tag === t.id
                      ? 'bg-forest text-alabaster ring-1 ring-emeraldGlow/60'
                      : 'border border-alabaster/10 bg-obsidian/40 text-sageMuted hover:text-alabaster'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Results Count */}
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-sageMuted">
            Showing {filteredSites.length} of 50 portals
          </p>

          {/* Filtered 50-Site Grid */}
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {filteredSites.map((site) => {
              const isPinned = pinnedIds.includes(site.id);
              const cat = CATEGORY_MAP[site.categoryId];
              return (
                <div
                  key={site.id}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                    isPinned
                      ? 'border-brass/50 bg-brass/10'
                      : 'border-alabaster/[0.08] bg-obsidian/45 hover:border-emeraldGlow/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-sageMuted">
                      #{String(site.id).padStart(2, '0')} · {cat?.shortTitle}
                    </div>
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-alabaster hover:text-brass"
                    >
                      <span>{site.name}</span>
                      <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                    </a>
                    <div className="font-mono text-[10px] text-emeraldGlow/90">
                      {site.domain}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-sageMuted">
                      {site.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePin(site.id)}
                    aria-label={isPinned ? `Remove ${site.name}` : `Pin ${site.name}`}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isPinned
                        ? 'border-brass/70 bg-brass/20 text-brass'
                        : 'border-alabaster/15 text-sageMuted hover:border-brass/50 hover:text-alabaster'
                    }`}
                  >
                    {isPinned ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Bookmark className="h-4 w-4" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
