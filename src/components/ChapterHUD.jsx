import { useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Bookmark,
  Check,
  Download,
  ExternalLink,
  Languages,
  Layers,
} from 'lucide-react';
import {
  CATEGORY_MAP,
  CHAPTERS,
  DOCUMENT_META,
  downloadPortalsCsv,
  ENGINEERING_PROVIDERS_NOTE,
  JOB_WEBSITES,
  PLAYBOOK_RULES,
  ROLE_LANGUAGE_EXAMPLES,
} from '../data/jobAtlasData.js';

function SiteRow({ site, isPinned, onTogglePin, onSelectSite, onHoverSite }) {
  const isProvider = site.tags.includes('service-provider');
  const hasVisa = site.tags.includes('visa');
  const hasSalary = site.tags.includes('salary');
  const isFast = site.tags.includes('fast-apply');
  const isEng = site.tags.includes('english');

  return (
    <div
      onMouseEnter={() => onHoverSite(site)}
      onMouseLeave={() => onHoverSite(null)}
      className={`group flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5 transition-all duration-200 ${
        isPinned
          ? 'border-brass/50 bg-brass/10'
          : 'border-alabaster/[0.06] bg-obsidian/35 hover:border-emeraldGlow/40 hover:bg-forest/25'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelectSite(site)}
        data-cursor="VIEW"
        className="min-w-0 flex-1 text-left"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="truncate text-[13px] font-medium text-alabaster group-hover:text-white">
            {site.name}
          </span>
          <span className="font-mono text-[10px] text-sageMuted/80">
            {site.domain}
          </span>
          {isProvider && (
            <span className="glass-chip-brass rounded px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-brass">
              Service Provider
            </span>
          )}
          {hasVisa && (
            <span className="glass-chip rounded px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-200">
              Visa / Reloc
            </span>
          )}
          {hasSalary && (
            <span className="rounded border border-teal-400/30 bg-teal-500/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-teal-200">
              Salary
            </span>
          )}
          {isFast && (
            <span className="rounded border border-cyan-300/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-cyan-200">
              Fast Apply
            </span>
          )}
          {isEng && !hasVisa && (
            <span className="rounded border border-alabaster/15 bg-alabaster/5 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-alabaster/80">
              EN
            </span>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-sageMuted">
          {site.description}
        </p>
      </button>

      <div className="flex shrink-0 items-center gap-1 pt-0.5">
        <button
          type="button"
          onClick={() => onTogglePin(site.id)}
          data-cursor={isPinned ? 'DROP' : 'PIN'}
          aria-label={isPinned ? `Remove ${site.name} from stack` : `Pin ${site.name} to stack`}
          className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
            isPinned
              ? 'border-brass/70 bg-brass/20 text-brass'
              : 'border-alabaster/10 bg-alabaster/[0.03] text-sageMuted hover:border-brass/45 hover:text-alabaster'
          }`}
        >
          {isPinned ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
        </button>
        <a
          href={site.url}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="OPEN"
          aria-label={`Open ${site.name} in new tab`}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-alabaster/10 bg-alabaster/[0.03] text-sageMuted transition-colors hover:border-emeraldGlow/50 hover:text-emerald-200"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}

function CategoryBlock({ categoryId, pinnedIds, onTogglePin, onSelectSite, onHoverSite, showEngCallout }) {
  const category = CATEGORY_MAP[categoryId];
  const sites = JOB_WEBSITES.filter((s) => s.categoryId === categoryId);
  if (!category) return null;

  return (
    <div className="mt-5 first:mt-0">
      <div className="mb-2.5 flex items-baseline justify-between border-b border-alabaster/10 pb-2">
        <h3 className="font-display text-xl font-medium tracking-wide text-alabaster">
          {category.title}
        </h3>
        <span className="ml-3 shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-brass">
          {String(sites.length).padStart(2, '0')} sites
        </span>
      </div>

      {showEngCallout && (
        <div className="mb-3 rounded-xl border border-brass/30 bg-brass/[0.07] px-3.5 py-2.5 text-[12px] leading-relaxed text-alabaster/90">
          <span className="mr-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-brass">
            Year-Round Hiring ·
          </span>
          {ENGINEERING_PROVIDERS_NOTE}
        </div>
      )}

      <div className="grid gap-2">
        {sites.map((site) => (
          <SiteRow
            key={site.id}
            site={site}
            isPinned={pinnedIds.includes(site.id)}
            onTogglePin={onTogglePin}
            onSelectSite={onSelectSite}
            onHoverSite={onHoverSite}
          />
        ))}
      </div>
    </div>
  );
}

function ChapterMeta({ chapter }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em]">
      <span className="rounded-full border border-brass/40 bg-brass/10 px-2.5 py-1 text-brass">
        {chapter.index}
      </span>
      <span className="text-sageMuted">{chapter.eyebrow}</span>
    </div>
  );
}

function ChapterMetrics({ metrics }) {
  return (
    <div className="mt-4 grid grid-cols-3 gap-3 border-t border-alabaster/10 pt-3">
      {metrics.map((m) => (
        <div key={m.label}>
          <div className="font-display text-2xl font-medium text-alabaster sm:text-3xl">
            {m.value}
          </div>
          <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-sageMuted">
            {m.label}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChapterHUD({
  pinnedIds,
  onTogglePin,
  onSelectSite,
  onHoverSite,
  onJumpChapter,
  onOpenStack,
}) {
  const [roleIdx, setRoleIdx] = useState(0);
  const [showGerman, setShowGerman] = useState(true);
  const currentRole = ROLE_LANGUAGE_EXAMPLES[roleIdx];

  const [ch0, ch1, ch2, ch3, ch4, ch5] = CHAPTERS;
  const bigCount = pinnedIds.filter((id) => {
    const s = JOB_WEBSITES.find((item) => item.id === id);
    return s && s.isCore;
  }).length;
  const nicheCount = pinnedIds.length - bigCount;

  return (
    <main className="pointer-events-none relative z-10 w-full">
      {/* ── CHAPTER 00: HERO ── */}
      <section
        id="chapter-0"
        data-chapter="0"
        className="flex min-h-[108vh] items-center px-5 pb-20 pt-28 md:px-12 lg:px-16"
      >
        <div className="pointer-events-auto w-full max-w-xl">
          <ChapterMeta chapter={ch0} />

          <h1 className="font-display text-5xl font-medium leading-[1.03] tracking-tight text-alabaster sm:text-6xl lg:text-7xl">
            Stop Searching Fifty.{' '}
            <span className="italic text-brass">Pick Five.</span>
          </h1>

          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-alabaster/80 sm:text-base">
            {ch0.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onJumpChapter(1)}
              data-cursor="SCROLL"
              className="group inline-flex items-center gap-2.5 rounded-full bg-forest px-6 py-3 text-sm font-medium text-alabaster ring-1 ring-emeraldGlow/50 transition-all hover:bg-emerald-800 hover:ring-brass/60"
            >
              <span>Begin the Atlas</span>
              <ArrowDown className="h-4 w-4 text-brass transition-transform group-hover:translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={onOpenStack}
              data-cursor="STACK"
              className="glass-panel-subtle inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm text-alabaster/90 transition-colors hover:border-brass/60 hover:text-brass"
            >
              <Layers className="h-4 w-4 text-brass" />
              <span>Browse All 50</span>
            </button>
          </div>

          <ChapterMetrics metrics={ch0.metrics} />
        </div>
      </section>

      {/* ── CHAPTER 01: PLAYBOOK ── */}
      <section
        id="chapter-1"
        data-chapter="1"
        className="flex min-h-[108vh] items-start justify-end px-5 pb-16 pt-20 md:px-12 lg:px-16"
      >
        <div className="glass-panel pointer-events-auto w-full max-w-xl rounded-2xl p-5 sm:px-6 sm:py-5">
          <ChapterMeta chapter={ch1} />
          <h2 className="font-display text-3xl font-medium leading-tight text-alabaster sm:text-[40px]">
            {ch1.title}
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-sageMuted">{ch1.subtitle}</p>

          <div className="mt-3 space-y-2">
            {PLAYBOOK_RULES.map((rule) => (
              <div
                key={rule.index}
                className="flex items-start gap-4 rounded-xl border border-alabaster/[0.07] bg-obsidian/45 px-3.5 py-2.5"
              >
                <div className="shrink-0 text-right">
                  <div className="font-display text-xl font-medium text-brass">
                    {rule.metric}
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-sageMuted">
                    {rule.metricLabel}
                  </div>
                </div>
                <div className="min-w-0 border-l border-alabaster/10 pl-4">
                  <div className="font-mono text-[10px] tracking-[0.2em] text-emeraldGlow">
                    RULE {rule.index}
                  </div>
                  <h3 className="mt-0.5 text-[14px] font-medium text-alabaster">
                    {rule.title}
                  </h3>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-sageMuted">
                    {rule.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Dual-Language Job Title Switcher */}
          <div className="mt-4 rounded-xl border border-emeraldGlow/25 bg-forest/20 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-200">
                <Languages className="h-3.5 w-3.5" />
                Dual-Title Search Lens
              </span>
              <button
                type="button"
                onClick={() => setShowGerman((v) => !v)}
                data-cursor="FLIP"
                className="rounded-full border border-brass/40 bg-obsidian/50 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-brass transition-colors hover:bg-brass/15"
              >
                {showGerman ? 'DE Active' : 'EN Active'}
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {ROLE_LANGUAGE_EXAMPLES.map((ex, i) => (
                <button
                  key={ex.en}
                  type="button"
                  onClick={() => setRoleIdx(i)}
                  className={`rounded-full px-2.5 py-1 font-mono text-[10px] transition-colors ${
                    i === roleIdx
                      ? 'bg-emeraldGlow/25 text-alabaster ring-1 ring-emeraldGlow/45'
                      : 'bg-obsidian/40 text-sageMuted hover:text-alabaster'
                  }`}
                >
                  {ex.en}
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-alabaster/10 pt-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-sageMuted">
                  {showGerman ? 'Search in German' : 'Search in English'}
                </div>
                <div className="mt-0.5 font-display text-2xl text-alabaster">
                  {showGerman ? currentRole.de : currentRole.en}
                </div>
              </div>
              <div className="text-right font-mono text-[10px] text-brass/90">
                <div>{currentRole.target}</div>
                <div className="text-sageMuted/80">{currentRole.hint}</div>
              </div>
            </div>
          </div>

          <ChapterMetrics metrics={ch1.metrics} />
        </div>
      </section>

      {/* ── CHAPTER 02: FOUNDATION (16 PORTALS) ── */}
      <section
        id="chapter-2"
        data-chapter="2"
        className="flex min-h-[155vh] items-center justify-start px-5 py-24 md:px-12 lg:px-16"
      >
        <div className="glass-panel pointer-events-auto w-full max-w-2xl rounded-2xl p-6 sm:p-8">
          <ChapterMeta chapter={ch2} />
          <h2 className="font-display text-4xl font-medium leading-tight text-alabaster sm:text-5xl">
            {ch2.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-sageMuted">{ch2.subtitle}</p>

          <div className="mt-6">
            <CategoryBlock
              categoryId="big-boards"
              pinnedIds={pinnedIds}
              onTogglePin={onTogglePin}
              onSelectSite={onSelectSite}
              onHoverSite={onHoverSite}
            />
            <CategoryBlock
              categoryId="search-engines"
              pinnedIds={pinnedIds}
              onTogglePin={onTogglePin}
              onSelectSite={onSelectSite}
              onHoverSite={onHoverSite}
            />
          </div>

          <ChapterMetrics metrics={ch2.metrics} />
        </div>
      </section>

      {/* ── CHAPTER 03: RELOCATION, STARTUPS & IT (13 PORTALS) ── */}
      <section
        id="chapter-3"
        data-chapter="3"
        className="flex min-h-[145vh] items-center justify-end px-5 py-24 md:px-12 lg:px-16"
      >
        <div className="glass-panel pointer-events-auto w-full max-w-2xl rounded-2xl p-6 sm:p-8">
          <ChapterMeta chapter={ch3} />
          <h2 className="font-display text-4xl font-medium leading-tight text-alabaster sm:text-5xl">
            {ch3.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-sageMuted">{ch3.subtitle}</p>

          <div className="mt-6">
            <CategoryBlock
              categoryId="english-startups"
              pinnedIds={pinnedIds}
              onTogglePin={onTogglePin}
              onSelectSite={onSelectSite}
              onHoverSite={onHoverSite}
            />
            <CategoryBlock
              categoryId="it-software"
              pinnedIds={pinnedIds}
              onTogglePin={onTogglePin}
              onSelectSite={onSelectSite}
              onHoverSite={onHoverSite}
            />
          </div>

          <ChapterMetrics metrics={ch3.metrics} />
        </div>
      </section>

      {/* ── CHAPTER 04: ENGINEERING & SUPPLY CHAIN (10 PORTALS) ── */}
      <section
        id="chapter-4"
        data-chapter="4"
        className="flex min-h-[140vh] items-center justify-start px-5 py-24 md:px-12 lg:px-16"
      >
        <div className="glass-panel pointer-events-auto w-full max-w-2xl rounded-2xl p-6 sm:p-8">
          <ChapterMeta chapter={ch4} />
          <h2 className="font-display text-4xl font-medium leading-tight text-alabaster sm:text-5xl">
            {ch4.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-sageMuted">{ch4.subtitle}</p>

          <div className="mt-6">
            <CategoryBlock
              categoryId="engineering"
              pinnedIds={pinnedIds}
              onTogglePin={onTogglePin}
              onSelectSite={onSelectSite}
              onHoverSite={onHoverSite}
              showEngCallout
            />
            <CategoryBlock
              categoryId="supply-chain"
              pinnedIds={pinnedIds}
              onTogglePin={onTogglePin}
              onSelectSite={onSelectSite}
              onHoverSite={onHoverSite}
            />
          </div>

          <ChapterMetrics metrics={ch4.metrics} />
        </div>
      </section>

      {/* ── CHAPTER 05: SPECIALIST ORBITS & FOOTER (11 PORTALS) ── */}
      <section
        id="chapter-5"
        data-chapter="5"
        className="flex min-h-[125vh] flex-col items-center justify-center px-5 pb-16 pt-24 md:px-12 lg:px-16"
      >
        <div className="glass-panel pointer-events-auto w-full max-w-5xl rounded-2xl p-6 sm:p-10">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex">
              <ChapterMeta chapter={ch5} />
            </div>
            <h2 className="font-display text-4xl font-medium leading-tight text-alabaster sm:text-5xl">
              {ch5.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-sageMuted">{ch5.subtitle}</p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <CategoryBlock
              categoryId="finance"
              pinnedIds={pinnedIds}
              onTogglePin={onTogglePin}
              onSelectSite={onSelectSite}
              onHoverSite={onHoverSite}
            />
            <CategoryBlock
              categoryId="sales-marketing"
              pinnedIds={pinnedIds}
              onTogglePin={onTogglePin}
              onSelectSite={onSelectSite}
              onHoverSite={onHoverSite}
            />
            <CategoryBlock
              categoryId="research"
              pinnedIds={pinnedIds}
              onTogglePin={onTogglePin}
              onSelectSite={onSelectSite}
              onHoverSite={onHoverSite}
            />
            <CategoryBlock
              categoryId="graduates"
              pinnedIds={pinnedIds}
              onTogglePin={onTogglePin}
              onSelectSite={onSelectSite}
              onHoverSite={onHoverSite}
            />
            <div className="md:col-span-2">
              <CategoryBlock
                categoryId="senior-recruiters"
                pinnedIds={pinnedIds}
                onTogglePin={onTogglePin}
                onSelectSite={onSelectSite}
                onHoverSite={onHoverSite}
              />
            </div>
          </div>

          {/* Closing Fallback Guidance + Personal Stack Summary */}
          <div className="mt-8 grid gap-4 border-t border-alabaster/10 pt-6 md:grid-cols-2">
            <div className="rounded-xl border border-alabaster/10 bg-obsidian/45 p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
                No website for your field?
              </p>
              <p className="mt-2 text-sm leading-relaxed text-alabaster/90">
                {DOCUMENT_META.fallbackNote}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-sageMuted">
                Combine your German and English job titles inside alerts on 2–3 broad boards for full coverage.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-brass/30 bg-brass/[0.06] p-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
                  Your Focused Stack
                </p>
                <p className="mt-1.5 font-display text-3xl text-alabaster">
                  {pinnedIds.length} / 5 selected
                </p>
                <p className="mt-1 text-xs text-sageMuted">
                  {bigCount} core board{bigCount === 1 ? '' : 's'} · {nicheCount} field portal
                  {nicheCount === 1 ? '' : 's'} (ideal: 2–3 core + 1–2 field).
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onOpenStack}
                  data-cursor="REVIEW"
                  className="inline-flex items-center gap-1.5 rounded-full bg-brass px-4 py-2 text-xs font-medium text-obsidian transition-colors hover:bg-[#ead098]"
                >
                  <span>Review &amp; Export Stack</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => downloadPortalsCsv()}
                  data-cursor="CSV"
                  className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/20 px-4 py-2 text-xs text-alabaster transition-colors hover:border-brass/60 hover:text-brass"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
          </div>

          <footer className="mt-8 border-t border-alabaster/10 pt-5 text-center text-[11px] leading-relaxed text-sageMuted">
            <p>
              Links checked on{' '}
              <span className="text-alabaster/90">{DOCUMENT_META.verifiedDate}</span>.
              Websites change over time—verify each portal directly before applying.
            </p>
          </footer>
        </div>
      </section>
    </main>
  );
}
