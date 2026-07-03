# Lovejeet Singh — Portfolio Master Implementation Plan

> Codename: **"The Atelier of Intelligence"**
> A 3D, WebGL-driven personal portfolio for Lovejeet Singh — AI Engineer, Java Developer & Full Stack Developer.

This document is the **single source of truth** for the build. Every phase, file, dependency, design decision, and the exact content to render is written here so the implementation is deterministic (no guessing/hallucination). Build proceeds phase by phase; each phase is one or more commits.

---

## 1. Vision & Design Language

**Concept:** A luxurious, softly-lit 3D “atelier” where AI agents live. The visitor explores a rich, color-graded space; projects are presented as **“agents”** floating in the scene. Playful + professional + luxurious.

**Palette (“warm futurism”, not too white / not too dark):**
- Plum deep `#2a1535`, plum `#3b1f4a`, plum light `#6d3f86`
- Dusk blue `#1e2a4a`, dusk light `#3a4d80`
- Gold `#e8b25c`, gold soft `#f3d9a4` (signature accent)
- Violet glow `#a06bff`
- Cream text `#f5efe6`
- Background = animated gradient blending plum → dusk → hint of gold.

**Typography:**
- Display/headings: **Fraunces** (serif, luxurious) via `next/font` → `--font-fraunces`
- Body/UI: **Inter** (sans) → `--font-inter`
- Code/labels: **JetBrains Mono** → `--font-jetbrains`

**Motion principles:** smooth, springy micro-interactions (Framer Motion); 3D camera eases; nothing abrupt; respects `prefers-reduced-motion`.

**Feel rules:** generous whitespace, glassmorphic translucent cards, gold hairline borders, subtle grain/noise, depth-of-field on focus.

---

## 2. Tech Stack (locked versions)

| Concern | Choice |
|---|---|
| Framework | Next.js 14.2.15 (App Router, TypeScript) |
| 3D | three ^0.169, @react-three/fiber ^8.17, @react-three/drei ^9.114 |
| Animation | framer-motion ^11.11 |
| Styling | Tailwind CSS ^3.4 |
| Icons | lucide-react ^0.453 |
| Fonts | next/font (Fraunces, Inter, JetBrains Mono) |
| Deploy | Vercel (no GitLab CI, no .gitlab-ci.yml) |

**No backend.** Fully static/client-rendered. Vercel auto-detects Next.js.

---

## 3. Architecture & File Tree

```
lovejeet-portfolio/
├─ package.json, next.config.mjs, tsconfig.json, postcss.config.mjs
├─ tailwind.config.ts, .eslintrc.json, .gitignore, vercel.json
├─ IMPLEMENTATION_PLAN.md            # this file
├─ public/                           # resume.pdf (user-provided later), og image
└─ src/
   ├─ app/
   │  ├─ layout.tsx                  # fonts, metadata, <body>
   │  ├─ page.tsx                    # assembles all sections
   │  └─ globals.css                 # tailwind layers, base styles, utilities
   ├─ data/
   │  └─ content.ts                  # ALL site content (typed). Single edit point.
   ├─ lib/
   │  └─ hooks.ts                    # useReducedMotion, useInView helpers, useMousePos
   ├─ components/
   │  ├─ three/
   │  │  ├─ SceneCanvas.tsx          # R3F <Canvas> wrapper, lazy/SSR-safe
   │  │  ├─ AgentOrb.tsx             # central glassy orb (shader material)
   │  │  ├─ Particles.tsx            # drifting dust particles
   │  │  └─ shaders/orb.glsl.ts      # GLSL vertex+fragment (dispersion/fresnel)
   │  ├─ ui/
   │  │  ├─ GlassCard.tsx            # reusable glassmorphic card
   │  │  ├─ SectionHeading.tsx       # animated section title
   │  │  ├─ Pill.tsx                 # skill/tag chip
   │  │  ├─ Reveal.tsx               # scroll reveal wrapper (framer-motion)
   │  │  └─ MagneticButton.tsx       # hover-magnetic CTA button
   │  ├─ layout/
   │  │  ├─ Navbar.tsx               # floating glass nav + active section
   │  │  ├─ Footer.tsx
   │  │  └─ Background.tsx           # animated gradient + noise behind everything
   │  └─ sections/
   │     ├─ Hero.tsx                 # boot-up + orb + name
   │     ├─ About.tsx                # story + “system specs” card
   │     ├─ Projects.tsx             # “My Agents” cards w/ expandable case studies
   │     ├─ Skills.tsx               # categorized skill constellation/pills
   │     ├─ Experience.tsx           # training + education timeline
   │     ├─ Hackathons.tsx           # hackathon cards (winner highlighted)
   │     ├─ Certifications.tsx       # certs + achievements
   │     └─ Contact.tsx              # links + resume + objective
```

