import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, LayoutList, Orbit, Search, X } from 'lucide-react';
import { DirectoryList } from './components/DirectoryList.jsx';
import { GuideSection } from './components/GuideSection.jsx';
import { NavBar } from './components/NavBar.jsx';
import { SceneErrorBoundary } from './components/SceneErrorBoundary.jsx';
import { ShortlistDrawer } from './components/ShortlistDrawer.jsx';
import { SiteDetailModal } from './components/SiteDetailModal.jsx';
import { Toast } from './components/Toast.jsx';
import {
  CATEGORIES,
  CATEGORY_MAP,
  DOCUMENT_META,
  FILTER_TAGS,
  JOB_WEBSITES,
  STARTER_PRESETS,
  VALID_SITE_IDS,
} from './data/jobAtlasData.js';
import { useReducedMotion } from './hooks/useReducedMotion.js';
import { copyText } from './utils/clipboard.js';

// Lazy-load Three.js / R3F only when the user switches to the 3D Map view.
const AtlasScene = lazy(() => import('./scene/AtlasScene.jsx'));

const STORAGE_KEY = 'germany-job-atlas-stack-v1';

function loadSavedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Keep only unique valid numeric portal IDs
    return [...new Set(parsed.filter((id) => VALID_SITE_IDS.has(id)))];
  } catch {
    return [];
  }
}

