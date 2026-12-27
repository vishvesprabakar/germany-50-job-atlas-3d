import { useEffect, useRef } from 'react';
import { ArrowUpRight, Bookmark, Check, Copy, X } from 'lucide-react';
import { CATEGORY_MAP, TAG_LABELS } from '../data/jobAtlasData.js';
import { SiteLogo } from './SiteLogo.jsx';

export function SiteDetailModal({
  site,
  isSaved,
  onToggleSave,
  onCopyUrl,
  onClose,
}) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!site) return undefined;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => closeBtnRef.current?.focus(), 20);

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [site, onClose]);

  if (!site) return null;
  const category = CATEGORY_MAP[site.categoryId];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-detail-title"
    >
      <div
        className="relative w-full max-w-lg rounded-lg border border-rule bg-paper p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close site details"
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-md text-inkMuted transition-colors hover:bg-surfaceAlt hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3.5 pr-8">
          <SiteLogo site={site} size="lg" className="mt-0.5" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-inkMuted">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: category?.color || '#164230' }}
              />
              <span className="truncate">{category?.title}</span>
            </div>

            <h3
              id="site-detail-title"
              className="mt-1 font-serif text-3xl font-medium leading-tight text-ink"
            >
              {site.name}
            </h3>

            <p className="mt-0.5 font-mono text-xs text-inkMuted">{site.domain}</p>
          </div>
        </div>

        <p className="mt-4 text-[15px] leading-relaxed text-inkSecondary">
          {site.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {site.tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-surfaceAlt px-2 py-0.5 text-xs font-medium text-inkSecondary"
            >
              {TAG_LABELS[tag] || tag.replace(/-/g, ' ')}
            </span>
          ))}
        </div>

        <p className="mt-5 border-l-2 border-forest pl-3 text-xs leading-relaxed text-inkSecondary">
          Set a job alert using your German job title plus Deutschland or your target city.
          Read English ads through to the end—many ask for German near the bottom.
        </p>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-forestHover"
          >
            <span>Open website</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={() => onCopyUrl(site)}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-ruleStrong bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-forest hover:text-forest"
          >
            <Copy className="h-4 w-4" />
            <span>Copy URL</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(site.id)}
            aria-pressed={isSaved}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-4 py-2.5 text-sm font-medium transition-colors ${
              isSaved
                ? 'border-forest bg-forestTint text-forest hover:bg-forest/15'
                : 'border-ruleStrong bg-surface text-ink hover:border-forest hover:text-forest'
            }`}
          >
            {isSaved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
