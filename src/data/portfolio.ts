export interface ProjectItem {
  id: string;
  code: string;
  year: string;
  category: 'AI & ML' | 'Full Stack' | 'QA / Automation' | 'IoT / Hardware';
  title: string;
  subtitle: string;
  badge: string;
  kanji: string;
  kanjiReading: string;
  description: string;
  highlights: string[];
  tech: string[];
  sourceUrl?: string;
  liveUrl?: string;
  pdfUrl?: string;
  doi?: string;
  posterVariant: 'codemind' | 'inventory' | 'qa' | 'iot';
  accent: string;
}

export interface ExperienceItem {
  id: string;
  trackCode: string;
  role: string;
  company: string;
  dates: string;
  location: string;
  recent?: boolean;
  bullets: string[];
  tags: string[];
}

export interface SkillItem {
  id: string;
  code: string;
  name: string;
  category:
    | 'Testing & QA'
    | 'Languages & Databases'
    | 'Frameworks & Web'
    | 'AI & ML / RAG'
    | 'DevOps & Tools';
  core: boolean;
  year: string;
  pattern: 'wave' | 'grid' | 'circuit' | 'spool' | 'matrix';
}

export interface RepoItem {
  name: string;
  stars: number;
  url: string;
  tag: string;
}

export interface CodeChannel {
  id: string;
  channel: string;
  label: string;
  lang: string;
  code: string;
  output: string;
  isCli?: boolean;
  isBars?: boolean;
}

export interface ArchiveEntry {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  description: string;
  variant:
    | 'codemind'
    | 'inventory'
    | 'qa'
    | 'iot'
    | 'cpu'
    | 'fiber'
    | 'gpu'
    | 'terminal'
    | 'solder'
    | 'robot'
    | 'satellite'
    | 'desk'
    | 'code'
    | 'keyboard'
    | 'circuit'
    | 'spectrum';
  accent: string;
  url?: string;
  urlLabel?: string;
}

export const PROFILE = {
  name: 'Yuvraj Bisht',
  firstName: 'YUVRAJ',
  lastName: 'BISHT',
  wordmarkSub: 'CSE • QA • AI',
  eyebrow: 'Full-Stack • QA Automation • Applied AI',
  heroTitle: 'Engineering reliable code & applied AI!',
  heroTagline:
    "Hi, I'm Yuvraj Bisht (B.Tech CSE). I design resilient QA automation test suites (Playwright, Cypress), ship robust backends (Golang, FastAPI), and architect intelligent RAG AI pipelines.",
  location: 'Vadodara, Gujarat, India',
  availability: 'Open for roles',
  degree: 'B.Tech CSE (8.26 CGPA)',
  email: 'yuvrajbisht41@gmail.com',
  phone: '+91-8799110247',
  phoneHref: 'tel:+918799110247',
  githubUrl: 'https://github.com/yuvraj249',
  githubHandle: '@yuvraj249',
  linkedinUrl: 'https://www.linkedin.com/in/yuvraj-bisht-a75157275/',
  leetcodeUrl: 'https://leetcode.com/u/yuvrajbisht41/',
  leetcodeHandle: '@yuvrajbisht41',
  resumeUrl: 'https://yuvraj-portfolio-alpha.vercel.app/resume.pdf',
  paperUrl: 'https://yuvraj-portfolio-alpha.vercel.app/IoT_Home_Automation_Paper.pdf',
  aboutParagraphs: [
    'I am a Software Developer and QA Automation Engineer with hands-on experience in building robust automated test suites, developing scalable backend APIs, and implementing applied AI tools. My philosophy centers on zero-flakiness test coverage and high-efficiency code execution.',
    'Whether automating complex enterprise workflows using Playwright and Cypress at EXXAT Group and Infilon Technologies, authoring Golang microservices with JWT role-based access control, or developing RAG-driven AI codebase assistants like CodeMind, I focus on shipping code that scales cleanly.',
  ],
  pillars: [
    {
      title: 'Test Engineering & QA',
      desc: 'Standardizing data-cy selectors, async request interceptors, and web accessibility audits.',
    },
    {
      title: 'Full-Stack Development',
      desc: 'Building Go/FastAPI backends with JWT authentication and responsive React interfaces.',
    },
    {
      title: 'Applied AI & Vector RAG',
      desc: 'Ingesting code repositories with ChromaDB vector stores, OpenAI embeddings, and LangChain QA chains.',
    },
  ],
  stats: {
    githubCommits: 408,
    publicRepos: 15,
    latestCommitRepo: 'yuvraj249/portfolio2',
    latestCommitMsg:
      'fix: update GitHub contribution count to 408 & set 60s dynamic revalidation',
    leetcodeTotal: 176,
    leetcodeEasy: 94,
    leetcodeMedium: 76,
    leetcodeHard: 6,
    leetcodeRank: '#1,031,667',
    recentSubmission: 'Maximum 69 Number — Accepted',
    e2eCoverage: '100%',
  },
  featuredRepos: [
    { name: 'releaseguard', stars: 0, url: 'https://github.com/yuvraj249/releaseguard', tag: 'QA / Release' },
    { name: 'portfolio2', stars: 0, url: 'https://github.com/yuvraj249/portfolio2', tag: 'Next.js' },
    { name: 'Saas_web_app', stars: 0, url: 'https://github.com/yuvraj249/Saas_web_app', tag: 'Full Stack' },
    { name: 'portfolio', stars: 0, url: 'https://github.com/yuvraj249/portfolio', tag: 'Frontend' },
  ] as RepoItem[],
};

