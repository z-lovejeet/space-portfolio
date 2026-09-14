/**
 * SINGLE SOURCE OF TRUTH for all portfolio content.
 * Edit text here — components read from these exports. Mirrors IMPLEMENTATION_PLAN.md §6.
 */

export const site = {
  name: 'Lovejeet Singh',
  shortRole: 'Agentic AI & Systems Engineer',
  headline:
    'Agentic AI & Systems Engineer — Architecting Autonomous Intelligence & High-Performance Infrastructure',
  metaDescription:
    'Lovejeet Singh — AI Engineer, Java Developer and Full Stack Developer building AI agents, agentic systems and intelligent, scalable applications.',
  bootLine: 'SYSTEM_BOOT // INTELLIGENCE_ATELIER_ONLINE',
  resumeUrl: '#',
};

export const social = {
  github: 'https://github.com/z-lovejeet',
  linkedin: 'https://www.linkedin.com/in/z-lovejeet/',
  instagram: 'https://www.instagram.com/z.lovejeet',
  email: 'lovejeet1225@gmail.com',
  discord: 'https://discord.com/users/1169526045792288849',
};

export const about = {
  shortBio:
    "I'm a B.Tech Computer Science (AI & ML) student at Lovely Professional University with a passion for building AI-powered applications and scalable software. My interests include Agentic AI, Machine Learning, Java Backend Development, and Full Stack Web Development. I enjoy participating in hackathons, solving real-world problems, and continuously learning new technologies.",
  paragraphs: [
    "I'm an aspiring AI Engineer and Java Developer who enjoys transforming ideas into real products.",
    'My expertise spans AI, Machine Learning, Agentic AI systems, Java development, Python, FastAPI, React, Next.js, and modern web technologies.',
    'I love building applications that automate workflows, improve productivity, and solve practical problems. Alongside development, I actively compete in premier hackathons — recently recognized as the Grand Prize Winner at the IncludAI Hackathon (in partnership with Stanford NNEA) for EmoLens, and selected to present at the 2026 Stanford Neurodiversity Summit (Stanford SNP Summit, California, US).',
    'My long-term goal is to become an AI Engineer working on cutting-edge intelligent systems while contributing to impactful products used by millions.',
  ],
  specs: [
    { label: 'Role', value: 'AI Engineer / Java & Full Stack Dev' },
    { label: 'Honors', value: 'Stanford NNEA Grand Winner' },
    { label: 'Focus', value: 'Agentic AI · ML · Backend' },
    { label: 'University', value: 'Lovely Professional University' },
    { label: 'Degree', value: 'B.Tech CSE (AI & ML)' },
    { label: 'Status', value: 'Open to opportunities' },
  ],
};



export const educationTimeline = [
  {
    period: 'Phase 01',
    title: 'Diploma in Computer Science',
    description: 'The foundation. Learning the absolute basics of hardware, operating systems, and computer architecture. The spark that ignited the engineering journey.',
  },
  {
    period: 'Phase 02',
    title: 'Java Foundation',
    description: 'Mastering object-oriented design and memory management. Writing thousands of lines of code to deeply understand JVM internals, concurrency, and robust software architecture.',
  },
  {
    period: 'Phase 03',
    title: 'Data Structures & Algorithms',
    description: 'Transitioning from writing code to engineering solutions. Solving complex problems using advanced graphs, dynamic programming, and highly optimized data structures.',
  },
  {
    period: 'Phase 04',
    title: 'B.Tech CSE - AI Engineering Specialization',
    description: 'Diving deep into Artificial Intelligence at LPU. Moving beyond traditional programming into neural networks, statistical modeling, and the mathematics of machine learning.',
  },
  {
    period: 'Phase 05',
    title: 'Hackathons & Rapid Prototyping',
    description: 'Testing skills under extreme pressure. Architecting full-stack applications and agentic systems in sprint deadlines — securing Grand Prize Winner at the Stanford NNEA IncludAI Hackathon, winning Geekverse, and preparing to present EmoLens at Stanford University.',
  },
  {
    period: 'Phase 06',
    title: 'Production Systems',
    description: 'Building real-world scale. Architecting platforms like StormAPI, Lumos, and CareerAI to handle high concurrency, real user traffic, and complex agentic orchestration.',
  },
  {
    period: 'Phase 07',
    title: 'Current Research',
    description: 'Pushing the boundaries of autonomous systems. Experimenting with LangGraph, deterministic evaluation pipelines, and high-performance serverless architectures for the next generation of AI.',
  }
];

