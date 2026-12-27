import { CATEGORIES, JOB_WEBSITES } from '../data/jobAtlasData.js';

// Balanced spatial coordinates for all 11 categories and 50 websites.
// Core boards occupy the center hub; specialized fields orbit cleanly around it.
export function computeAtlasLayout() {
  const categoryCenters = {};
  const sitePositions = {};

  // Inner core hub: 12 general boards + 4 meta-search engines
  categoryCenters['big-boards'] = [0, 0.25, 0];
  categoryCenters['search-engines'] = [0, 1.55, 0];

  const nicheCats = CATEGORIES.filter((c) => c.group === 'niche');
  nicheCats.forEach((cat, idx) => {
    const angle = (idx / nicheCats.length) * Math.PI * 2 - Math.PI / 2;
    const radius = 5.4;
    const elev = Math.sin(idx * 1.45) * 0.9;
    categoryCenters[cat.id] = [
      Math.cos(angle) * radius,
      elev,
      Math.sin(angle) * radius,
    ];
  });

  // Big job boards (12): neat circular ring around the core
  const bigBoards = JOB_WEBSITES.filter((s) => s.categoryId === 'big-boards');
  bigBoards.forEach((site, i) => {
    const a = (i / bigBoards.length) * Math.PI * 2;
    const r = 2.3;
    sitePositions[site.id] = [
      Math.cos(a) * r,
      0.15 + Math.sin(a * 2) * 0.22,
      Math.sin(a) * r,
    ];
  });

  // Search engines (4): elevated inner hub directly above big boards
  const engines = JOB_WEBSITES.filter((s) => s.categoryId === 'search-engines');
  engines.forEach((site, i) => {
    const a = (i / engines.length) * Math.PI * 2 + Math.PI * 0.25;
    const r = 0.95;
    sitePositions[site.id] = [Math.cos(a) * r, 1.55, Math.sin(a) * r];
  });

  // Niche categories (34 sites across 9 clusters)
  nicheCats.forEach((cat) => {
    const list = JOB_WEBSITES.filter((s) => s.categoryId === cat.id);
    const [cx, cy, cz] = categoryCenters[cat.id];
    const clusterRadius = list.length >= 6 ? 1.15 : list.length >= 4 ? 0.9 : 0.62;

    list.forEach((site, i) => {
      const a = (i / list.length) * Math.PI * 2;
      const yOffset = list.length >= 6 ? (i % 2 === 0 ? 0.35 : -0.35) : (i % 2 === 0 ? 0.18 : -0.18);
      sitePositions[site.id] = [
        cx + Math.cos(a) * clusterRadius,
        cy + yOffset,
        cz + Math.sin(a) * clusterRadius,
      ];
    });
  });

  return { categoryCenters, sitePositions };
}

export const { categoryCenters: CATEGORY_CENTERS, sitePositions: SITE_POSITIONS } =
  computeAtlasLayout();