export const CODE_CHANNELS: CodeChannel[] = [
  {
    id: 'codemind',
    channel: 'CH 01',
    label: 'CodeMind RAG',
    lang: 'python',
    code: `class CodeMindRAG:
    """FastAPI RAG Pipeline for Repository Codebases"""
    def __init__(self, repo_url: str):
        self.embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
        self.vector_store = ChromaDBStore(repo_url, self.embeddings)

    async def answer_code_query(self, query: str) -> QueryResult:
        context_chunks = await self.vector_store.similarity_search(query, k=5)
        chain = load_qa_chain(llm=ChatOpenAI(model="gpt-4o-mini"))
        return await chain.arun(input_documents=context_chunks, question=query)`,
    output: '✓ RAG pipeline ingested 142 chunks. Similarity score: 0.942.',
  },
  {
    id: 'playwright',
    channel: 'CH 02',
    label: 'Playwright E2E',
    lang: 'typescript',
    code: `test.describe("Web App A11y & E2E Suite", () => {
  test("verify keyboard navigation & a11y compliance", async ({ page }) => {
    await page.goto("/dashboard/erp");
    const accessibilityScan = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScan.violations).toEqual([]);

    await page.getByTestId("data-cy-inventory-table").click();
    await expect(page.locator("table.inventory-list")).toBeVisible();
  });
});`,
    output: '✓ 12 E2E test cases passed in 1.42s (0 a11y violations found).',
  },
  {
    id: 'golang',
    channel: 'CH 03',
    label: 'Inventory API',
    lang: 'go',
    code: `package main

func HandleInventoryCRUD(c *gin.Context) {
    userClaims := c.MustGet("user").(*JWTClaims)
    if !userClaims.HasRole(RBAC_ADMIN) {
        c.JSON(403, gin.H{"error": "Unauthorized permission level"})
        return
    }

    product := ProductService.CreateProduct(c.Request.Context())
    c.JSON(201, gin.H{"status": "success", "product": product})
}`,
    output: '✓ HTTP 201 Created — JWT Auth verified in 8ms.',
  },
  {
    id: 'cli',
    channel: 'CH 04',
    label: 'OS Terminal',
    lang: 'shell',
    code: `Yuvraj Bisht OS Terminal v2.4`,
    output: "Type 'help' to list available commands.",
    isCli: true,
  },
  {
    id: 'bars',
    channel: 'CH 05',
    label: 'Test Signal',
    lang: 'crt',
    code: '',
    output: 'DISPLAY CALIBRATION • TEST SIGNAL • CH 05',
    isBars: true,
  },
];