export default function App() {
  const reducedMotion = useReducedMotion();
  const searchInputRef = useRef(null);
  const shortlistBtnRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [savedIds, setSavedIds] = useState(loadSavedIds);
  const [viewMode, setViewMode] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTags, setActiveTags] = useState([]);
  const [savedOnly, setSavedOnly] = useState(false);

  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [inspectedSite, setInspectedSite] = useState(null);
  const [copiedSiteId, setCopiedSiteId] = useState(null);
  const [toast, setToast] = useState(null);
  const [activePresetId, setActivePresetId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }, [savedIds]);

  const showToast = useCallback((message, tone = 'default', actionLabel, onAction) => {
    clearTimeout(toastTimerRef.current);
    setToast({ message, tone, actionLabel, onAction });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, actionLabel ? 5000 : 2600);
  }, []);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  // Press "/" to focus the search input cleanly
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JOB_WEBSITES.filter((site) => {
      if (selectedCategory !== 'all' && site.categoryId !== selectedCategory) return false;
      if (savedOnly && !savedIds.includes(site.id)) return false;
      if (activeTags.length > 0 && !activeTags.every((t) => site.tags.includes(t))) {
        return false;
      }
      if (!q) return true;
      const catTitle = CATEGORY_MAP[site.categoryId]?.title?.toLowerCase() || '';
      return (
        site.name.toLowerCase().includes(q) ||
        site.domain.toLowerCase().includes(q) ||
        site.description.toLowerCase().includes(q) ||
        catTitle.includes(q) ||
        site.tags.some((t) => t.replace(/-/g, ' ').includes(q))
      );
    });
  }, [searchQuery, selectedCategory, activeTags, savedOnly, savedIds]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    activeTags.length > 0 ||
    savedOnly;

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('all');
    setActiveTags([]);
    setSavedOnly(false);
    setActivePresetId(null);
  }, []);

  const handleToggleTag = useCallback((tagId) => {
    setActiveTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  }, []);

  const handleToggleSave = useCallback(
    (id) => {
      const site = JOB_WEBSITES.find((s) => s.id === id);
      if (!site) return;
      setSavedIds((prev) => {
        if (prev.includes(id)) {
          showToast(`Removed ${site.name} from shortlist.`);
          return prev.filter((item) => item !== id);
        }
        const next = [...prev, id];
        if (next.length > 5) {
          showToast(
            `Saved ${site.name} (${next.length}/5). Try keeping it to 3–5 sites.`,
            'error'
          );
        } else {
          showToast(`Saved ${site.name} (${next.length}/5).`);
        }
        return next;
      });
    },
    [showToast]
  );

  const handleLoadPreset = useCallback(
    (preset) => {
      setSavedIds(preset.siteIds);
      setActivePresetId(preset.id);
      showToast(`Loaded “${preset.label}” shortlist (${preset.siteIds.length} sites).`);
    },
    [showToast]
  );

  const handleClearAllSaved = useCallback(() => {
    const previous = [...savedIds];
    setSavedIds([]);
    showToast('Shortlist cleared.', 'default', 'Undo', () => setSavedIds(previous));
  }, [savedIds, showToast]);

  const handleCopyPlain = useCallback(
    async (text, successMsg) => {
      const ok = await copyText(text);
      if (ok) {
        showToast(successMsg);
      } else {
        showToast('Could not copy automatically. Please copy manually.', 'error');
      }
      return ok;
    },
    [showToast]
  );

  const handleCopyUrl = useCallback(
    async (site) => {
      const ok = await handleCopyPlain(site.url, `Copied link for ${site.name}.`);
      if (ok) {
        setCopiedSiteId(site.id);
        setTimeout(() => setCopiedSiteId((curr) => (curr === site.id ? null : curr)), 1800);
      }
    },
    [handleCopyPlain]
  );

  const handleCopyChecklist = useCallback(
    async (sites) => {
      const lines = [
        `My Germany job board shortlist (${sites.length} sites)`,
        '',
        ...sites.map(
          (s, i) => `${i + 1}. ${s.name} — ${s.url}\n   ${s.description}`
        ),
        '',
        'Tip: set a job alert using your German job title + Deutschland or your city, and read every ad to the end.',
      ];
      return handleCopyPlain(lines.join('\n'), `Copied ${sites.length}-site checklist.`);
    },
    [handleCopyPlain]
  );

  const activePreset = STARTER_PRESETS.find((p) => p.id === activePresetId);

  return (
    <div id="top" className="min-h-screen bg-paper text-ink">
      <NavBar
        viewMode={viewMode}
        onChangeView={setViewMode}
        savedCount={savedIds.length}
        onOpenShortlist={() => setShortlistOpen(true)}
        shortlistBtnRef={shortlistBtnRef}
      />

      <main>
        {/* Clean, direct intro band */}
        <section className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6 sm:pt-12 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl">
              50 job websites for Germany.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-inkSecondary sm:text-[17px]">
              Don&apos;t use all 50. Pick 3 to 5: two or three general boards, and one or two
              for your field. Search with your German job title and with the English one.
            </p>
          </div>

          {/* Starter shortlist helper by field */}
          <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2">
            <span className="mr-1 text-xs font-medium text-inkMuted">
              Starter shortlists:
            </span>
            {STARTER_PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleLoadPreset(preset)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-forest bg-forest text-paper'
                      : 'border-ruleStrong bg-surface text-inkSecondary hover:border-forest hover:text-forest'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {activePreset && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-inkSecondary">
              <span>
                Shortlist set to <strong className="text-ink">{activePreset.summary}</strong>.
              </span>
              <button
                type="button"
                onClick={() => setShortlistOpen(true)}
                className="font-medium text-forest underline underline-offset-4 hover:text-forestHover"
              >
                Review shortlist
              </button>
            </div>
          )}
        </section>

        {/* Directory + sticky on-page filter controls */}
        <section
          id="directory"
          aria-label="Job websites directory"
          className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8"
        >
          <div className="no-print sticky top-14 z-30 -mx-4 border-y border-rule bg-paper/95 px-4 py-3 backdrop-blur-sm sm:mx-0 sm:rounded-none sm:px-0">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              {/* Instant Search */}
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-inkMuted"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sites, fields, or terms…"
                  aria-label="Search 50 job websites"
                  className="h-10 w-full rounded-md border border-ruleStrong bg-surface pl-9 pr-14 text-sm text-ink placeholder:text-inkMuted focus:border-forest focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-inkMuted hover:bg-surfaceAlt hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <kbd
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-rule bg-surfaceAlt px-1.5 py-0.5 font-mono text-[10px] text-inkMuted sm:inline-block"
                  >
                    /
                  </kbd>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* Category dropdown */}
                <label className="sr-only" htmlFor="category-filter">
                  Filter by category
                </label>
                <select
                  id="category-filter"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="h-10 min-w-0 flex-1 rounded-md border border-ruleStrong bg-surface px-3 text-sm text-ink focus:border-forest focus:outline-none md:w-52 md:flex-none"
                >
                  <option value="all">All 11 categories (50)</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.shortTitle}
                    </option>
                  ))}
                </select>

                {/* List | 3D Map toggle */}
                <div
                  role="group"
                  aria-label="View mode"
                  className="inline-flex h-10 shrink-0 rounded-md border border-ruleStrong bg-surface p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-pressed={viewMode === 'list'}
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors ${
                      viewMode === 'list'
                        ? 'bg-forest text-paper'
                        : 'text-inkSecondary hover:text-ink'
                    }`}
                  >
                    <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>List</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('map')}
                    aria-pressed={viewMode === 'map'}
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors ${
                      viewMode === 'map'
                        ? 'bg-forest text-paper'
                        : 'text-inkSecondary hover:text-ink'
                    }`}
                  >
                    <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>3D Map</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Compact attribute filters + live count */}
            <div className="no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setSavedOnly((v) => !v)}
                aria-pressed={savedOnly}
                className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  savedOnly
                    ? 'border-forest bg-forest text-paper'
                    : 'border-rule bg-surface text-inkSecondary hover:border-forest hover:text-forest'
                }`}
              >
                <Bookmark className="h-3 w-3" aria-hidden="true" />
                <span>Saved ({savedIds.length})</span>
              </button>

              {FILTER_TAGS.map((tag) => {
                const active = activeTags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleToggleTag(tag.id)}
                    aria-pressed={active}
                    className={`shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-forest bg-forestTint text-forest'
                        : 'border-rule bg-surface text-inkSecondary hover:border-ruleStrong hover:text-ink'
                    }`}
                  >
                    {tag.label}
                  </button>
                );
              })}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="ml-1 shrink-0 px-2 py-1 text-xs font-medium text-forest underline underline-offset-4 hover:text-forestHover"
                >
                  Reset
                </button>
              )}

              <span className="ml-auto shrink-0 pl-2 font-mono text-xs text-inkMuted">
                {filteredSites.length} / 50
              </span>
            </div>
          </div>

          {/* Main content area */}
          <div className="pt-2">
            {viewMode === 'list' ? (
              <DirectoryList
                sites={filteredSites}
                savedIds={savedIds}
                copiedSiteId={copiedSiteId}
                onToggleSave={handleToggleSave}
                onCopyUrl={handleCopyUrl}
                onInspectSite={setInspectedSite}
                onClearFilters={handleClearFilters}
                hasActiveFilters={hasActiveFilters}
                searchQuery={searchQuery}
              />
            ) : (
              <div className="py-4">
                <SceneErrorBoundary onSwitchToList={() => setViewMode('list')}>
                  <Suspense
                    fallback={
                      <div className="flex h-[520px] items-center justify-center rounded-lg border border-rule bg-surfaceAlt text-sm text-inkSecondary sm:h-[580px]">
                        Loading interactive 3D map…
                      </div>
                    }
                  >
                    <AtlasScene
                      matchedSites={filteredSites}
                      savedIds={savedIds}
                      onSelectSite={setInspectedSite}
                      reducedMotion={reducedMotion}
                      showLabels={!shortlistOpen && !inspectedSite}
                    />
                  </Suspense>
                </SceneErrorBoundary>
                <p className="mt-3 text-xs text-inkMuted">
                  Note: switching to <strong>List</strong> view gives faster scanning and keyboard navigation.
                  Checked {DOCUMENT_META.verifiedDate}.
                </p>
              </div>
            )}
          </div>
        </section>

        <GuideSection onCopyText={handleCopyPlain} />
      </main>

      <ShortlistDrawer
        open={shortlistOpen}
        savedIds={savedIds}
        onToggleSave={handleToggleSave}
        onLoadPreset={handleLoadPreset}
        onClearAll={handleClearAllSaved}
        onCopyChecklist={handleCopyChecklist}
        onNotify={showToast}
        onClose={() => setShortlistOpen(false)}
        returnFocusRef={shortlistBtnRef}
      />

      <SiteDetailModal
        site={inspectedSite}
        isSaved={inspectedSite ? savedIds.includes(inspectedSite.id) : false}
        onToggleSave={handleToggleSave}
        onCopyUrl={handleCopyUrl}
        onClose={() => setInspectedSite(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
