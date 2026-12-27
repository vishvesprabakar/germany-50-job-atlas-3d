import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_MAP,
  DOCUMENT_META,
  downloadPortalsCsv,
  JOB_WEBSITES,
  STARTER_PRESETS,
} from '../data/jobAtlasData.js';
import { SiteLogo } from './SiteLogo.jsx';

export function ShortlistDrawer({
  open,
  savedIds,
  onToggleSave,
  onLoadPreset,
  onClearAll,
  onCopyChecklist,
  onNotify,
  onClose,
  returnFocusRef,
}) {
  const closeBtnRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => closeBtnRef.current?.focus(), 20);

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      returnFocusRef?.current?.focus?.();
    };
  }, [open, onClose, returnFocusRef]);

  const savedSites = useMemo(
    () =>
      savedIds
        .map((id) => JOB_WEBSITES.find((s) => s.id === id))
        .filter(Boolean),
    [savedIds]
  );

  if (!open) return null;

  const coreCount = savedSites.filter((s) => s.isCore).length;
  const fieldCount = savedSites.length - coreCount;
  const overLimit = savedSites.length > 5;
  const idealBalance = savedSites.length >= 3 && savedSites.length <= 5 && coreCount >= 1 && fieldCount >= 1;

  const handleCopy = async () => {
    const ok = await onCopyChecklist(savedSites);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExportCsv = () => {
    const target = savedSites.length > 0 ? savedSites : JOB_WEBSITES;
    const filename =
      savedSites.length > 0
        ? 'my-germany-job-shortlist.csv'
        : 'germany-50-job-websites.csv';
    const ok = downloadPortalsCsv(target, filename);
    onNotify(
      ok
        ? `Downloaded ${filename} (${target.length} sites).`
        : 'Could not download CSV in this browser.',
      ok ? 'default' : 'error'
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/35 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortlist-drawer-title"
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-rule bg-paper shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-rule px-5 py-4">
          <div>
            <h2
              id="shortlist-drawer-title"
              className="font-serif text-2xl font-medium text-ink"
            >
              My shortlist ({savedSites.length}/5)
            </h2>
            <p className="mt-0.5 text-xs text-inkMuted">
              Saved locally in your browser.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close shortlist drawer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-inkMuted transition-colors hover:border-ruleStrong hover:bg-surface hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {savedSites.length === 0 ? (
            <div>
              <p className="text-sm leading-relaxed text-inkSecondary">
                Your shortlist is empty. Pick <strong>2–3 general boards</strong> and{' '}
                <strong>1–2 sites for your field</strong>, or load a starter mix below.
              </p>

              <div className="mt-6">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-inkMuted">
                  Quick starter lists
                </p>
                <div className="divide-y divide-rule border-y border-rule">
                  {STARTER_PRESETS.slice(0, 4).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onLoadPreset(preset)}
                      className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-surfaceAlt/60"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-ink">
                          {preset.label}
                        </div>
                        <div className="truncate text-xs text-inkMuted">
                          {preset.summary}
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-forest">
                        Load ({preset.siteIds.length})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div>
              {/* Honest balance feedback */}
              <div
                className={`mb-5 rounded-md border px-3.5 py-2.5 text-xs leading-relaxed ${
                  overLimit
                    ? 'border-warnBorder/60 bg-warnBg text-warnText'
                    : idealBalance
                      ? 'border-forest/30 bg-forestTint text-forest'
                      : 'border-rule bg-surfaceAlt/70 text-inkSecondary'
                }`}
              >
                <span className="font-medium">
                  {coreCount} general · {fieldCount} field.{' '}
                </span>
                {overLimit
                  ? 'You saved more than 5 sites. Consider trimming to 3–5 so job alerts stay manageable.'
                  : idealBalance
                    ? 'Good balance of broad reach and field focus.'
                    : coreCount === 0
                      ? 'Consider adding 2–3 general boards (e.g. StepStone, Indeed, LinkedIn).'
                      : fieldCount === 0
                        ? 'Add 1–2 sites specific to your field if available.'
                        : 'Add 1–2 more sites to reach a balanced 3–5 set.'}
              </div>

              <ul className="divide-y divide-rule border-y border-rule">
                {savedSites.map((site) => (
                  <li key={site.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <SiteLogo site={site} size="sm" className="mt-0.5" />
                      <div className="min-w-0">
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm font-semibold text-ink hover:text-forest hover:underline"
                        >
                          <span className="truncate">{site.name}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-inkMuted" />
                        </a>
                        <div className="truncate font-mono text-xs text-inkMuted">
                          {CATEGORY_MAP[site.categoryId]?.shortTitle} · {site.domain}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSave(site.id)}
                      aria-label={`Remove ${site.name} from shortlist`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-inkMuted transition-colors hover:bg-surfaceAlt hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>

              <p className="mt-4 text-xs leading-relaxed text-inkMuted">
                Reminder: set a job alert on each site using your German job title plus
                Deutschland or your target city. Checked {DOCUMENT_META.verifiedDate}.
              </p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t border-rule bg-surfaceAlt/50 px-5 py-4">
          <div className="flex flex-col gap-2">
            {savedSites.length > 0 && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-forestHover"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Checklist copied' : 'Copy checklist'}</span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-ruleStrong bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-forest hover:text-forest"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{savedSites.length > 0 ? 'Export CSV' : 'Export all 50'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-ruleStrong bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-forest hover:text-forest"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print list</span>
              </button>
            </div>

            {savedSites.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="mt-1 inline-flex items-center justify-center gap-1.5 py-1 text-xs text-inkMuted transition-colors hover:text-warnText"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear shortlist</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