---

## 4. Build Phases (commit map)

- **Phase 0 — Plan** (this commit): IMPLEMENTATION_PLAN.md.
- **Phase 1 — Foundation:** package.json, configs, tailwind, vercel.json, .gitignore, resume placeholder. *(may already be committed; reconcile)*
- **Phase 2 — App shell & data:** `globals.css`, `layout.tsx`, `data/content.ts`, `lib/hooks.ts`, `Background.tsx`. App renders a styled empty page.
- **Phase 3 — UI primitives:** GlassCard, SectionHeading, Pill, Reveal, MagneticButton, Navbar, Footer.
- **Phase 4 — 3D core:** shaders/orb.glsl.ts, AgentOrb, Particles, SceneCanvas (SSR-safe, dynamic import).
- **Phase 5 — Hero + About:** wire 3D scene into Hero; About with system-specs card.
- **Phase 6 — Projects (“My Agents”):** expandable case-study cards from content.ts.
- **Phase 7 — Skills + Experience + Education.**
- **Phase 8 — Hackathons + Certifications + Achievements.**
- **Phase 9 — Contact + Footer + final `page.tsx` assembly.**
- **Phase 10 — Polish:** SEO metadata, OG image, accessibility, reduced-motion, README, final review. Open MR.

Each phase = a commit on branch `build/portfolio`. MR opened after Phase 2 so progress is previewable; updated through Phase 10.

---

## 5. Section Specs (what each renders)

### Navbar
Floating glass pill, centered/top. Links: Home, About, Projects, Skills, Experience, Hackathons, Contact. Active-section highlight via IntersectionObserver. “Resume” gold button → `/resume.pdf`.

### Hero
- Animated gradient background + drifting particles + central **AgentOrb** (glassy, fresnel/dispersion shader, mouse-reactive, floats).
- Boot-up line types: `Initializing Lovejeet Singh…` then resolves to headline.
- Name (Fraunces, large): **Lovejeet Singh**.
- Headline: *AI Engineer | Java Developer | Full Stack Developer — Building AI Agents & Intelligent Applications*.
- Two CTAs: “View My Agents” (scroll to Projects), “Get in touch”.
- Scroll cue at bottom.

### About
Glass panel with bio narrative + a stylized **“System Specs”** card (role, focus areas, location/uni, status: open to opportunities). Floating stack chips.

Bio copy: see content.ts (`about`).

### Projects — “My Agents” (5)
Each = GlassCard with: name, tagline, status badge, short overview, expandable details (key features, tech stack, highlights), links. Cards: StormAPI, Lumos, CareerAI, Bengaluru House Price Predictor, Wealify Labs. Full text in content.ts.

### Skills
Category groups rendered as glowing pills: Languages, AI/ML, Backend, Frontend, Databases, Tools, Concepts. “Learning” items get a subtle badge.

### Experience & Education
Vertical animated timeline: Java Training (Jan–May), DSA Training (8 weeks), B.Tech CSE (AI & ML) @ LPU (pursuing), Diploma in CSE (previous).

### Hackathons
Cards; Geekverse = **Winner** (gold highlight). Others: Hack-AI S2 (CV Analyzer w/ agentic redesign — detailed), Code-Carvan (AI disaster alert & prediction — detailed), Web Builders Arena (solo, runner-up). Full text in content.ts.

