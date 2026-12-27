import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  DOCUMENT_META,
  ROLE_LANGUAGE_EXAMPLES,
  USAGE_RULES,
} from '../data/jobAtlasData.js';

export function GuideSection({ onCopyText }) {
  const [copiedRole, setCopiedRole] = useState('');

  const handleCopyTerm = async (term) => {
    const ok = await onCopyText(term, `Copied “${term}”`);
    if (ok) {
      setCopiedRole(term);
      setTimeout(() => setCopiedRole(''), 1800);
    }
  };

  return (
    <section
      id="how-to-use"
      aria-labelledby="guide-heading"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="max-w-2xl">
        <h2
          id="guide-heading"
          className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl"
        >
          How to use this list
        </h2>
        <p className="mt-2 text-base leading-relaxed text-inkSecondary">
          Applying everywhere wastes time. A smaller shortlist with proper alerts works better.
        </p>
      </div>

      {/* 3 clean typographic columns — no nested bordered cards */}
      <div className="mt-10 grid gap-8 border-t border-rule pt-8 md:grid-cols-3">
        {USAGE_RULES.map((rule) => (
          <div key={rule.number}>
            <span className="font-mono text-xs font-medium text-forest">
              {rule.number}
            </span>
            <h3 className="mt-2 font-serif text-xl font-medium text-ink">
              {rule.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-inkSecondary">
              {rule.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Practical German ↔ English role title table with 1-click copy */}
      <div className="mt-12 border-t border-rule pt-8">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-serif text-2xl font-medium text-ink">
            Example German job titles to search
          </h3>
          <span className="text-xs text-inkMuted">
            Click a German title to copy it for job alerts
          </span>
        </div>

        {/* Responsive layout: stacked rows on mobile, crisp 3-column table on sm+ */}
        <ul className="divide-y divide-rule border-y border-rule sm:hidden">
          {ROLE_LANGUAGE_EXAMPLES.map((row) => {
            const isCopied = copiedRole === row.de;
            return (
              <li key={row.en} className="py-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-inkMuted">{row.en}</div>
                    <button
                      type="button"
                      onClick={() => handleCopyTerm(row.de)}
                      className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-forest"
                    >
                      <span>{row.de}</span>
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="mt-1 text-xs text-inkSecondary">{row.where}</div>
              </li>
            );
          })}
        </ul>

        <div className="hidden sm:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-ruleStrong text-xs uppercase tracking-wider text-inkMuted">
                <th className="py-2.5 pr-4 font-medium">English title</th>
                <th className="py-2.5 pr-4 font-medium">German title</th>
                <th className="py-2.5 font-medium">Where to search</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {ROLE_LANGUAGE_EXAMPLES.map((row) => {
                const isCopied = copiedRole === row.de;
                return (
                  <tr key={row.en}>
                    <td className="py-3 pr-4 text-ink">{row.en}</td>
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => handleCopyTerm(row.de)}
                        className="inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 font-medium text-forest transition-colors hover:bg-forestTint"
                      >
                        <span>{row.de}</span>
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                        )}
                      </button>
                    </td>
                    <td className="py-3 text-inkSecondary">{row.where}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <footer className="mt-12 border-t border-rule pt-6 text-xs text-inkMuted">
        <p>
          Links last checked on{' '}
          <span className="font-medium text-inkSecondary">
            {DOCUMENT_META.verifiedDate}
          </span>
          . Websites change over time, so double-check availability when applying.
        </p>
      </footer>
    </section>
  );
}