export const CLI_RESPONSES: Record<string, string> = {
  help: 'Available commands: whoami, skills, projects, stats, contact, clear',
  whoami:
    'Yuvraj Bisht — B.Tech CSE Developer (QA/Automation, Golang, FastAPI, React, AI/RAG) • Vadodara, India',
  skills:
    'Playwright, Cypress, Golang, Python, FastAPI, ReactJS, LangChain, OpenAI, SQL, ChromaDB (31 total skills)',
  projects:
    '1. CodeMind (AI Codebase Assistant: https://frontend-vert-chi-72.vercel.app) | 2. Product Catalogue API (Go/Gin) | 3. Enterprise E2E Suite | 4. IoT Home Automation (IRJMETS Mar 2025)',
  stats:
    'GitHub: 408 contributions (15 repos) | LeetCode: 176 solved (94E / 76M / 6H, Rank #1,031,667)',
  contact:
    'Email: yuvrajbisht41@gmail.com | Phone: +91-8799110247 | GitHub: github.com/yuvraj249',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'codemind',
    code: 'PRJ-01',
    year: '2026',
    category: 'AI & ML',
    title: 'CodeMind — AI Codebase Assistant',
    subtitle: 'RAG Vector Store & Architecture Visualizer',
    badge: 'Sub-second RAG response time',
    kanji: '知性',
    kanjiReading: 'INTELLIGENCE',
    description:
      'RAG-based AI tool that ingests uploaded GitHub/ZIP codebases, answers context-aware questions with OpenAI embeddings & ChromaDB, and renders interactive Mermaid architecture diagrams.',
    highlights: [
      'Engineered vector retrieval pipeline with chunking algorithms and ChromaDB vector store.',
      'Architected FastAPI backend microservices (Ingestion, RAG, and Summary) with a React 18 frontend.',
      'Automated repository scanning and generated dynamic Mermaid.js architecture diagrams.',
    ],
    tech: ['Python', 'FastAPI', 'OpenAI API', 'LangChain', 'ChromaDB', 'React 18', 'Mermaid.js'],
    sourceUrl: 'https://github.com/yuvraj249/CodeMind-AI',
    liveUrl: 'https://frontend-vert-chi-72.vercel.app',
    posterVariant: 'codemind',
    accent: '#fdc64f',
  },
  {
    id: 'inventory-api',
    code: 'PRJ-02',
    year: '2025',
    category: 'Full Stack',
    title: 'Product Catalogue & Inventory API',
    subtitle: 'High-Performance Golang Microservice',
    badge: '8ms API response latency',
    kanji: '構造',
    kanjiReading: 'ARCHITECTURE',
    description:
      'Full-stack inventory management system powered by a Golang Gin backend with JWT authentication, role-based access control (RBAC), and relational MySQL database.',
    highlights: [
      'Implemented secure JWT authentication and granular role-based access control (RBAC).',
      'Designed complete RESTful CRUD APIs for products, suppliers, categories, and stock tracking.',
      'Coupled Golang Gin backend API with a responsive JavaScript frontend interface.',
    ],
    tech: ['Golang', 'Gin', 'MySQL', 'JWT Auth', 'RBAC', 'JavaScript'],
    sourceUrl: 'https://github.com/yuvraj249/Product-Catalogue-API',
    posterVariant: 'inventory',
    accent: '#ff9f21',
  },
  {
    id: 'e2e-suite',
    code: 'PRJ-03',
    year: '2026',
    category: 'QA / Automation',
    title: 'Enterprise E2E Automation Suite',
    subtitle: 'Playwright & Cypress QA Architecture',
    badge: 'Zero-flakiness test runs',
    kanji: '品質',
    kanjiReading: 'RELIABILITY',
    description:
      'Comprehensive automated testing framework targeting complex ERP modules with Playwright and Cypress, featuring accessibility (a11y) audits and standardized DOM selectors.',
    highlights: [
      'Standardized data-cy selectors across dynamic DOM components for 100% reliable test runs.',
      'Integrated automated Axe-core accessibility (a11y) scans into CI pipeline.',
      'Debugged async network requests and prevented regression bugs across core workflows.',
    ],
    tech: ['Playwright', 'Cypress', 'TypeScript', 'Accessibility (a11y)', 'Axe-core', 'Postman'],
    posterVariant: 'qa',
    accent: '#f2510b',
  },
  {
    id: 'iot-home',
    code: 'PRJ-04',
    year: '2025',
    category: 'IoT / Hardware',
    title: 'IoT Home Automation System',
    subtitle: 'Firmware & Research Paper — IRJMETS Published',
    badge: 'Published IRJMETS Mar 2025',
    kanji: '接続',
    kanjiReading: 'CONNECTION',
    description:
      'IoT automation system utilizing ESP8266 & ESP32 microcontrollers over MQTT and HTTP protocols with real-time web & mobile control interfaces.',
    highlights: [
      'Developed backend microservices and micro-controller firmware using C/C++ and Python.',
      'Published peer-reviewed research paper in International Research Journal of Modernization in Engineering Technology and Science (IRJMETS, Vol 7, Mar 2025).',
      'DOI: 10.56726/IRJMETS68876 — Impact Factor: 8.187.',
    ],
    tech: ['IoT', 'ESP8266', 'ESP32', 'MQTT', 'Python', 'C/C++', 'Research Paper'],
    pdfUrl: 'https://yuvraj-portfolio-alpha.vercel.app/IoT_Home_Automation_Paper.pdf',
    doi: '10.56726/IRJMETS68876',
    posterVariant: 'iot',
    accent: '#a3231f',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exxat',
    trackCode: 'SIDE A · 01',
    role: 'Engineering Intern',
    company: 'EXXAT Group',
    dates: 'May 2026 – Aug 2026',
    location: 'Vadodara, India',
    recent: true,
    bullets: [
      'Wrote and executed automated test cases using Playwright for end-to-end QA testing of enterprise web applications.',
      'Identified, isolated, and reported critical functional and accessibility (a11y) issues across application components.',
      'Contributed directly to UI development work focused on adding WCAG accessibility features to frontend components.',
    ],
    tags: ['Playwright', 'Accessibility (a11y)', 'UI Development', 'E2E Automation', 'Bug Tracking'],
  },
  {
    id: 'infilon',
    trackCode: 'SIDE A · 02',
    role: 'Software Engineer Trainee',
    company: 'Infilon Technologies',
    dates: 'Sep 2025 – Mar 2026',
    location: 'Vadodara, India',
    bullets: [
      'Developed and maintained end-to-end test automation with Cypress for ERP modules, implementing API-based coverage across core workflows.',
      'Debugged test cases involving async requests and dynamic DOM rendering; standardized data-cy selectors across the codebase for 100% test reliability.',
      'Performed regression testing, API CRUD validation, and workflow testing while contributing React frontend enhancements.',
      'Built a full-stack Product Catalogue application featuring a Golang backend API and JavaScript frontend.',
    ],
    tags: ['Cypress', 'Golang (Gin)', 'ReactJS', 'API Testing', 'data-cy Selectors', 'Regression Testing'],
  },
  {
    id: 'tactree',
    trackCode: 'SIDE A · 03',
    role: 'Data Analyst',
    company: 'Tactree LLP (KPO / Analytics)',
    dates: 'Nov 2024 – Mar 2025',
    location: 'Vadodara, India',
    bullets: [
      'Analyzed complex datasets and built interactive Power BI and Excel dashboards to track executive KPIs.',
      'Cleaned and transformed large datasets using SQL queries and Python scripts; automated routine data pipelines to improve reporting speed.',
    ],
    tags: ['SQL', 'Python', 'Power BI', 'Data Cleaning', 'Excel Analytics', 'ETL Pipelines'],
  },
];

