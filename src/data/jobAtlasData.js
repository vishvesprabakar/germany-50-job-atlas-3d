export const DOCUMENT_META = {
  title: '50 job websites for Germany',
  verifiedDate: '10 December 2026',
  fallbackNote:
    'For quality, HR and project management jobs, use the big job boards with your German job title.',
};

// Sanitize CSV cells against spreadsheet formula injection and quote properly.
function escapeCsvCell(value) {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function downloadPortalsCsv(
  sites = JOB_WEBSITES,
  filename = 'germany-50-job-websites.csv'
) {
  if (!sites.length) return false;
  try {
    const rows = [
      ['#', 'Category', 'Website', 'Domain', 'URL', 'What it is good for'],
      ...sites.map((s) => [
        s.id,
        CATEGORY_MAP[s.categoryId]?.title || s.categoryId,
        s.name,
        s.domain,
        s.url,
        s.description,
      ]),
    ];
    const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export const USAGE_RULES = [
  {
    number: '01',
    title: "Don't use all 50",
    detail: 'Pick 3 to 5: two or three general boards, and one or two for your field.',
  },
  {
    number: '02',
    title: 'Set a job alert on each',
    detail: 'Use your German job title together with Deutschland or your target city.',
  },
  {
    number: '03',
    title: 'Read every ad to the end',
    detail: 'Many ads written in English still ask for German near the bottom.',
  },
];

export const ROLE_LANGUAGE_EXAMPLES = [
  {
    en: 'Supply Chain Planner',
    de: 'Disponent / Einkäufer',
    where: 'logistik-jobs.de & general boards',
  },
  {
    en: 'Quality Manager',
    de: 'Qualitätsmanager',
    where: 'General boards (no dedicated site)',
  },
  {
    en: 'HR Specialist',
    de: 'Personalreferent',
    where: 'General boards (no dedicated site)',
  },
  {
    en: 'Project Manager',
    de: 'Projektmanager',
    where: 'General boards (no dedicated site)',
  },
];

export const ENGINEERING_PROVIDERS_NOTE =
  'FERCHAU, Brunel, Akkodis, Bertrandt, IAV and EDAG are engineering service providers. Carmakers, suppliers and machine builders hire them for development projects, so they hire engineers all year round.';

// Practical 1-click starter shortlists combining 2–3 core boards + 1–2 niche boards
export const STARTER_PRESETS = [
  {
    id: 'general',
    label: 'General start',
    summary: 'StepStone, Indeed, LinkedIn + Make it in Germany',
    siteIds: [1, 2, 3, 6],
  },
  {
    id: 'english-it',
    label: 'IT & English / visa',
    summary: 'StepStone, LinkedIn + Arbeitnow, GermanTechJobs',
    siteIds: [1, 3, 17, 23],
  },
  {
    id: 'engineering',
    label: 'Engineering',
    summary: 'StepStone, LinkedIn + jobvector, FERCHAU, Brunel',
    siteIds: [1, 3, 30, 32, 33],
  },
  {
    id: 'supply-chain',
    label: 'Supply chain',
    summary: 'StepStone, Yourfirm + supply-chain-jobs.de, logistik-jobs.de',
    siteIds: [1, 12, 38, 39],
  },
  {
    id: 'finance',
    label: 'Finance',
    summary: 'StepStone, LinkedIn + eFinancialCareers, Robert Half',
    siteIds: [1, 3, 40, 41],
  },
  {
    id: 'graduates',
    label: 'Graduates',
    summary: 'StepStone, Indeed + Absolventa, UNICUM',
    siteIds: [1, 2, 46, 47],
  },
];

export const CATEGORIES = [
  {
    id: 'big-boards',
    title: 'Big job boards, for every field',
    shortTitle: 'Big job boards',
    group: 'core',
    color: '#164230',
  },
  {
    id: 'search-engines',
    title: 'Job search engines: one search, many boards',
    shortTitle: 'Search engines',
    group: 'core',
    color: '#3A6B56',
  },
  {
    id: 'english-startups',
    title: 'English-speaking jobs, relocation and startups',
    shortTitle: 'English & startups',
    group: 'niche',
    color: '#9A6B26',
  },
  {
    id: 'it-software',
    title: 'IT and software',
    shortTitle: 'IT & software',
    group: 'niche',
    color: '#1F6D73',
  },
  {
    id: 'engineering',
    title: 'Engineering: mechanical, automotive and electrical',
    shortTitle: 'Engineering',
    group: 'niche',
    color: '#8C4A27',
  },
  {
    id: 'supply-chain',
    title: 'Supply chain, logistics and purchasing',
    shortTitle: 'Supply chain',
    group: 'niche',
    color: '#6C5E2D',
  },
  {
    id: 'finance',
    title: 'Finance and controlling',
    shortTitle: 'Finance',
    group: 'niche',
    color: '#2B4C6F',
  },
  {
    id: 'sales-marketing',
    title: 'Sales and marketing',
    shortTitle: 'Sales & marketing',
    group: 'niche',
    color: '#7A3E53',
  },
  {
    id: 'research',
    title: 'Research and science',
    shortTitle: 'Research & science',
    group: 'niche',
    color: '#3E5C6E',
  },
  {
    id: 'graduates',
    title: 'Graduates and freshers',
    shortTitle: 'Graduates',
    group: 'niche',
    color: '#4B6B3B',
  },
  {
    id: 'senior-recruiters',
    title: 'Senior roles and recruiters',
    shortTitle: 'Senior & recruiters',
    group: 'niche',
    color: '#4D465E',
  },
];

export const TAG_LABELS = {
  'start-here': 'Start here',
  'big-board': 'General board',
  aggregator: 'Search engine',
  government: 'Official portal',
  mittelstand: 'Mittelstand',
  europe: 'Europe-wide',
  english: 'English-friendly',
  visa: 'Visa / relocation',
  startup: 'Startups',
  salary: 'Salary data',
  reviews: 'Company reviews',
  it: 'IT & tech',
  'fast-apply': 'Fast apply',
  engineering: 'Engineering',
  'service-provider': 'Service provider',
  logistics: 'Logistics',
  finance: 'Finance',
  sales: 'Sales',
  marketing: 'Marketing',
  research: 'Research',
  graduate: 'Graduates',
  senior: 'Senior roles',
  recruiter: 'Recruiter',
};

export const FILTER_TAGS = [
  { id: 'english', label: 'English-friendly' },
  { id: 'visa', label: 'Visa / relocation' },
  { id: 'salary', label: 'Salary data' },
  { id: 'reviews', label: 'Company reviews' },
  { id: 'fast-apply', label: 'Fast apply' },
  { id: 'service-provider', label: 'Service providers' },
  { id: 'recruiter', label: 'Recruiters' },
  { id: 'government', label: 'Official portals' },
];

export const JOB_WEBSITES = [
  // ── Big job boards, for every field (12) ──
  {
    id: 1,
    name: 'StepStone',
    domain: 'stepstone.de',
    url: 'https://www.stepstone.de',
    description: "One of Germany's biggest job boards for professionals. Start here.",
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'start-here'],
  },
  {
    id: 2,
    name: 'Indeed',
    domain: 'de.indeed.com',
    url: 'https://de.indeed.com',
    description: 'A huge number of listings, collected from company websites and other boards.',
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'aggregator'],
  },
  {
    id: 3,
    name: 'LinkedIn Jobs',
    domain: 'linkedin.com/jobs',
    url: 'https://www.linkedin.com/jobs',
    description: 'Search with Germany as the location. Recruiters also find you here.',
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'recruiter'],
  },
  {
    id: 4,
    name: 'XING',
    domain: 'xing.com',
    url: 'https://www.xing.com',
    description:
      'The LinkedIn of the German-speaking world. Recruiters in Germany search profiles here, so keep yours up to date.',
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'recruiter'],
  },
  {
    id: 5,
    name: 'Jobsuche der Bundesagentur für Arbeit',
    domain: 'arbeitsagentur.de/jobsuche',
    url: 'https://www.arbeitsagentur.de/jobsuche/',
    description: "Germany's official job board, run by the Federal Employment Agency.",
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'government'],
  },
  {
    id: 6,
    name: 'Make it in Germany',
    domain: 'make-it-in-germany.com',
    url: 'https://www.make-it-in-germany.com/en/working-in-germany/job-listings',
    description:
      "The government's portal for skilled workers from abroad. The employers here chose to show their jobs to international applicants.",
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'government', 'english'],
  },
  {
    id: 7,
    name: 'EURES',
    domain: 'eures.europa.eu',
    url: 'https://eures.europa.eu',
    description: "The EU's job portal, with jobs in Germany and the rest of Europe.",
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'government', 'europe'],
  },
  {
    id: 8,
    name: 'Glassdoor',
    domain: 'glassdoor.de',
    url: 'https://www.glassdoor.de',
    description: 'Jobs with salaries and employee reviews. Check the salary before you apply.',
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'salary', 'reviews'],
  },
  {
    id: 9,
    name: 'kununu',
    domain: 'kununu.com',
    url: 'https://www.kununu.com/de',
    description:
      'The biggest employer review site in the German-speaking countries, with jobs. Check a company before your interview.',
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'reviews'],
  },
  {
    id: 10,
    name: 'Jobware',
    domain: 'jobware.de',
    url: 'https://www.jobware.de',
    description: 'Jobs for specialists and managers.',
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'senior'],
  },
  {
    id: 11,
    name: 'stellenanzeigen.de',
    domain: 'stellenanzeigen.de',
    url: 'https://www.stellenanzeigen.de',
    description: 'A long-standing German job board, with jobs in every field.',
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board'],
  },
  {
    id: 12,
    name: 'Yourfirm',
    domain: 'yourfirm.de',
    url: 'https://www.yourfirm.de',
    description:
      'Jobs at medium-sized German companies, the Mittelstand: strong employers you may never have heard of.',
    categoryId: 'big-boards',
    isCore: true,
    tags: ['big-board', 'mittelstand'],
  },

  // ── Job search engines (4) ──
  {
    id: 13,
    name: 'Jooble',
    domain: 'de.jooble.org',
    url: 'https://de.jooble.org',
    description: 'Collects jobs from many boards and company websites.',
    categoryId: 'search-engines',
    isCore: true,
    tags: ['aggregator'],
  },
  {
    id: 14,
    name: 'kimeta',
    domain: 'kimeta.de',
    url: 'https://www.kimeta.de',
    description: 'A German job search engine with jobs from many sources.',
    categoryId: 'search-engines',
    isCore: true,
    tags: ['aggregator'],
  },
  {
    id: 15,
    name: 'Careerjet',
    domain: 'careerjet.de',
    url: 'https://www.careerjet.de',
    description: 'Searches many job sites at once.',
    categoryId: 'search-engines',
    isCore: true,
    tags: ['aggregator'],
  },
  {
    id: 16,
    name: 'Adzuna',
    domain: 'adzuna.de',
    url: 'https://www.adzuna.de',
    description: 'A job search engine that also shows salary data.',
    categoryId: 'search-engines',
    isCore: true,
    tags: ['aggregator', 'salary'],
  },

  // ── English-speaking jobs, relocation and startups (5) ──
  {
    id: 17,
    name: 'Arbeitnow',
    domain: 'arbeitnow.com',
    url: 'https://www.arbeitnow.com',
    description: 'Filters for English-speaking jobs and for visa sponsorship.',
    categoryId: 'english-startups',
    isCore: false,
    tags: ['english', 'visa'],
  },
  {
    id: 18,
    name: 'English Jobs',
    domain: 'englishjobs.de',
    url: 'https://www.englishjobs.de',
    description: 'Jobs in Germany where no German is required.',
    categoryId: 'english-startups',
    isCore: false,
    tags: ['english'],
  },
  {
    id: 19,
    name: 'Relocate.me',
    domain: 'relocate.me',
    url: 'https://relocate.me/international-jobs',
    description: 'Tech jobs abroad with relocation support.',
    categoryId: 'english-startups',
    isCore: false,
    tags: ['english', 'visa', 'it'],
  },
  {
    id: 20,
    name: 'Berlin Startup Jobs',
    domain: 'berlinstartupjobs.com',
    url: 'https://berlinstartupjobs.com',
    description: 'Startup jobs in Berlin, mostly in English. Check the end of each ad for German.',
    categoryId: 'english-startups',
    isCore: false,
    tags: ['english', 'startup'],
  },
  {
    id: 21,
    name: 'Munich Startup',
    domain: 'munich-startup.de',
    url: 'https://www.munich-startup.de/en/jobs',
    description: 'Startup jobs in Munich.',
    categoryId: 'english-startups',
    isCore: false,
    tags: ['startup'],
  },

  // ── IT and software (8) ──
  {
    id: 22,
    name: 'WeAreDevelopers',
    domain: 'wearedevelopers.com',
    url: 'https://www.wearedevelopers.com/jobs',
    description: 'A big tech job board for Germany and Europe.',
    categoryId: 'it-software',
    isCore: false,
    tags: ['it', 'europe'],
  },
  {
    id: 23,
    name: 'GermanTechJobs',
    domain: 'germantechjobs.de',
    url: 'https://germantechjobs.de',
    description: 'IT jobs in Germany, each with a salary range.',
    categoryId: 'it-software',
    isCore: false,
    tags: ['it', 'salary'],
  },
  {
    id: 24,
    name: 'get in IT',
    domain: 'get-in-it.de',
    url: 'https://www.get-in-it.de',
    description: 'IT jobs, including many for beginners and graduates.',
    categoryId: 'it-software',
    isCore: false,
    tags: ['it', 'graduate'],
  },
  {
    id: 25,
    name: 'heise Jobs',
    domain: 'jobs.heise.de',
    url: 'https://jobs.heise.de',
    description: "The IT job board of heise, Germany's big IT publisher.",
    categoryId: 'it-software',
    isCore: false,
    tags: ['it'],
  },
  {
    id: 26,
    name: 't3n Jobs',
    domain: 'jobs.t3n.de',
    url: 'https://jobs.t3n.de',
    description: 'Jobs in tech, digital and online marketing.',
    categoryId: 'it-software',
    isCore: false,
    tags: ['it', 'marketing'],
  },
  {
    id: 27,
    name: 'Instaffo',
    domain: 'instaffo.com',
    url: 'https://www.instaffo.com',
    description: 'IT and digital jobs. You apply by chat in a few minutes.',
    categoryId: 'it-software',
    isCore: false,
    tags: ['it', 'fast-apply'],
  },
  {
    id: 28,
    name: 'Workwise',
    domain: 'workwise.io',
    url: 'https://www.workwise.io',
    description: 'Jobs you can apply for without a cover letter.',
    categoryId: 'it-software',
    isCore: false,
    tags: ['it', 'fast-apply'],
  },
  {
    id: 29,
    name: 'EuroTechJobs',
    domain: 'eurotechjobs.com',
    url: 'https://www.eurotechjobs.com',
    description: 'Tech jobs across Europe, including Germany.',
    categoryId: 'it-software',
    isCore: false,
    tags: ['it', 'europe'],
  },

  // ── Engineering: mechanical, automotive and electrical (8) ──
  {
    id: 30,
    name: 'jobvector',
    domain: 'jobvector.de',
    url: 'https://www.jobvector.de',
    description: 'Jobs in engineering, IT, science and medicine.',
    categoryId: 'engineering',
    isCore: false,
    tags: ['engineering', 'it'],
  },
  {
    id: 31,
    name: 'EuroEngineerJobs',
    domain: 'euroengineerjobs.com',
    url: 'https://www.euroengineerjobs.com',
    description: 'Engineering jobs across Europe.',
    categoryId: 'engineering',
    isCore: false,
    tags: ['engineering', 'europe'],
  },
  {
    id: 32,
    name: 'FERCHAU',
    domain: 'ferchau.com',
    url: 'https://www.ferchau.com/de/de',
    description: 'Engineering and IT service provider with offices all over Germany.',
    categoryId: 'engineering',
    isCore: false,
    tags: ['engineering', 'service-provider'],
  },
  {
    id: 33,
    name: 'Brunel',
    domain: 'brunel.net',
    url: 'https://www.brunel.net/de-de',
    description: 'Engineering and IT specialists for projects at big companies.',
    categoryId: 'engineering',
    isCore: false,
    tags: ['engineering', 'service-provider'],
  },
  {
    id: 34,
    name: 'Akkodis',
    domain: 'akkodis.com',
    url: 'https://www.akkodis.com',
    description: 'Engineering and IT consulting, formerly AKKA and Modis.',
    categoryId: 'engineering',
    isCore: false,
    tags: ['engineering', 'service-provider'],
  },
  {
    id: 35,
    name: 'Bertrandt',
    domain: 'bertrandt.com',
    url: 'https://www.bertrandt.com',
    description: 'Engineering services, mainly for the car and aircraft industries.',
    categoryId: 'engineering',
    isCore: false,
    tags: ['engineering', 'service-provider'],
  },
  {
    id: 36,
    name: 'IAV',
    domain: 'iav.com',
    url: 'https://www.iav.com',
    description: 'Engineering for the car industry.',
    categoryId: 'engineering',
    isCore: false,
    tags: ['engineering', 'service-provider'],
  },
  {
    id: 37,
    name: 'EDAG',
    domain: 'edag.com',
    url: 'https://www.edag.com',
    description: 'Engineering for vehicles and production plants.',
    categoryId: 'engineering',
    isCore: false,
    tags: ['engineering', 'service-provider'],
  },

  // ── Supply chain, logistics and purchasing (2) ──
  {
    id: 38,
    name: 'supply-chain-jobs.de',
    domain: 'supply-chain-jobs.de',
    url: 'https://supply-chain-jobs.de',
    description: 'Jobs in supply chain management.',
    categoryId: 'supply-chain',
    isCore: false,
    tags: ['logistics'],
  },
  {
    id: 39,
    name: 'logistik-jobs.de',
    domain: 'logistik-jobs.de',
    url: 'https://www.logistik-jobs.de',
    description:
      'Logistics jobs. Search for office roles such as Disponent, Einkäufer or Supply Chain Planner.',
    categoryId: 'supply-chain',
    isCore: false,
    tags: ['logistics'],
  },

  // ── Finance and controlling (2) ──
  {
    id: 40,
    name: 'eFinancialCareers',
    domain: 'efinancialcareers.de',
    url: 'https://www.efinancialcareers.de',
    description: 'Jobs in finance, banking and fintech.',
    categoryId: 'finance',
    isCore: false,
    tags: ['finance'],
  },
  {
    id: 41,
    name: 'Robert Half',
    domain: 'roberthalf.com',
    url: 'https://www.roberthalf.com/de/de',
    description: 'Recruiter for finance, accounting and IT jobs.',
    categoryId: 'finance',
    isCore: false,
    tags: ['finance', 'recruiter', 'it'],
  },

  // ── Sales and marketing (2) ──
  {
    id: 42,
    name: 'salesjob.de',
    domain: 'salesjob.de',
    url: 'https://www.salesjob.de',
    description: 'Jobs in sales.',
    categoryId: 'sales-marketing',
    isCore: false,
    tags: ['sales'],
  },
  {
    id: 43,
    name: 'HORIZONT Jobs',
    domain: 'horizont.jobs',
    url: 'https://horizont.jobs',
    description: 'Jobs in marketing, media and advertising.',
    categoryId: 'sales-marketing',
    isCore: false,
    tags: ['marketing'],
  },

  // ── Research and science (2) ──
  {
    id: 44,
    name: 'academics',
    domain: 'academics.de',
    url: 'https://www.academics.de',
    description: 'Jobs in science, research and universities.',
    categoryId: 'research',
    isCore: false,
    tags: ['research'],
  },
  {
    id: 45,
    name: 'EURAXESS',
    domain: 'euraxess.ec.europa.eu',
    url: 'https://euraxess.ec.europa.eu',
    description: 'Research jobs and funding across Europe.',
    categoryId: 'research',
    isCore: false,
    tags: ['research', 'europe'],
  },

  // ── Graduates and freshers (2) ──
  {
    id: 46,
    name: 'Absolventa',
    domain: 'absolventa.de',
    url: 'https://www.absolventa.de',
    description: 'First jobs, graduate jobs and trainee programs.',
    categoryId: 'graduates',
    isCore: false,
    tags: ['graduate'],
  },
  {
    id: 47,
    name: 'UNICUM Karrierezentrum',
    domain: 'karriere.unicum.de',
    url: 'https://karriere.unicum.de',
    description: 'Jobs for graduates and young professionals.',
    categoryId: 'graduates',
    isCore: false,
    tags: ['graduate'],
  },

  // ── Senior roles and recruiters (3) ──
  {
    id: 48,
    name: 'Experteer',
    domain: 'experteer.de',
    url: 'https://www.experteer.de',
    description: 'Senior and management jobs, and headhunters.',
    categoryId: 'senior-recruiters',
    isCore: false,
    tags: ['senior', 'recruiter'],
  },
  {
    id: 49,
    name: 'Hays',
    domain: 'hays.de',
    url: 'https://www.hays.de',
    description: 'Recruiter for specialists in IT, engineering, finance and more.',
    categoryId: 'senior-recruiters',
    isCore: false,
    tags: ['senior', 'recruiter', 'it', 'engineering', 'finance'],
  },
  {
    id: 50,
    name: 'Michael Page',
    domain: 'michaelpage.de',
    url: 'https://www.michaelpage.de',
    description: 'Recruiter for specialists and managers.',
    categoryId: 'senior-recruiters',
    isCore: false,
    tags: ['senior', 'recruiter'],
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
export const WEBSITE_MAP = Object.fromEntries(JOB_WEBSITES.map((s) => [s.id, s]));
export const VALID_SITE_IDS = new Set(JOB_WEBSITES.map((s) => s.id));
