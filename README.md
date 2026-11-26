# Lovejeet Singh — Portfolio

A premium, highly interactive personal portfolio website showcasing software engineering projects, skills, and achievements. Built with an emphasis on performance, aesthetic design, and fluid animations.

## ✨ Features

- **Dual-Mode Graphics Engine**: Defaults to an interactive zero-GPU **2D Orbital Observatory SVG** (`CelestialSvgBackdrop`) for instant load and battery efficiency, with one-click switching to the full **3D Cosmic WebGL** scene powered by Three.js and React Three Fiber.
- **Cinematic Animations**: Complex scroll-scrubbed choreography, text scrambles, and parallax effects using a seamless combination of GSAP and Framer Motion.
- **High-Performance Rendering**: GPU-accelerated graphics with `will-change`, CSS `contain` properties, and `content-visibility` optimizations to maintain a strict 60fps even with heavy visual effects.
- **Fully Responsive**: Tailored layouts that adapt seamlessly from mobile devices to ultra-wide desktop monitors.
- **Accessible & Adaptive**: Respects `prefers-reduced-motion` settings automatically, providing simplified fallback animations for accessibility.

## 🛠️ Tech Stack

This project is built using modern web development standards and cutting-edge libraries:

**Core**
- [Next.js 14](https://nextjs.org/) (App Router)
- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)

**Styling & UI**
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)

**Animation & 3D**
- [Three.js](https://threejs.org/) / [React Three Fiber](https://docs.pmnd.rs/react-three-fiber/) / [Drei](https://github.com/pmndrs/drei)
- [GSAP](https://gsap.com/) (ScrollTrigger, core)
- [Framer Motion](https://www.framer.com/motion/)

**Backend / API**
- [Resend](https://resend.com/) (Email contact form processing)

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) (v18+) and npm/yarn installed.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/z-lovejeet/space-portfolio.git
   cd space-portfolio
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env.local` file in the root directory and add any required keys (e.g., for Resend):
   ```env
   RESEND_API_KEY=your_api_key_here
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## 📁 Project Structure

```text
├── src/
│   ├── app/                # Next.js App Router (pages, layout, globals.css)
│   ├── components/
│   │   ├── layout/         # Shell components (Navbar, Background, Loader)
│   │   ├── sections/       # Primary page sections (Hero, About, Projects, etc.)
│   │   ├── three/          # WebGL & R3F components (SceneCanvas)
│   │   └── ui/             # Reusable UI elements (Buttons, Reveal wrappers)
│   ├── data/               # Static content (projects, skills, achievements)
│   ├── hooks/              # Custom React hooks (useGSAP, useReducedMotion)
│   └── lib/                # Utilities and configurations (GSAP config, Store)
```

## ⚡ Performance Optimizations

This portfolio incorporates advanced frontend performance tuning to ensure smooth rendering:

- **GPU Layer Promotion**: Floating elements and nebula orbs use `will-change: transform` and `translateZ(0)` to prevent main-thread layout thrashing.
- **Paint Containment**: Heavy blur effects (`filter: blur`) are isolated using `contain: strict` to prevent costly full-page recalculations.
- **Content Visibility**: Off-screen sections utilize `content-visibility: auto` to defer rendering and dramatically reduce initial load times.
- **Optimized Assets**: Next.js image optimization and efficient code-splitting across routes.

## 📄 License

Open-source under the MIT License.

---
*Designed & Built by Lovejeet Singh*
