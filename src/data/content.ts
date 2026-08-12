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
    'I love building applications that automate workflows, improve productivity, and solve practical problems. Alongside development, I actively participate in hackathons, collaborate with teams, and constantly improve my problem-solving skills through Data Structures & Algorithms.',
    'My long-term goal is to become an AI Engineer working on cutting-edge intelligent systems while contributing to impactful products used by millions.',
  ],
  specs: [
    { label: 'Role', value: 'AI Engineer / Java & Full Stack Dev' },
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
    description: 'Testing skills under extreme pressure. Architecting full-stack applications and agentic systems in 24-72 hour sprints, competing against top engineers, and securing multiple podium finishes.',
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
  {
    name: 'Wealify Labs',
    tagline: 'The Modern Side Hustle Blueprint — premium course platform built from scratch',
    status: 'Live',
    liveUrl: 'https://wealifylabs.site',
    overview:
      'A premium, single-course educational platform designed to optimize conversion and deliver a seamless student experience. Built completely from scratch without any third-party LMS, it handles everything from landing-page marketing to secure video streaming and payment processing.',
    features: [
      'Server-first architecture (Next.js 16 App Router + Server Components) for near-instant page loads and strong SEO.',
      'Robust auth & security with @supabase/ssr cookie-based sessions and strict PostgreSQL Row-Level Security so students only access purchased content.',
      'Dual payment gateways supporting PayPal and cryptocurrency (NOWPayments), toggled dynamically via a global settings table.',
      'Admin analytics dashboard with Recharts for real-time revenue, recent sales and user-progress tracking.',
      'Premium dark-theme UI with Tailwind and Framer Motion — glassmorphism and polished micro-interactions.',
    ],
    tech: [
      'Next.js 16', 'React 19', 'Tailwind CSS', 'Framer Motion', 'shadcn/ui',
      'Supabase', 'Next.js Server Actions', 'PayPal SDK', 'NOWPayments API',
    ],
    highlights: ['Deployed on Vercel with a custom domain.'],
    links: [
      { label: 'Live Demo', url: 'https://wealifylabs.site' },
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
    name: 'Predictive Disaster Intelligence',
    event: 'Code-Carvan',
    result: 'Finalist',
    timeConstraint: '24 Hours',
    teamSize: '4 Engineers',
    problem: 'Existing disaster alert systems were reactive rather than predictive, causing delayed evacuations in vulnerable zones.',
    solution: 'An AI-driven prediction engine ingesting environmental and meteorological signals to forecast risks and push real-time alerts.',
    architecture: 'Python ML pipeline (Scikit-learn/XGBoost) for prediction, connected to a real-time WebSocket notification layer and dashboard.',
    decisions: [
      'Prioritized recall over precision in the ML model to minimize false negatives (missed disasters).',
      'Used WebSocket streaming for instant alert delivery rather than HTTP polling.'
    ],
    outcome: 'Deployed a functional dashboard capable of processing live weather API feeds and classifying severity in under 200ms.',
    lessons: 'Real-time data ingestion pipelines require aggressive fault tolerance against intermittent API failures.'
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

export type Achievement = {
  category: string;
  items: string[];
};

export const achievements: Achievement[] = [
  {
    category: 'Winner',
    items: ['1st Place, Geekverse Hackathon (GeeksforGeeks × LPU)']
  },
  {
    category: 'Runner-up',
    items: ['1st Runner-up, Web Builders Arena']
  },
  {
    category: 'AI Systems Built',
    items: [
      'Lumos (Academic Intelligence OS)',
      'CareerAI (7-Agent Placement System)',
      'Autonomous CV Redesign Agent'
    ]
  },
  {
    category: 'Production Projects',
    items: [
      'StormAPI (Load Testing Engine)',
      'Wealify Labs (Premium LMS)',
      'Bengaluru Real Estate Predictor'
    ]
  },
  {
    category: 'Research Areas',
    items: [
      'Multi-Agent Orchestration (LangGraph)',
      'Deterministic LLM Evaluation',
      'Advanced RAG Architectures'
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