export type SkillGroup = { category: string; skills: { name: string; learning?: boolean }[] };

export const skillGroups: SkillGroup[] = [
  {
    category: 'Programming Languages',
    skills: [
      { name: 'Java' }, { name: 'Python' }, { name: 'TypeScript' },
      { name: 'JavaScript' }, { name: 'C++' },
    ],
  },
  {
    category: 'Core Computer Science',
    skills: [
      { name: 'Data Structures & Algorithms' }, { name: 'Object oriented Programming ( OOP )' },
      { name: 'Computer Networks' }, { name: 'Operating Systems' }, { name: 'DBMS' },
    ],
  },
  {
    category: 'Frontend Systems',
    skills: [
      { name: 'React.js' }, { name: 'Next.js (App Router)' }, { name: 'Server Components' },
      { name: 'Responsive Architecture' }, { name: 'Tailwind CSS' }, { name: 'HTML5' },
    ],
  },
  {
    category: 'Backend Systems',
    skills: [
      { name: 'Node.js' }, { name: 'FastAPI' }, { name: 'REST APIs' },
      { name: 'Concurrency (Virtual Threads)' },
    ],
  },
  {
    category: 'Databases',
    skills: [
      { name: 'PostgreSQL' }, { name: 'Supabase (RLS)' }, { name: 'Prisma ORM' },
      { name: 'Database Design' }, { name: 'SQL' },
    ],
  },
  {
    category: 'AI Engineering',
    skills: [
      { name: 'Machine Learning' }, { name: 'Model Optimization' },
      { name: 'Predictive Modeling' }, { name: 'Feature Engineering' },
    ],
  },
  {
    category: 'LLM & Agentic AI',
    skills: [
      { name: 'LangChain' }, { name: 'Prompt Engineering' }, { name: 'RAG Systems' }, { name: 'Context Window Management' },
      { name: 'JSON Structured Outputs' }, { name: 'Semantic Routing' },
      { name: 'Agent Orchestration' }, { name: 'Autonomous Workflows' },
      { name: 'Multi-Agent Routing' },
    ],
  },
  {
    category: 'Developer Tooling',
    skills: [
      { name: 'Git' }, { name: 'Vercel' }, { name: 'Postman' },
      { name: 'Cursor / AI Coding' }, { name: 'Claude / Gemini API' },
    ],
  },
  {
    category: 'Currently Learning',
    skills: [
      { name: 'LangGraph', learning: true }, { name: 'Java Spring Boot', learning: true }, { name: 'Evaluation Pipelines', learning: true }, { name: 'MLOps', learning: true },
      { name: 'Docker', learning: true }, { name: 'Kubernetes', learning: true }, { name: 'CI/CD', learning: true },
    ],
  }
];

export type Project = {
  name: string;
  tagline: string;
  status?: string;
  overview: string;
  features: string[];
  tech: string[];
  highlights?: string[];
  links?: { label: string; url: string }[];
  liveUrl?: string;
  repoUrl?: string;
};

