import { ArrowUpRight, Bookmark, Check, Copy, Info } from 'lucide-react';
import {
  CATEGORIES,
  DOCUMENT_META,
  ENGINEERING_PROVIDERS_NOTE,
  TAG_LABELS,
} from '../data/jobAtlasData.js';
import { SiteLogo } from './SiteLogo.jsx';

// Display only the most helpful distinguishing inline tags (max 2 per row)
const DISPLAY_TAG_PRIORITY = [
  'visa',
  'salary',
  'english',
  'fast-apply',
  'service-provider',
  'reviews',
  'government',
  'mittelstand',
  'startup',
  'recruiter',
];

function getVisibleTags(tags) {
  return DISPLAY_TAG_PRIORITY.filter((t) => tags.includes(t)).slice(0, 2);
}

export function DirectoryList({
  sites,
  savedIds,
  copiedSiteId,
  onToggleSave,
  onCopyUrl,
  onInspectSite,
  onClearFilters,
  hasActiveFilters,
  searchQuery,
}) {
  if (sites.length === 0) {
    return (
      <div className="border-t border-rule py-16 text-center">
        <p className="font-serif text-2xl text-ink">No matching job websites</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-inkSecondary">
          {searchQuery
            ? `Nothing matched “${searchQuery}” with the current filters. Try a broader term like “engineering”, “visa”, or “salary”.`
            : 'No websites match the selected category and filter combination.'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-5 inline-flex items-center rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-forestHover"
          >
            Reset all filters
          </button>
        )}
      </div>
    );
  }

  // Group filtered sites in canonical category order
  const groups = CATEGORIES.map((cat) => ({
    category: cat,
    items: sites.filter((s) => s.categoryId === cat.id),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="divide-y divide-rule border-b border-rule">
      {groups.map(({ category, items }) => (
        <section
          key={category.id}
          id={`cat-${category.id}`}
          aria-labelledby={`heading-${category.id}`}
          className="py-8 first:pt-4"
        >
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id={`heading-${category.id}`}
              className="flex items-center gap-2.5 font-serif text-2xl font-medium tracking-tight text-ink sm:text-[26px]"
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              {category.title}
            </h2>
            <span className="font-mono text-xs text-inkMuted">
              {items.length} {items.length === 1 ? 'site' : 'sites'}
            </span>
          </div>

          {category.id === 'engineering' && (
            <p className="mb-4 max-w-3xl border-l-2 border-forest pl-4 text-sm leading-relaxed text-inkSecondary">
              {ENGINEERING_PROVIDERS_NOTE}
            </p>
          )}

          <ul className="divide-y divide-rule/80 border-t border-rule">
            {items.map((site) => {
              const isSaved = savedIds.includes(site.id);
              const isCopied = copiedSiteId === site.id;
              const tags = getVisibleTags(site.tags);

              return (
                <li
                  key={site.id}
                  className={`group grid grid-cols-1 gap-3 py-4 transition-colors sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-6 ${
                    isSaved ? 'bg-forestTint/55 -mx-3 px-3 rounded-md' : 'hover:bg-surfaceAlt/50 -mx-3 px-3 rounded-md'
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <SiteLogo site={site} size="md" className="mt-0.5" />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[15px] font-semibold text-ink underline-offset-4 hover:text-forest hover:underline"
                        >
                          <span>{site.name}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 shrink-0 text-inkMuted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest"
                            aria-hidden="true"
                          />
                        </a>
                        <span className="font-mono text-xs text-inkMuted">{site.domain}</span>
                      </div>

                      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-inkSecondary">
                        {site.description}
                      </p>

                      {tags.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          {tags.map((tagId) => (
                            <span
                              key={tagId}
                              className="text-xs font-medium text-forest"
                            >
                              {TAG_LABELS[tagId] || tagId}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Direct, obvious row actions (aligned with text edge on mobile) */}
                  <div className="flex shrink-0 items-center gap-1.5 pl-12 sm:pl-0 sm:pt-0.5">
                    <button
                      type="button"
                      onClick={() => onInspectSite(site)}
                      aria-label={`Details and tips for ${site.name}`}
                      title="Details"
                      className="no-print inline-flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-inkMuted transition-colors hover:border-ruleStrong hover:bg-surface hover:text-ink"
                    >
                      <Info className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onCopyUrl(site)}
                      aria-label={`Copy link for ${site.name}`}
                      title={isCopied ? 'Copied' : 'Copy link'}
                      className="no-print inline-flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-inkMuted transition-colors hover:border-ruleStrong hover:bg-surface hover:text-ink"
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4 text-forest" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSave(site.id)}
                      aria-pressed={isSaved}
                      aria-label={
                        isSaved
                          ? `Remove ${site.name} from shortlist`
                          : `Save ${site.name} to shortlist`
                      }
                      className={`no-print inline-flex h-9 min-w-[84px] items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors ${
                        isSaved
                          ? 'border-forest bg-forest text-paper hover:bg-forestHover'
                          : 'border-ruleStrong bg-surface text-ink hover:border-forest hover:text-forest'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Save</span>
                        </>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {/* Honest closing fallback note */}
      <div className="py-6 text-sm text-inkSecondary">
        <span className="font-medium text-ink">Don&apos;t see your field? </span>
        {DOCUMENT_META.fallbackNote}
      </div>
    </div>
  );
}
