# Lovejeet Singh — Portfolio

A premium, highly interactive personal portfolio website showcasing software engineering projects, skills, and achievements. Built with an emphasis on performance, aesthetic design, and fluid animations.

## ✨ Features

- **One lunar orbit, told through light (3D).** Scrolling moves through the Moon's phases section by section — crescent, first quarter, gibbous, full, waning — into a total eclipse with the solar corona (Hackathons), sunrise over the lunar limb (Honors) and an Earthrise finale (Contact), all from `src/lib/journey.ts`.
- **Real space, true black.** The sky is a real photograph of the whole sky, ESO's Milky Way panorama (ESO/S. Brunier, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), credited in the footer), graded to true black by `scripts/prepare-sky.mjs` (`npm run sky`, needs ffmpeg and cwebp, reads the original from `source-assets/eso0932a.jpg`).
- **Two modes.** The default 2D mode (always on phones) has no WebGL and no 3D models: an interactive SVG sky (separate desktop and phone compositions) around a native-resolution strip of the real Milky Way, with three parallax depths of stars, twinkling bright stars, floating asteroids, a satellite crossing, a meteor shower, and a shooting star wherever you click or tap empty space. The opt-in 3D mode (desktop) flies a lunar journey through the full photographed sky in Three.js / React Three Fiber: the sky seen through a wide lens so it stays sharp, scintillating stars, a slow drift and pointer lean, the Moon's phases, eclipse and Earthrise, a station and a satellite on close flybys and small debris drifting near the lens (scaled so the Moon reads as huge, nothing ever passes behind it), Earth, a meteor shower in clusters of one to three (click to launch one), a cinematic lens and a composed camera shot per section (`components/three`).
- **Framed around the words.** The 3D camera measures where each section's copy ends and keeps the Moon clear of it at any screen size, sliding it aside or pulling back rather than sitting under the text.
- **Motion with intent.** Smooth scrolling (Lenis), a 3D opening shot as a moonrise (close on the dark limb, the Sun breaking over it, then an arcing pull-back to the crescent), headings that rise word by word, staggered reveals, content that floats in zero gravity, an engineering journey whose cards swing in from depth, and an orbital cursor with a stardust trail. All of it switches off under `prefers-reduced-motion`.
- **Editorial typography.** Jost (a Futura revival — Futura is the typeface on the Apollo 11 lunar plaque) for display, IBM Plex Sans for reading.
- **Accessible by default.** WCAG AA contrast on every text token, visible keyboard focus, skip link, real `#section` anchors, screen-reader-friendly forms, and `prefers-reduced-motion` respected everywhere (the camera cuts instead of flies).

## 🛠️ Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router) · [React 19](https://react.dev/) · [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) · [Lucide Icons](https://lucide.dev/) · [Framer Motion](https://www.framer.com/motion/)
- [Three.js](https://threejs.org/) · [React Three Fiber 9](https://docs.pmnd.rs/react-three-fiber/) · [Drei 10](https://github.com/pmndrs/drei) · [postprocessing](https://github.com/pmndrs/postprocessing)
- [Resend](https://resend.com/) for the contact form (with honeypot, timing and rate-limit protection)

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) 20.9 or newer and npm installed.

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
   Create a `.env.local` file in the root directory:
   ```env
   # Required for the contact form
   RESEND_API_KEY=your_api_key_here
   CONTACT_EMAIL=where_messages_should_go@example.com

   # Optional
   # Sender once your domain is verified in Resend (default: Resend's shared test sender,
   # which only delivers to the Resend account's own address)
   CONTACT_FROM="Portfolio <hello@your-domain.com>"
   # Canonical site origin for share images, robots.txt and the sitemap.
   # On Vercel the production domain is detected automatically.
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## 📁 Project Structure

```text
src/
├── app/                 # App Router: layout, page, globals.css, API route, OG image, robots, sitemap
├── components/
│   ├── backdrop/        # 2D mode: the interactive SVG sky, reading scrim
│   ├── layout/          # Navbar, Footer, 3D loader, scroll tracker
│   ├── sections/        # Hero, About, Projects, Skills, Education, Hackathons, Honors, Contact
│   ├── three/           # 3D mode: Sun/light story, camera rig, Moon, Earth, stars, post-FX
│   └── ui/              # Section, Button, motion primitives, phase glyph, phase readout, cursor ring
├── data/content.ts      # All portfolio copy and data
├── hooks/               # useJourney (scroll → beat), useReducedMotion
└── lib/                 # journey.ts (phases, beats, text edges), meteor shower, intro, smooth scroll, store, site URL
```

## ⚡ Performance

- **Adaptive resolution, constant look**: the 3D renderer only scales its resolution with the measured frame rate; post-processing never switches off, so the colours never shift.
- **Lean 3D assets** (~7.5 MB, down from 17 MB): WebP textures sized to their on-screen size, Draco geometry, and meshes merged per material (the ISS goes from 131 draw calls to ~28).
- **Frugal 2D**: SVG and CSS animation only, one Milky Way image (about 180 KB on phones, 790 KB on desktop), and a parallax loop that runs only while you scroll or move the pointer.
- **No scroll-linked layout work** in the page itself; the backdrop carries all the motion.

## 📄 License

Open-source under the MIT License.

---
*Designed & Built by Lovejeet Singh*
