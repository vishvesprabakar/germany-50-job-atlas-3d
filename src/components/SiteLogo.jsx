import { useEffect, useMemo, useState } from 'react';
import { CATEGORY_MAP } from '../data/jobAtlasData.js';

// Clean hostname extracted from the portal's full URL (avoids path segments).
function getHostname(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

// Crisp fallback monogram when an icon cannot load or is blocked.
function getMonogram(name) {
  const cleaned = String(name || '')
    .replace(/\.de$|\.com$|\.io$|\.eu$|\.org$|\.jobs$/i, '')
    .trim();
  const parts = cleaned.split(/[\s\-_.]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || '?';
}

// Optional explicit overrides for domains where default favicon lookup needs tuning.
const LOGO_HOST_OVERRIDES = {
  'www.arbeitsagentur.de': 'arbeitsagentur.de',
  'euraxess.ec.europa.eu': 'euraxess.ec.europa.eu',
  'eures.europa.eu': 'eures.europa.eu',
  'www.make-it-in-germany.com': 'make-it-in-germany.com',
  'de.indeed.com': 'indeed.com',
  'de.jooble.org': 'jooble.org',
  'www.kununu.com': 'kununu.com',
  'www.roberthalf.com': 'roberthalf.com',
  'www.brunel.net': 'brunel.net',
  'www.ferchau.com': 'ferchau.com',
  'www.munich-startup.de': 'munich-startup.de',
  'www.linkedin.com': 'linkedin.com',
  'www.efinancialcareers.de': 'efinancialcareers.com',
};

const SIZE_STYLES = {
  sm: { box: 'h-7 w-7 rounded p-0.5', img: 'h-5 w-5 shrink-0', text: 'text-[10px]' },
  md: { box: 'h-9 w-9 rounded-md p-1', img: 'h-6 w-6 shrink-0', text: 'text-[11px]' },
  lg: { box: 'h-12 w-12 rounded-lg p-1.5', img: 'h-8 w-8 shrink-0', text: 'text-sm' },
};

export function SiteLogo({ site, size = 'md', className = '' }) {
  const styles = SIZE_STYLES[size] || SIZE_STYLES.md;
  const hostname = useMemo(() => {
    const raw = getHostname(site?.url);
    return LOGO_HOST_OVERRIDES[raw] || raw;
  }, [site?.url]);

  const sources = useMemo(() => {
    if (!hostname) return [];
    return [
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=128`,
      `https://icons.duckduckgo.com/ip3/${encodeURIComponent(hostname)}.ico`,
    ];
  }, [hostname]);

  const [sourceIndex, setSourceIndex] = useState(0);

  // Reset attempt index whenever the site changes (e.g., modal/hover reuse)
  useEffect(() => {
    setSourceIndex(0);
  }, [hostname]);

  const activeSrc = sources[sourceIndex];
  const accentColor = CATEGORY_MAP[site?.categoryId]?.color || '#164230';
  const monogram = useMemo(() => getMonogram(site?.name), [site?.name]);

  const handleError = () => {
    setSourceIndex((prev) => prev + 1);
  };

  const handleLoad = (e) => {
    const img = e.currentTarget;
    // Skip empty 0px images
    if (img.naturalWidth === 0) {
      setSourceIndex((prev) => prev + 1);
    }
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-rule bg-surface ${styles.box} ${className}`}
      aria-hidden="true"
    >
      {activeSrc ? (
        <img
          src={activeSrc}
          alt=""
          width={32}
          height={32}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={handleError}
          onLoad={handleLoad}
          className={`${styles.img} object-contain`}
        />
      ) : (
        <span
          className={`font-mono font-semibold leading-none tracking-tight ${styles.text}`}
          style={{ color: accentColor }}
        >
          {monogram}
        </span>
      )}
    </span>
  );
}
