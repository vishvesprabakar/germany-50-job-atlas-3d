import { JOB_WEBSITES } from '../data/jobAtlasData.js';

export const CHAPTER_Z = {
  0: 0,
  1: -13,
  2: -26,
  3: -39,
  4: -52,
  5: -65,
};

// Carefully choreographed camera anchors leaving generous negative space
// for the editorial HUD overlay on the alternating side.
export const CAMERA_WAYPOINTS = [
  {
    pos: [0.0, 0.28, 11.4],
    target: [0.35, -0.05, 0.0],
    bg: '#050a08',
    fog: '#050a08',
    keyColor: '#e6cb93',
    rimColor: '#34d399',
    accentColor: '#1c4532',
    ambient: 0.42,
  },
  {
    pos: [1.3, 0.18, -5.0],
    target: [-0.95, 0.0, -13.0],
    bg: '#060c0a',
    fog: '#060c0a',
    keyColor: '#f0e4cd',
    rimColor: '#38a173',
    accentColor: '#21543d',
    ambient: 0.44,
  },
  {
    pos: [-1.4, 0.72, -16.8],
    target: [0.95, -0.05, -26.0],
    bg: '#060e0b',
    fog: '#060e0b',
    keyColor: '#e8e2d5',
    rimColor: '#34d399',
    accentColor: '#d8b878',
    ambient: 0.46,
  },
  {
    pos: [1.45, 0.45, -29.8],
    target: [-1.05, 0.05, -39.0],
    bg: '#050c0f',
    fog: '#050c0f',
    keyColor: '#67e8f9',
    rimColor: '#2dd4bf',
    accentColor: '#d8b878',
    ambient: 0.46,
  },
  {
    pos: [-1.35, 0.85, -42.8],
    target: [0.95, -0.05, -52.0],
    bg: '#0b0906',
    fog: '#0b0906',
    keyColor: '#f5b04a',
    rimColor: '#d8b878',
    accentColor: '#2e6f52',
    ambient: 0.48,
  },
  {
    pos: [0.0, 1.05, -54.8],
    target: [0.0, 0.25, -65.0],
    bg: '#070d0a',
    fog: '#070d0a',
    keyColor: '#eddab0',
    rimColor: '#4ade80',
    accentColor: '#d8b878',
    ambient: 0.5,
  },
];

// Deterministic spatial coordinates for all 50 job websites across Chapters 02–05.
export function computeSitePositions() {
  const map = {};

  const byCat = (catId) => JOB_WEBSITES.filter((s) => s.categoryId === catId);

  // Ch 02 (z = -26): 12 Big Job Boards in an elevated colonnade arc/ring
  const bigBoards = byCat('big-boards');
  bigBoards.forEach((site, i) => {
    const angle = (i / bigBoards.length) * Math.PI * 2 - Math.PI * 0.5;
    const radius = 4.15;
    map[site.id] = [
      Math.cos(angle) * radius + 0.8,
      Math.sin(angle * 2) * 0.55 + 0.2,
      CHAPTER_Z[2] + Math.sin(angle) * radius * 0.62,
    ];
  });

  // Ch 02: 4 Search Engines on inner elevated brass aggregator ring
  const engines = byCat('search-engines');
  engines.forEach((site, i) => {
    const angle = (i / engines.length) * Math.PI * 2 + Math.PI * 0.25;
    const radius = 1.95;
    map[site.id] = [
      Math.cos(angle) * radius + 0.8,
      0.85 * (i % 2 === 0 ? 1 : -0.7),
      CHAPTER_Z[2] + Math.sin(angle) * radius * 0.65,
    ];
  });

  // Ch 03 (z = -39): 5 English / Relocation / Startups along inner warm helix
  const startups = byCat('english-startups');
  startups.forEach((site, i) => {
    const t = i / Math.max(startups.length - 1, 1);
    const angle = t * Math.PI * 2.1 + 0.2;
    const radius = 1.75;
    map[site.id] = [
      Math.cos(angle) * radius - 0.8,
      (t - 0.5) * 3.6,
      CHAPTER_Z[3] + Math.sin(angle) * radius * 0.85,
    ];
  });

  // Ch 03: 8 IT & Software along outer cyan-emerald helix
  const itSites = byCat('it-software');
  itSites.forEach((site, i) => {
    const t = i / Math.max(itSites.length - 1, 1);
    const angle = t * Math.PI * 2.6 + Math.PI;
    const radius = 3.45;
    map[site.id] = [
      Math.cos(angle) * radius - 0.8,
      (t - 0.5) * 4.5,
      CHAPTER_Z[3] + Math.sin(angle) * radius * 0.72,
    ];
  });

  // Ch 04 (z = -52): 2 core engineering boards + 6 service providers around turbine
  const eng = byCat('engineering');
  const coreEng = eng.filter((s) => !s.tags.includes('service-provider'));
  const providers = eng.filter((s) => s.tags.includes('service-provider'));

  coreEng.forEach((site, i) => {
    map[site.id] = [
      (i === 0 ? -1.45 : 1.45) + 0.85,
      2.35,
      CHAPTER_Z[4] + (i === 0 ? 0.5 : -0.5),
    ];
  });

  providers.forEach((site, i) => {
    const angle = (i / providers.length) * Math.PI * 2 - Math.PI * 0.5;
    const radius = 3.05;
    map[site.id] = [
      Math.cos(angle) * radius + 0.85,
      Math.sin(angle) * radius * 0.82,
      CHAPTER_Z[4] + Math.cos(angle * 2) * 0.7,
    ];
  });

  // Ch 04: 2 Supply chain / logistics nodes flanking lower curved arcs
  const logistics = byCat('supply-chain');
  logistics.forEach((site, i) => {
    map[site.id] = [
      (i === 0 ? -3.35 : 3.35) + 0.85,
      -1.75,
      CHAPTER_Z[4] + (i === 0 ? 1.15 : 0.75),
    ];
  });

  // Ch 05 (z = -65): 5 specialist orbits arranged as a serene balanced crown
  const orbitOrder = [
    { id: 'finance', cx: -4.2, cy: -0.2, cz: 1.0 },
    { id: 'sales-marketing', cx: -2.1, cy: 1.65, cz: -0.2 },
    { id: 'research', cx: 0.0, cy: 2.35, cz: -0.8 },
    { id: 'graduates', cx: 2.1, cy: 1.65, cz: -0.2 },
    { id: 'senior-recruiters', cx: 4.2, cy: -0.1, cz: 1.0 },
  ];

  orbitOrder.forEach((orbit) => {
    const list = byCat(orbit.id);
    list.forEach((site, i) => {
      const spread = (i - (list.length - 1) / 2) * 0.95;
      map[site.id] = [
        orbit.cx + spread * 0.48,
        orbit.cy + (i % 2 === 0 ? 0.35 : -0.35),
        CHAPTER_Z[5] + orbit.cz + spread * 0.35,
      ];
    });
  });

  return map;
}

export const SITE_POSITIONS = computeSitePositions();