export const projects: Project[] = [
  {
    name: 'EmoLens',
    tagline: 'AI Body-to-Emotion Translator for Neurodivergent Youth — Grand Prize Winner (Stanford NNEA)',
    status: 'Grand Prize Winner · Live',
    liveUrl: 'https://emo-lens-navy.vercel.app/',
    repoUrl: 'https://github.com/z-lovejeet/EmoLens',
    overview:
      'An award-winning AI system engineered to bridge the alexithymia gap — the inability to identify and verbalize emotions affecting over 50% of autistic youth. Grounded in clinical interoception research (Cambridge & NIH), EmoLens inverts the traditional question "How do you feel?" into "What does your body feel like?". Users interact with a 3D anatomical body map to log somatic signals, translated via a stateful LangGraph multi-node graph into emotional hypotheses, evidence-based coping strategies, and exportable non-verbal Communication Cards.',
    features: [
      'Interactive 3D Body Mapping: 12 clickable anatomical zones rendered with React Three Fiber v9, GSAP camera zoom transitions, and 5-tier emissive intensity shaders (mint to coral). Includes automatic 2D SVG fallback.',
      'LangGraph JS Stateful Graph: Server-side directed graph with persistent state, human-in-the-loop HTTP pause for hypothesis remapping (up to 2 cycles), and deterministic pattern merging.',
      'Dual LLM Architecture: Google Gemini 3.6 Flash for primary body-to-emotion reasoning paired with Groq Llama 3.3 70B for parallel coping and card synthesis with sub-second failover.',
      'Personal Emotion Dictionary: Local-first learning engine mapping recurring somatic patterns to emotions over time, feeding back into the AI for individualized accuracy.',
      'Non-Verbal Communication Cards: Shareable visual cards with unique URLs enabling youth to express distress, emotional context, and coping needs to teachers, parents, and therapists without speaking.',
      'Clinical Safety Guardrails: Automated crisis detection monitoring distress keywords or extreme multi-zone intensity with numbness, immediately halting inference and routing to the 988 Lifeline.',
      'Privacy-First "Try First, Save Later": IndexedDB client-first storage with optional Google OAuth and Supabase PostgreSQL Row-Level Security — zero mandatory PII.',
    ],
    tech: [
      'Next.js 16', 'React 19', 'TypeScript', 'Three.js', 'React Three Fiber', 'GSAP',
      'LangGraph JS', 'Google Gemini 3.6 Flash', 'Groq (Llama 3.3 70B)', 'Supabase', 'PostgreSQL',
      'IndexedDB', 'Zustand v5', 'Zod', 'Tailwind CSS',
    ],
    highlights: [
      '🏆 Grand Prize Winner ($1,000 cash prize, 1st place overall) at IncludAI Hackathon (IncludEDU × Stanford NNEA).',
      '🇺🇸 Selected to be showcased and presented live at the 2026 Stanford Neurodiversity Summit (Stanford SNP Summit, California, USA).',
      'Engineered with a 4-layer fallback architecture (Gemini → Groq → static JSON matrix → 2D SVG) for 100% sensory-safe reliability.',
    ],
    links: [
      { label: 'Live Demo', url: 'https://emo-lens-navy.vercel.app/' },
      { label: 'Source', url: 'https://github.com/z-lovejeet/EmoLens' },
    ],
  },
  {
    name: 'StormAPI',
    tagline: 'High-performance, real-time API load testing & monitoring platform',
    status: 'In active development',
    repoUrl: 'https://github.com/z-lovejeet/stormapi',
    overview:
      'A comprehensive performance testing tool built to simulate complex traffic patterns against APIs. Designed for engineering teams to validate the reliability and scalability of backend systems, it runs Load, Stress, Spike, Soak, Breakpoint and Scalability tests with real-time visualization and millisecond precision — leveraging modern concurrency and lock-free data structures to simulate tens of thousands of users from a single instance.',
    features: [
      'High-concurrency engine using Java 21 Virtual Threads (Project Loom) to simulate tens of thousands of concurrent users with sub-millisecond thread scheduling overhead.',
      'Real-time telemetry via STOMP over WebSockets — streaming live throughput, p99 latency, error rates and scrolling request logs.',
      'Breakpoint testing using binary search to find the exact traffic threshold where an API breaks with high precision.',
      'Soak testing with long-duration steady load + statistical linear regression trend analysis to detect memory leaks and latency degradation.',
      'Spike & scalability testing measuring recovery times and generating throughput scalability curves.',
      'High-fidelity metrics with HdrHistogram (fixed-memory p50/p95/p99) and LongAdder for lock-free counting under extreme thread contention.',
      'Clean, feature-sliced monorepo architecture for production-scale modularity.',
    ],
    tech: [
      'Java 21', 'Spring Boot 3.4', 'Project Loom', 'Spring Data JPA', 'Hibernate',
      'PostgreSQL', 'STOMP / WebSocket', 'HdrHistogram', 'React 18', 'TypeScript', 'Vite',
      'Recharts', 'Framer Motion', 'Zod',
    ],
    highlights: [
      'System.nanoTime() monotonic timing for JMeter/Gatling-grade latency accuracy.',
      'O(log n) binary search for breakpoint detection + statistical linear regression for health trends.',
      'Global exception handling returning RFC 7807 Problem Details.',
    ],
  },
  {
    name: 'Pathfinding Visualizer',
    tagline: 'Interactive 3D pathfinding visualizer & maze generation explorer',
    status: 'Live',
    liveUrl: 'https://pathfinding-visualizer-flax-one.vercel.app/',
    repoUrl: 'https://github.com/z-lovejeet/Pathfinding-Visualizer',
    overview:
      'A polished, browser-first interactive 3D pathfinding visualizer for exploring algorithms, maze generation, and route trade-offs. Build a board, place obstacles or weighted terrain, generate a maze, and watch the selected algorithm explore the world in real time. It features a glassmorphism interface, an educational Learn area, and a share-link workflow backed by Neon PostgreSQL.',
    features: [
      'Interactive 3D visualizer — a 25×50 board rendered with React Three Fiber, Three.js, instanced geometry, bloom, and orbit controls.',
      'Six pathfinding algorithms — BFS, DFS, Dijkstra, A*, Greedy Best-First Search, and Bidirectional BFS.',
      "Five animated maze generators — Recursive Division, Recursive Backtracker, Randomized Prim's, Randomized Kruskal's, and Random Scatter.",
      'Compare outcomes — run two algorithms on the same comparison board and inspect animated traversals, metrics, and generated insights.',
      'Learn by doing — educational algorithm cards, Shiki-rendered pseudocode, step-by-step explanations, and complexity comparisons.',
      'Share links workflow — persists board layouts and selected algorithms to a serverless Neon PostgreSQL database via Drizzle ORM.',
    ],
    tech: [
      'Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Three.js', 'React Three Fiber',
      'Zustand', 'GSAP', 'Framer Motion', 'Recharts', 'Neon PostgreSQL', 'Drizzle ORM', 'Shiki',
    ],
    links: [
      { label: 'Live Demo', url: 'https://pathfinding-visualizer-flax-one.vercel.app/' },
      { label: 'Source', url: 'https://github.com/z-lovejeet/Pathfinding-Visualizer' },
    ],
  },
  {
    name: 'Lumos',
    tagline: 'AI-Powered Academic Operating System — “Google Maps + Jarvis” for students',
    status: 'Live',
    liveUrl: 'https://lumos-mauve.vercel.app/about',
    repoUrl: 'https://github.com/z-lovejeet/lumos',
    overview:
      'A comprehensive, AI-driven academic intelligence platform for university students. Going far beyond a CGPA calculator, Lumos tracks academic progression, predicts future grades, optimizes study strategies and assists with post-graduate and career planning — currently being extended with agentic AI using LangGraph.',
    features: [
      'Academic Tracking Engine: subjects, credit hours and marking schemes across semesters with real-time SGPA/CGPA computation.',
      '5-Tier AI Architecture — Tiers 0–2: fast offline algorithms (pure math, pattern-matching rule engine, linear regression) for grade trends & prediction.',
      'Tier 3: browser-based ML (Tesseract.js WASM) for instant local OCR of grades from physical marksheets, executing in <200ms.',
      'Tier 4: intelligent LLM router with cloud fallback (Gemini/Groq) for conversational analysis and transcript parsing.',
      'Career & MS-Abroad Planner: internship tracking and curriculum mapping (e.g. TUM prerequisites) with a weighted Readiness Radar.',
      'Strategy Engine: ROI-ranked study recommendations highlighting which subjects to focus on to boost CGPA.',
      'Implemented an autonomous Agentic Workflow using LangGraph to evaluate student progress and automatically suggest prerequisite interventions.',
    ],
    tech: [
      'Next.js (App Router)', 'React', 'Tailwind v4', 'shadcn/ui', 'Zustand', 'Framer Motion',
      'Recharts', 'PostgreSQL', 'Supabase', 'Prisma', 'LangGraph',
    ],
    highlights: [
      'Designed to operate at ~$0/month using edge computing, local browser ML and intelligent fallbacks.',
      'Supabase Auth with Row-Level Security for strict per-user data isolation.',
    ],
    links: [
      { label: 'Live Demo', url: 'https://lumos-mauve.vercel.app/about' },
      { label: 'Source', url: 'https://github.com/z-lovejeet/lumos' },
    ],
  },
  {
    name: 'CareerAI',
    tagline: 'Agentic AI Career Mentor — 7 autonomous agents for placement prep',
    status: 'Live',
    liveUrl: 'https://career-coach-snowy.vercel.app/',
    repoUrl: 'https://github.com/z-lovejeet/career-coach',
    overview:
      'An AI-powered placement preparation platform featuring 7 autonomous agents, proactive coaching and gamified learning. Built around a custom lightweight agent-orchestration layer for fast, reliable serverless performance.',
    features: [
      'Custom orchestration framework bypassing LangChain for a 40% reduction in Time-To-First-Token (TTFT) overhead.',
      '3-tier model fallback routing (gemini-3.1-flash-lite → 2.5-flash-lite → 2.5-flash) ensuring 99.9% uptime and fast cold starts.',
      '7 autonomous agents using native JSON structured outputs: Resume Analysis, Interactive Roadmap Generation, Real-time Mock Interviews, Job Recommendations (Apify LinkedIn scraping).',
      'Proactive Alert Engine that triggers autonomously based on cron-evaluated heuristic conditions without user prompting.',
      'Serverless backend with 18 Next.js API routes and an 8-table Supabase PostgreSQL database secured entirely by Row-Level Security.',
      'Gamification engine: XP tracking, streak calculation, 12 dynamic achievements and a 90-day activity heatmap.',
    ],
    tech: [
      'Next.js 16', 'TypeScript', 'Supabase', 'Google Gemini API', 'Tailwind v4',
      'shadcn/ui', 'Framer Motion', 'Apify',
    ],
    highlights: [
      '🏆 Won the Geekverse Hackathon (GeeksforGeeks × LPU).',
      'Deployed on Vercel.',
    ],
    links: [
      { label: 'Live Demo', url: 'https://career-coach-snowy.vercel.app/' },
      { label: 'Source', url: 'https://github.com/z-lovejeet/career-coach' },
    ],
  },
  {
    name: 'Bengaluru House Price Predictor',
    tagline: 'End-to-end ML pipeline + full-stack app across 178 Bengaluru locations',
    status: 'Live',
    liveUrl: 'https://house-prediction-wine.vercel.app/',
    repoUrl: 'https://github.com/z-lovejeet/house-prediction',
    overview:
      'An end-to-end Machine Learning pipeline and full-stack web application predicting real estate prices across 178 locations in Bengaluru, processing 9,200+ property listings to turn raw data into actionable, highly visual real-estate insights.',
    features: [
      'Rigorous 7-phase ML pipeline: EDA, outlier removal, feature engineering (one-hot encoding) and model serialization.',
      'Model optimization: regularized regression (Ridge, Lasso, ElasticNet) via GridSearchCV plus an advanced neural network optimized with AdamW (adaptive LR + L2 weight decay) for complex non-linear valuation.',
      'High-performance FastAPI backend with 6 endpoints serving millisecond predictions, model comparisons and feature breakdowns.',
      'Interactive Next.js frontend: Chart.js visualizations, color-coded location price heatmap, sensitivity-analysis sliders and a PDF report generator.',
      'Explainable AI: Insights Panel and waterfall chart showing exactly how each feature adds or subtracts value.',
    ],
    tech: [
      'Python', 'scikit-learn', 'PyTorch / TensorFlow', 'Pandas', 'NumPy',
      'FastAPI', 'Uvicorn', 'Pydantic', 'Next.js 16', 'React', 'Chart.js', 'Tailwind',
    ],
    highlights: ['Backend deployed on Render, frontend on Vercel.'],
    links: [
      { label: 'Live Demo', url: 'https://house-prediction-wine.vercel.app/' },
      { label: 'Source', url: 'https://github.com/z-lovejeet/house-prediction' },
    ],
  },
];