### Certifications & Achievements
Certs list + achievement highlights + current learning + areas of interest.

### Contact
Career objective, social links (GitHub, LinkedIn, Instagram, Discord, Email), resume download, friendly orb sign-off.

---

## 6. Canonical Content (verbatim source of truth)

> The implementation copies this into `src/data/content.ts`. If anything here is wrong, fix HERE first, then code.

### Personal
- Name: **Lovejeet Singh**
- Headline: AI Engineer | Java Developer | Full Stack Developer | Building AI Agents & Intelligent Applications
- Email: lovejeet1225@gmail.com
- GitHub: https://github.com/z-lovejeet
- LinkedIn: https://www.linkedin.com/in/z-lovejeet/
- Instagram: https://www.instagram.com/z.lovejeet
- Discord: z.beast

### Short bio
B.Tech Computer Science (AI & ML) student at Lovely Professional University, passionate about building AI-powered applications and scalable software. Interests: Agentic AI, Machine Learning, Java Backend Development, Full Stack Web Development. Enjoys hackathons, solving real-world problems, continuous learning.

### About (long)
Aspiring AI Engineer and Java Developer who turns ideas into real products. Expertise across AI, ML, Agentic AI systems, Java, Python, FastAPI, React, Next.js, and modern web tech. Loves building applications that automate workflows, improve productivity, and solve practical problems. Actively participates in hackathons, collaborates with teams, and sharpens problem-solving through DSA. Long-term goal: become an AI Engineer working on cutting-edge intelligent systems and impactful products used by millions.

### Education
- Lovely Professional University — B.Tech, Computer Science & Engineering (AI & ML) — Currently pursuing.
- Previous: Diploma in Computer Science Engineering.

### Skills
- Languages: Java, Python, C++, SQL, JavaScript, TypeScript
- AI/ML: Machine Learning, Generative AI, Agentic AI, Prompt Engineering, AI Automation, RAG, LLM Applications, AI Workflows
- Backend: Java, Spring Boot (Learning), FastAPI, Node.js (Learning), REST APIs
- Frontend: React, Next.js, HTML5, CSS3, Tailwind CSS
- Databases: SQL, Supabase, MongoDB (Learning)
- Tools: Git, GitHub, Vercel/Netlify, VS Code, Google AI Studio, OpenAI, Claude, Gemini, Docker (Learning)
- Concepts: DSA, OOP, Operating Systems, Computer Networks, DBMS, Software Engineering

### Projects
**1. StormAPI** — High-performance, real-time API load testing & monitoring platform. Status: In active development. Core Java project.
- Overview: Comprehensive performance testing tool simulating complex traffic patterns against APIs; validates reliability & scalability; runs Load, Stress, Spike, Soak, Breakpoint, Scalability tests with real-time visualization and millisecond precision; uses modern concurrency & lock-free structures to simulate tens of thousands of users from a single instance.
- Key features: Java 21 Virtual Threads (Project Loom) high-concurrency engine; real-time telemetry via STOMP/WebSockets (throughput, response time, error rates, scrolling logs); advanced strategies (Breakpoint via binary search; Soak via long steady load + linear regression for memory-leak/latency drift; Spike & Scalability with recovery times + scalability curves); HdrHistogram for fixed-memory p50/p95/p99 + LongAdder lock-free counters; clean feature-sliced monorepo architecture.
- Tech: Backend — Java 21, Spring Boot 3.4.x, Project Loom, Spring Data JPA, Hibernate, PostgreSQL/H2, STOMP over WebSocket, HdrHistogram, LongAdder, CompletableFuture. Frontend — React 18, TypeScript 5, Vite 6, CSS Modules, Framer Motion, Lucide, Recharts, Axios, React Hook Form, Zod.
- Highlights: System.nanoTime() monotonic timing (JMeter/Gatling-grade); O(log n) binary search breakpoint detection + linear regression health trends; global exception handling with RFC 7807 Problem Details.