export const SKILLS: SkillItem[] = [
  // Testing & QA (7)
  { id: 'sk-01', code: 'SL-01', name: 'Playwright', category: 'Testing & QA', core: true, year: '2026', pattern: 'wave' },
  { id: 'sk-02', code: 'SL-02', name: 'Cypress', category: 'Testing & QA', core: true, year: '2025', pattern: 'wave' },
  { id: 'sk-03', code: 'SL-03', name: 'Accessibility (a11y)', category: 'Testing & QA', core: true, year: '2026', pattern: 'grid' },
  { id: 'sk-04', code: 'SL-04', name: 'E2E Test Architecture', category: 'Testing & QA', core: false, year: '2026', pattern: 'grid' },
  { id: 'sk-05', code: 'SL-05', name: 'API Testing (Postman)', category: 'Testing & QA', core: false, year: '2025', pattern: 'circuit' },
  { id: 'sk-06', code: 'SL-06', name: 'Test Case Design', category: 'Testing & QA', core: false, year: '2025', pattern: 'spool' },
  { id: 'sk-07', code: 'SL-07', name: 'data-cy Standardization', category: 'Testing & QA', core: false, year: '2025', pattern: 'matrix' },

  // Languages & Databases (6)
  { id: 'sk-08', code: 'SL-08', name: 'Golang', category: 'Languages & Databases', core: true, year: '2025', pattern: 'circuit' },
  { id: 'sk-09', code: 'SL-09', name: 'Python', category: 'Languages & Databases', core: true, year: '2024', pattern: 'spool' },
  { id: 'sk-10', code: 'SL-10', name: 'SQL / MySQL', category: 'Languages & Databases', core: true, year: '2024', pattern: 'grid' },
  { id: 'sk-11', code: 'SL-11', name: 'TypeScript', category: 'Languages & Databases', core: false, year: '2025', pattern: 'matrix' },
  { id: 'sk-12', code: 'SL-12', name: 'C++', category: 'Languages & Databases', core: false, year: '2024', pattern: 'circuit' },
  { id: 'sk-13', code: 'SL-13', name: 'JavaScript (ES6+)', category: 'Languages & Databases', core: false, year: '2024', pattern: 'wave' },

  // Frameworks & Web (6)
  { id: 'sk-14', code: 'SL-14', name: 'FastAPI', category: 'Frameworks & Web', core: true, year: '2026', pattern: 'circuit' },
  { id: 'sk-15', code: 'SL-15', name: 'Gin (Go)', category: 'Frameworks & Web', core: true, year: '2025', pattern: 'grid' },
  { id: 'sk-16', code: 'SL-16', name: 'ReactJS', category: 'Frameworks & Web', core: true, year: '2025', pattern: 'spool' },
  { id: 'sk-17', code: 'SL-17', name: 'Next.js 14+', category: 'Frameworks & Web', core: false, year: '2026', pattern: 'matrix' },
  { id: 'sk-18', code: 'SL-18', name: 'Tailwind CSS', category: 'Frameworks & Web', core: false, year: '2025', pattern: 'wave' },
  { id: 'sk-19', code: 'SL-19', name: 'jQuery', category: 'Frameworks & Web', core: false, year: '2024', pattern: 'grid' },

  // AI & ML / RAG (6)
  { id: 'sk-20', code: 'SL-20', name: 'RAG Pipelines', category: 'AI & ML / RAG', core: true, year: '2026', pattern: 'matrix' },
  { id: 'sk-21', code: 'SL-21', name: 'LangChain', category: 'AI & ML / RAG', core: true, year: '2026', pattern: 'circuit' },
  { id: 'sk-22', code: 'SL-22', name: 'OpenAI API', category: 'AI & ML / RAG', core: true, year: '2026', pattern: 'wave' },
  { id: 'sk-23', code: 'SL-23', name: 'ChromaDB', category: 'AI & ML / RAG', core: true, year: '2026', pattern: 'spool' },
  { id: 'sk-24', code: 'SL-24', name: 'Vector Search', category: 'AI & ML / RAG', core: false, year: '2026', pattern: 'matrix' },
  { id: 'sk-25', code: 'SL-25', name: 'Prompt Engineering', category: 'AI & ML / RAG', core: false, year: '2025', pattern: 'wave' },

  // DevOps & Tools (6)
  { id: 'sk-26', code: 'SL-26', name: 'Git / GitHub', category: 'DevOps & Tools', core: true, year: '2024', pattern: 'spool' },
  { id: 'sk-27', code: 'SL-27', name: 'Power BI', category: 'DevOps & Tools', core: true, year: '2024', pattern: 'grid' },
  { id: 'sk-28', code: 'SL-28', name: 'Docker', category: 'DevOps & Tools', core: false, year: '2025', pattern: 'circuit' },
  { id: 'sk-29', code: 'SL-29', name: 'Linux CLI', category: 'DevOps & Tools', core: false, year: '2024', pattern: 'matrix' },
  { id: 'sk-30', code: 'SL-30', name: 'Postman', category: 'DevOps & Tools', core: false, year: '2025', pattern: 'wave' },
  { id: 'sk-31', code: 'SL-31', name: 'Excel Analytics', category: 'DevOps & Tools', core: false, year: '2024', pattern: 'grid' },
];