export type Hackathon = {
  name: string;
  event: string;
  result: string;
  winner?: boolean;
  timeConstraint: string;
  teamSize: string;
  problem: string;
  solution: string;
  architecture: string;
  decisions: string[];
  outcome: string;
  lessons: string;
};

export const hackathons: Hackathon[] = [
  {
    name: 'EmoLens — Body-to-Emotion AI',
    event: 'IncludAI Hackathon (IncludEDU × Stanford NNEA)',
    result: 'Grand Prize Winner (1st Overall)',
    winner: true,
    timeConstraint: '1 Week Sprint',
    teamSize: 'Lead Engineer',
    problem: 'Over 50% of autistic youth experience alexithymia — the inability to identify or describe their emotions. Existing tools ask "how do you feel?", which alexithymic users cannot answer, triggering sensory escalation and preventable meltdowns.',
    solution: 'An AI-powered body-first translation platform. Users pinpoint sensations on an interactive 3D body map; a stateful LangGraph multi-node workflow translates somatic data into emotion hypotheses, evidence-based coping mechanisms, and shareable non-verbal Communication Cards.',
    architecture: 'Next.js 16 App Router + React Three Fiber v9 3D model. Stateful LangGraph JS graph with human-in-the-loop pause. Dual-LLM routing (Gemini 3.6 Flash + Groq Llama 3.3 70B). Dual-persistence via local IndexedDB + Supabase (RLS).',
    decisions: [
      'Pioneered a body-first check-in flow grounded in clinical interoception research (Cambridge & NIH 2024–2026).',
      'Architected a 4-layer resilience fallback (Gemini → Groq fallback → static JSON matrix → 2D SVG body map) ensuring zero user downtime.',
      'Implemented safety guardrails with crisis detection keyword interception routing directly to the 988 Lifeline.',
      'Adopted a "Try First, Save Later" local-first paradigm with zero mandatory PII or sign-up hurdles for vulnerable youth.',
      'Selected to showcase and present the project live at the Stanford Neurodiversity Summit (Stanford SNP Summit, California, US).'
    ],
    outcome: 'Awarded Grand Prize Winner ($1,000 cash prize, 1st place overall). Selected to be showcased and presented live at the Stanford Neurodiversity Summit (Stanford SNP Summit, California, US).',
    lessons: 'Designing for neurodivergent accessibility requires strict sensory predictability: zero ambiguous emojis, calm lighting, and sub-5s dual-model failover.'
  },
  {
    name: 'CareerAI Platform',
    event: 'Geekverse Hackathon (GeeksforGeeks × LPU)',
    result: 'Winner - 1st Place',
    winner: true,
    timeConstraint: '72 Hours',
    teamSize: '4 Engineers',
    problem: 'University students lacked personalized, proactive placement preparation tools that adapted to their specific skill gaps in real-time.',
    solution: 'An agentic-AI placement-prep platform orchestrating 7 autonomous agents for resume analysis, roadmap generation, and mock interviews.',
    architecture: 'Next.js serverless backend + Supabase (RLS). Custom lightweight orchestrator routing between Gemini 3.1-flash-lite, 2.5-flash-lite, and 2.5-flash.',
    decisions: [
      'Bypassed LangChain for a custom router to reduce TTFT overhead by 40%.',
      'Implemented a 3-tier model fallback for 99.9% uptime during Vercel cold starts.',
      'Designed a Proactive Alert Engine triggered by cron-evaluated heuristics without user prompting.'
    ],
    outcome: 'Secured 1st place out of numerous competing teams. Platform currently deployed and actively processing queries.',
    lessons: 'Handling LLM rate limits across multiple concurrent agents requires rigorous fallback mechanisms and deterministic JSON structured outputs.'
  },
  {
    name: 'Autonomous CV Redesign Agent',
    event: 'Hack-AI Season 2',
    result: 'Finalist',
    timeConstraint: '24 Hours',
    teamSize: '4 Engineers',
    problem: 'Candidates struggled to adapt their resumes for specific job descriptions, often failing ATS keyword matching.',
    solution: 'A multi-agent pipeline that parses CVs, scores them against target roles, and autonomously rewrites and reformats the content for maximum impact.',
    architecture: '4-step deterministic agent flow: Extract (OCR/Text) → Analyze & Score (Vector Math) → Suggest (LLM) → Regenerate (Formatting).',
    decisions: [
      'Separated analysis from generation into distinct agent roles to prevent hallucination of credentials.',
      'Implemented an ATS-simulation scoring algorithm using TF-IDF and semantic similarity.',
    ],
    outcome: 'Successfully generated highly structured, ATS-compliant resumes with a 60% higher simulated match rate.',
    lessons: 'Multi-step agent flows must be strictly constrained by intermediate JSON validation to ensure output reliability.'
  },
  {
    name: 'Rapid MVP Architecture',
    event: 'Web Builders Arena',
    result: 'First Runner-up',
    timeConstraint: '6 Hours',
    teamSize: 'Solo Engineer',
    problem: 'Designing and deploying a complete, functional full-stack application within a severely restricted time window.',
    solution: 'Leveraged AI-assisted tooling (Antigravity, Claude) to rapidly scaffold, implement, and deploy a full-stack MVP.',
    architecture: 'Vercel Edge Functions, Next.js App Router, and a serverless database.',
    decisions: [
      'Aggressively scoped down features to guarantee a working deployment.',
      'Utilized prompt engineering to instantly generate boilerplate and repetitive CSS structures.'
    ],
    outcome: 'Secured Runner-up by delivering the most polished and bug-free application in the cohort.',
    lessons: 'AI coding tools act as massive multipliers for velocity, provided the engineer explicitly architects the constraints upfront.'
  }
];