**2. Lumos** — AI-Powered Academic Operating System. Status: In active development. Personal project (for him & friends); implementing Agentic AI with LangGraph.
- Overview: AI-driven academic intelligence platform — “Google Maps + Jarvis” for university students. Beyond a CGPA calculator: tracks academic progression, predicts grades, optimizes study strategy, assists post-grad/career planning. Full-stack Next.js.
- Features: Academic Tracking Engine (subjects, credits, marking schemes, multi-semester real-time SGPA/CGPA). 5-Tier AI Architecture — Tier 0–2 fast offline algorithms (pure math, pattern-matching rule engine, linear regression for trends/prediction); Tier 3 browser ML via Tesseract.js WASM for local OCR of marksheets; Tier 4 intelligent LLM router falling back to cloud (Gemini/Groq) for conversational analysis & transcript parsing. Career & MS-Abroad Planner (internship tracker; maps curriculums e.g. TUM prerequisites vs completed coursework; weighted Readiness Radar). Strategy Engine (ROI-ranked study recommendations). Adding agentic AI via LangGraph.
- Tech: Next.js (App Router), React, Tailwind v4, shadcn/ui, Zustand, Framer Motion, Recharts; Next.js API Routes (serverless monolith); PostgreSQL on Supabase + Prisma ORM; Supabase Auth + RLS; designed to run at $0/month via edge + local ML + fallback.

**3. CareerAI** — Agentic AI Career Mentor. AI placement-prep platform: 7 autonomous agents, proactive coaching, gamified learning. **Won Geekverse Hackathon.** Deployed on Vercel (backend currently paused for API/Supabase cost reduction).
- Highlights: Custom lightweight (~500 line) AI orchestration layer (no LangChain) with 3-tier model fallback (gemini-3.1-flash-lite → 2.5-flash-lite → 2.5-flash) for fast Vercel cold starts & uptime. 7 autonomous agents using Gemini native JSON mode: Resume Analysis, Interactive Roadmap Generation, Real-time Mock Interviews, Job Recommendations (Apify LinkedIn scraping), Proactive Alert Engine (fires without prompts). Serverless backend: 18 Next.js API routes + 8-table Supabase Postgres secured by RLS. Gamification: XP, streaks, 12 achievements, 90-day activity heatmap.
- Tech: Next.js 16 (App Router), TypeScript, Supabase (Postgres/Auth/Storage), Google Gemini API, Tailwind v4, shadcn/ui, Framer Motion.

**4. Bengaluru House Price Predictor** — End-to-end ML pipeline + full-stack web app predicting real estate prices across 178 Bengaluru locations from 9,200+ listings.
- Features/highlights: 7-phase ML pipeline (EDA, outlier removal, feature engineering/one-hot encoding, model serialization). Model optimization: regularized regression (Ridge, Lasso, ElasticNet) via GridSearchCV + Advanced Neural Network with AdamW (adaptive LR for sparse location data + L2 weight decay to curb overfitting). FastAPI async REST API (6 endpoints) serving ms-fast predictions, comparisons, feature breakdowns. Next.js/React frontend: Chart.js viz, color-coded location heatmap, sensitivity sliders, PDF report generator. Explainable AI: Insights Panel + waterfall chart showing feature contributions.
- Tech: Python, scikit-learn, PyTorch/TensorFlow (AdamW), Pandas, NumPy; FastAPI, Uvicorn, Pydantic; Next.js 16, React, Chart.js, Tailwind. Deploy: backend on Render, frontend on Vercel.

**5. Wealify Labs** — The Modern Side Hustle Blueprint. Role: Full-Stack Developer. Premium single-course education platform built from scratch (no third-party LMS); handles landing-page marketing, secure video streaming, payments.
- Highlights: Server-first architecture (Next.js 16 App Router + Server Components) for near-instant loads & SEO. Auth/security via @supabase/ssr cookie sessions + strict Postgres RLS (students access only purchased content). Dual payment gateways: PayPal + NOWPayments (crypto), toggled via global settings table. Admin analytics dashboard (Recharts) for revenue, recent sales, user progress. Premium dark-theme UI: Tailwind + Framer Motion, glassmorphism, micro-interactions.
- Tech: Next.js 16 (App Router), React 19, Tailwind, Framer Motion, shadcn/ui; Supabase (Postgres/Auth/Storage), Next.js Server Actions; PayPal SDK, NOWPayments API. Deployed on Vercel with custom domain.

