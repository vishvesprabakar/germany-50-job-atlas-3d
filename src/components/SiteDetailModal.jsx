import { useEffect } from 'react';
import { Bookmark, Check, ExternalLink, X } from 'lucide-react';
import { CATEGORY_MAP } from '../data/jobAtlasData.js';

export function SiteDetailModal({ site, isPinned, onTogglePin, onClose }) {
  useEffect(() => {
    if (!site) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [site, onClose]);

  if (!site) return null;
  const category = CATEGORY_MAP[site.categoryId];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/70 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-detail-title"
    >
      <div
        className="glass-panel relative w-full max-w-lg rounded-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close portal details"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-alabaster/15 text-sageMuted transition-colors hover:border-brass/50 hover:text-alabaster"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-brass">
          Portal {String(site.id).padStart(2, '0')} / 50 · {category?.shortTitle}
        </div>

        <h3
          id="site-detail-title"
          className="mt-2 pr-8 font-display text-4xl font-medium text-alabaster"
        >
          {site.name}
        </h3>

        <p className="mt-1 font-mono text-xs text-emeraldGlow">{site.domain}</p>

        <p className="mt-5 text-[15px] leading-relaxed text-alabaster/85">
          {site.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {site.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-alabaster/15 bg-alabaster/[0.04] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-sageMuted"
            >
              {tag.replace(/-/g, ' ')}
            </span>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-emeraldGlow/20 bg-forest/20 p-3.5 text-xs leading-relaxed text-sageMuted">
          <strong className="font-medium text-alabaster">Search tip:</strong> Set a job alert
          using your German job title plus <span className="font-mono text-brass">Deutschland</span>{' '}
          or your target city, and read English ads through to the end for German requirements.
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-alabaster ring-1 ring-emeraldGlow/50 transition-colors hover:bg-emerald-800"
          >
            <span>Open Website</span>
            <ExternalLink className="h-4 w-4 text-brass" />
          </a>

          <button
            type="button"
            onClick={() => onTogglePin(site.id)}
            className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
              isPinned
                ? 'border-brass/70 bg-brass/20 text-brass'
                : 'border-alabaster/20 text-alabaster hover:border-brass/60 hover:text-brass'
            }`}
          >
            {isPinned ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            <span>{isPinned ? 'In My Stack' : 'Pin to Stack'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