export const currentResearch = [
  { topic: 'Agentic AI & Multi-Agent Systems' },
  { topic: 'Large Language Models (LLMs)' },
  { topic: 'Machine Learning & AI Engineering' },
  { topic: 'DevOps & Cloud Architecture' },
  { topic: 'Software Development' },
  { topic: 'Next.js & React Ecosystem' },
  { topic: 'Java Spring Boot & Microservices' },
  { topic: '3D Web Experiences (Three.js / R3F)' },
];

export const careerObjective =
  'Seeking opportunities as an AI Engineer, Machine Learning Engineer, Java Backend Developer, Full Stack Developer or Software Engineer where I can build scalable AI-powered applications, contribute to impactful products, and continuously grow as an engineer.';

export type Honor = {
  title: string;
  event: string;
  award: string;
  date: string;
  badge?: string;
  description: string;
  link?: string;
};

export const honors: Honor[] = [
  {
    title: 'Stanford Neurodiversity Summit 2026',
    event: 'Stanford University (California, USA)',
    award: 'Invited Project Presenter & Speaker',
    date: 'Sept 2026',
    badge: 'Global Stage',
    description: 'Selected to present and showcase EmoLens live at the prestigious 2026 Stanford Neurodiversity Summit (Stanford SNP Summit), presenting body-to-emotion AI translation to clinicians, researchers, and global advocates.',
    link: 'https://med.stanford.edu/neurodiversity.html',
  },
  {
    title: 'IncludAI: The Neurodiversity Hackathon',
    event: 'IncludEDU × Stanford NNEA',
    award: 'Grand Prize Winner ($1,000 Cash Prize)',
    date: 'Aug 2026',
    badge: '1st Overall',
    description: 'Secured the #1 Grand Prize overall among international teams for building EmoLens — an AI-powered interoception translation engine designed with and for neurodivergent youth.',
    link: 'https://emo-lens-navy.vercel.app/',
  },
  {
    title: 'Geekverse Hackathon',
    event: 'GeeksforGeeks × LPU',
    award: 'Winner — 1st Place',
    date: '2026',
    badge: '1st Place',
    description: 'Won 1st place for architecting CareerAI — an autonomous multi-agent career mentoring system featuring 7 specialized agents with custom sub-millisecond orchestration.',
    link: 'https://career-coach-snowy.vercel.app/',
  },
  {
    title: 'Web Builders Arena',
    event: 'Arena Tech Sprint',
    award: '1st Runner-up',
    date: '2026',
    badge: 'Podium Finish',
    description: 'Secured First Runner-up by architecting, testing, and deploying a complete production-grade full-stack MVP in a 6-hour rapid engineering sprint.',
  },
];