### Hackathons
- **Geekverse Hackathon (GeeksforGeeks × LPU) — WINNER (1st place).** Team of 4, 3 days. Built CareerAI (agentic AI placement-prep platform) under time limits. Awarded Winner Certificate + Wireless Headphones.
- **Hack-AI Season 2 — 24-hour Hackathon (Participant, team of 4).** Built an **AI CV Analyzer with an agentic redesign feature**: an agentic-AI system that parses a candidate’s CV, evaluates structure/content/keywords against target roles, and then autonomously **redesigns and rewrites** the resume — restructuring sections, improving phrasing/impact statements, optimizing for ATS keyword matching, and generating an improved, better-formatted version. Multi-step agent flow: extract → analyze/score → suggest → regenerate the redesigned CV.
- **Code-Carvan — 24-hour Hackathon (Participant, team of 4).** Built an **AI Disaster Alert & Prediction System**: ingests environmental/weather/historical signals to predict and forecast disaster risk (e.g., floods/earthquakes/storms), classifies severity, and pushes **real-time alerts** to users in affected zones with actionable safety guidance. Combines ML prediction with a real-time alerting/notification layer and a dashboard for monitoring risk levels.
- **Web Builders Arena — 6-hour Hackathon (Solo, First Runner-up).** Independently designed & built a full-stack web app using AI tooling (Antigravity, Claude, etc.) within six hours.

### Experience
- **Java Training** (Jan–May): Completed professional Java training. Skills: Core Java, OOP, Exception Handling, Collections, File Handling.
- **Data Structures & Algorithms Training** (8 weeks): Arrays, Linked Lists, Trees, Graphs, Dynamic Programming, Recursion.

### Certifications
- Java Training Certificate
- DSA Training Certificate
- Hackathon Winner Certificate — Geekverse
- First Runner-up Certificate — Web Builders Arena

### Achievements
- 🏆 1st Place at Geekverse Hackathon
- 💻 Participated in multiple hackathons
- 🤖 Built multiple AI-powered applications
- 📚 Continuously learning modern AI technologies

### Areas of Interest
Artificial Intelligence, Machine Learning, Agentic AI, Java Backend Development, Full Stack Development, Cloud Computing, AI Automation, Software Engineering.

### Current Learning
LangChain, LangGraph, Spring Boot, Docker, MongoDB, System Design, MLOps, more about AI Agents.

### Career Objective
Seeking opportunities as AI Engineer, Machine Learning Engineer, Java Backend Developer, Full Stack Developer, or Software Engineer — to build scalable AI-powered applications, contribute to impactful products, and grow continuously as an engineer.

---

## 7. Quality / Acceptance Checklist
- [ ] `npm install && npm run build` passes (no type errors).
- [ ] SSR-safe 3D (Canvas dynamically imported, `ssr:false`).
- [ ] All sections present with verbatim content above.
- [ ] Responsive (mobile → desktop); orb degrades gracefully on small/low-power devices.
- [ ] `prefers-reduced-motion` respected.
- [ ] All external links open in new tab with rel=noopener.
- [ ] Resume button → /resume.pdf (placeholder until user uploads).
- [ ] Vercel-ready (no GitLab CI files).
- [ ] SEO metadata + OG tags.

---

## 8. Notes / Decisions
- Backend-free by design → trivial Vercel deploy.
- “AI orb” is visual/animated (shader), not a live LLM, to keep it $0 and dependency-free. (A live chatbot can be a future enhancement.)
- Single content file (`src/data/content.ts`) so the user can edit everything without touching components.
