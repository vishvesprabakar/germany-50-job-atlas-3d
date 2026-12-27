import { Bookmark } from 'lucide-react';

export function NavBar({
  viewMode,
  onChangeView,
  savedCount,
  onOpenShortlist,
  shortlistBtnRef,
}) {
  const overLimit = savedCount > 5;
  const inRange = savedCount >= 3 && savedCount <= 5;

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Minimal emblem + product title */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onChangeView('list');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex shrink-0 items-center gap-2.5 text-ink hover:text-forest"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-md bg-forest"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
              <path d="M12 3L20 12L12 21L4 12L12 3Z" stroke="#F6F5F0" strokeWidth="1.8" />
              <circle cx="12" cy="12" r="2.2" fill="#F6F5F0" />
            </svg>
          </span>
          <span className="text-sm font-semibold tracking-tight">
            Germany Job Directory
          </span>
        </a>

        {/* Clean single-row navigation */}
        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-5">
          <button
            type="button"
            onClick={() => {
              onChangeView('list');
              const el = document.getElementById('directory');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className={`hidden px-1 py-1 text-sm transition-colors sm:inline-block ${
              viewMode === 'list'
                ? 'font-medium text-ink underline decoration-forest decoration-2 underline-offset-[18px]'
                : 'text-inkSecondary hover:text-ink'
            }`}
          >
            Directory
          </button>

          <button
            type="button"
            onClick={() => {
              onChangeView('map');
              const el = document.getElementById('directory');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className={`hidden px-1 py-1 text-sm transition-colors sm:inline-block ${
              viewMode === 'map'
                ? 'font-medium text-ink underline decoration-forest decoration-2 underline-offset-[18px]'
                : 'text-inkSecondary hover:text-ink'
            }`}
          >
            3D Map
          </button>

          <a
            href="#how-to-use"
            className="hidden px-1 py-1 text-sm text-inkSecondary transition-colors hover:text-ink md:inline-block"
          >
            How to use
          </a>

          <button
            ref={shortlistBtnRef}
            type="button"
            onClick={onOpenShortlist}
            aria-label={`Open shortlist (${savedCount} of 5 recommended sites saved)`}
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
              overLimit
                ? 'border-warnBorder bg-warnBg text-warnText hover:bg-amber-200/70'
                : inRange
                  ? 'border-forest bg-forest text-paper hover:bg-forestHover'
                  : 'border-ruleStrong bg-surface text-ink hover:border-forest hover:text-forest'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Shortlist</span>
            <span
              className={`font-mono text-xs ${
                inRange ? 'text-paper/90' : overLimit ? 'text-warnText' : 'text-inkMuted'
              }`}
            >
              {savedCount}/5
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