export type Achievement = {
  category: string;
  items: string[];
};

export const achievements: Achievement[] = [
  {
    category: 'Grand Winner & Global Stage',
    items: [
      'Grand Prize Winner ($1,000) — IncludAI: The Neurodiversity Hackathon (IncludEDU × Stanford NNEA)',
      'Selected Project Presenter & Speaker — Stanford Neurodiversity Summit (Stanford SNP Summit, California, USA — Sept 2026)',
    ]
  },
  {
    category: 'Podium Finishes',
    items: [
      'Grand Prize Winner, IncludAI Hackathon (Stanford NNEA × IncludEDU)',
      '1st Place Winner, Geekverse Hackathon (GeeksforGeeks × LPU)',
      '1st Runner-up, Web Builders Arena'
    ]
  },
  {
    category: 'AI Systems Built',
    items: [
      'EmoLens (AI Body-to-Emotion Translator — Stanford NNEA Grand Winner)',
      'CareerAI (7-Agent Placement Platform — Geekverse Winner)',
      'Lumos (Academic Intelligence OS with LangGraph)',
      'Autonomous CV Redesign Agent'
    ]
  },
  {
    category: 'Production Projects',
    items: [
      'StormAPI (High-Concurrency Virtual Threads Load Testing Engine)',
      'Pathfinding Visualizer (3D Interactive Algorithm Explorer)',
      'Bengaluru Real Estate Predictor (ML Pipeline)'
    ]
  },
  {
    category: 'Research Areas',
    items: [
      'Multi-Agent Orchestration (LangGraph)',
      'Clinical Interoception & Accessibility-First AI',
      'Deterministic LLM Evaluation Pipelines',
      'High-Concurrency Concurrency Models (Project Loom)'
    ]
  },
  {
    category: 'Learning Progress',
    items: [
      'Java Spring Boot & Microservices',
      'Docker & Containerization',
      'High-Concurrency Systems (Virtual Threads)'
    ]
  }
];

export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'hackathons', label: 'Hackathons' },
  { id: 'profile', label: 'Profile' },
  { id: 'contact', label: 'Contact' }
];

export const certifications = [
  {
    name: 'DSA Practical Training',
    issuer: 'Lovely Professional University',
    year: 'Jun 2026 - Jul 2026',
    description: 'Practical training focused on coding problems, placement preparation, practical tests, and project building.'
  },
  {
    name: 'Java Core Training',
    issuer: 'Cipher Schools',
    year: 'Jan 2026 - May 2026'
  },
  {
    name: 'Web Development Training',
    issuer: 'Future Finder Mohali',
    year: 'Jul 2024 - Aug 2024',
    description: 'Project-based training focused on practical web development skills.'
  }
];