export const SKILL_CATEGORIES = [
  'All Skills',
  'Testing & QA',
  'Languages & Databases',
  'Frameworks & Web',
  'AI & ML / RAG',
  'DevOps & Tools',
] as const;

export const ARCHIVE_ENTRIES: ArchiveEntry[] = [
  ...PROJECTS.map((p) => ({
    id: `arch-${p.id}`,
    title: p.title,
    subtitle: p.subtitle,
    year: p.year,
    category: p.category,
    description: p.description,
    variant: p.posterVariant,
    accent: p.accent,
    url: p.liveUrl || p.sourceUrl || p.pdfUrl,
    urlLabel: p.liveUrl ? 'Open Live Demo' : p.pdfUrl ? 'Download Paper (PDF)' : 'View Source Code',
  })),
  ...EXPERIENCES.map((e, i) => ({
    id: `arch-${e.id}`,
    title: `${e.role} @ ${e.company}`,
    subtitle: e.dates,
    year: e.dates.slice(-4),
    category: 'Experience',
    description: e.bullets.join(' '),
    variant: (['code', 'terminal', 'desk'][i % 3]) as ArchiveEntry['variant'],
    accent: ['#fdc64f', '#ff9f21', '#f2510b'][i % 3],
  })),
  ...PROFILE.featuredRepos.map((r, i) => ({
    id: `arch-repo-${r.name}`,
    title: `yuvraj249/${r.name}`,
    subtitle: `GitHub Repository · ${r.tag}`,
    year: '2026',
    category: 'Open Source',
    description: `Public repository by Yuvraj Bisht under @yuvraj249 (${r.tag}).`,
    variant: (['cpu', 'gpu', 'keyboard', 'fiber'][i % 4]) as ArchiveEntry['variant'],
    accent: ['#ff865d', '#fdc64f', '#f6b49e', '#a3231f'][i % 4],
    url: r.url,
    urlLabel: 'Open on GitHub',
  })),
  {
    id: 'arch-paper',
    title: 'IRJMETS Research Paper',
    subtitle: 'Vol 7, Mar 2025 · Impact Factor 8.187',
    year: '2025',
    category: 'Publication',
    description:
      'Peer-reviewed research paper on IoT Home Automation using ESP8266 & ESP32 microcontrollers over MQTT/HTTP. DOI: 10.56726/IRJMETS68876.',
    variant: 'iot',
    accent: '#a3231f',
    url: PROFILE.paperUrl,
    urlLabel: 'Download Paper (PDF)',
  },
  {
    id: 'arch-leetcode',
    title: 'LeetCode 176 Solves',
    subtitle: '94 Easy · 76 Medium · 6 Hard',
    year: '2026',
    category: 'Live Metric',
    description:
      'Global Ranking #1,031,667 on LeetCode (@yuvrajbisht41). Recent accepted submission: Maximum 69 Number.',
    variant: 'spectrum',
    accent: '#fdc64f',
    url: PROFILE.leetcodeUrl,
    urlLabel: 'Open LeetCode Profile',
  },
  {
    id: 'arch-github',
    title: '408 GitHub Contributions',
    subtitle: '15 Public Repositories · @yuvraj249',
    year: '2026',
    category: 'Live Metric',
    description:
      'Past 12 months commit activity. Latest commit on yuvraj249/portfolio2: "fix: update GitHub contribution count to 408 & set 60s dynamic revalidation".',
    variant: 'keyboard',
    accent: '#ff9f21',
    url: PROFILE.githubUrl,
    urlLabel: 'Open GitHub Profile',
  },
  ...SKILLS.filter((s) => s.core).map((s, idx) => ({
    id: `arch-${s.id}`,
    title: s.name,
    subtitle: `${s.category} · Core Capability`,
    year: s.year,
    category: 'Core Skill',
    description: `Core capability mastered in ${s.year} as part of Yuvraj Bisht's ${s.category} toolkit.`,
    variant: (['cpu', 'code', 'fiber', 'gpu', 'terminal', 'solder', 'robot', 'satellite', 'desk', 'keyboard', 'circuit', 'spectrum'][idx % 12]) as ArchiveEntry['variant'],
    accent: ['#fdc64f', '#ff9f21', '#ff865d', '#f2510b', '#f6b49e', '#a3231f'][idx % 6],
  })),
];
