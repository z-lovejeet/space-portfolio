# MASTER REDESIGN PLAN — "Lunar Atelier" Space Cinematic Portfolio

> **Purpose of this document:** A phase-by-phase execution contract for redesigning
> Lovejeet Singh's portfolio from the current *gold/plum "Intelligence Atelier"* theme
> into a **premium, cinematic, deep-space experience** — a realistic-yet-stylized 3D moon,
> real starfields, zero-gravity floating, filmic lighting, and Apple-grade scroll storytelling.
>
> This plan is intentionally granular so execution across multiple sessions never drifts
> or hallucinates. **Each phase compiles, is visually verifiable, and is rollback-safe
> before the next begins.**

---

## ✅ PROGRESS STATUS — ALL 9 PHASES COMPLETE (last updated: 2026-07-07)

**Working dir:** `/Users/lovejeetsingh1/Documents/AI Portfolio/portfolio`
**CRITICAL:** Do **NOT** commit or push — the user handles all git/GitHub themselves.
**Verify each phase:** `npx tsc --noEmit` + `npx next build`; a quick dev probe is `next dev` then curl homepage.

### ✅ Phase 1 — Color System & Theme Tokens (DONE)
- NEW `src/theme/tokens.ts` — `SPACE` palette (single source of truth) + `withAlpha()`.
- `tailwind.config.ts` — new keys (`void/moon/star/rim/text`) from tokens; legacy keys (`gold/plum/dusk/violet/cream`) aliased to space values (remove in Phase 9).
- `src/app/globals.css` — body/glass/text-gradient/hairline/selection/scrollbar recolored.
- `src/components/three/constants.ts` — `COLORS` remapped to SPACE (same keys).
- `src/components/layout/Background.tsx` — deep-space nebula gradient + cool glows.

### ✅ Phase 2 — Moon (DONE, incl. user feedback rework)
- **Asset:** compressed `public/models/moon.glb` **21.55MB → 1.07MB**. Pipeline = gltf-transform **resize to 2048** THEN **draco** (order matters — draco last). 520k tris intact, texture 2048×1024. Original saved as `public/models/moon-original.glb` (**gitignored**) for rollback.
- Draco decoder self-hosted at `public/draco/`; loaded via `useGLTF(url, '/draco/')`.
- NEW `src/components/three/Moon.tsx`; `config.ts` has a `moon` block; `SceneCanvas` uses `Moon`.
- **DELETED** `AgentOrb.tsx` + `shaders/orbMaterial.ts`.
- **Feedback rework applied:** removed the fresnel rim-glow shell (user didn't like it) → replaced with real cinematic lighting = directional **sun key** whose terminator **sweeps with scroll** + cool **back rim-light**; surface set fully matte (roughness 1.0); **`antialias: true`** in SceneCanvas to fix crater shimmer. Moon `radius: 3.2` (user wanted bigger).

### ✅ Phase 3 — Starfield (DONE)
- NEW `src/components/three/shaders/starShader.ts` + `src/components/three/Starfield.tsx`; `config.ts` `stars` block; `SceneCanvas` uses `Starfield`.
- **DELETED** `Particles.tsx` + `shaders/particleShader.ts`.
- 5,200 desktop / 1,800 mobile points, spherical shell, twinkle + zero-g drift + depth-weighted mouse parallax + scroll fade; reduced-motion static. **`stars.size` tuned to 36** (user wanted bigger).

### ✅ Phase 4 — Cosmic Environment (DONE)
- NEW `src/components/three/CosmicField.tsx` — distant planet (sphere at [-16,7,-32]), 14 instanced drifting/tumbling low-poly asteroids, 5 soft additive nebula-dust planes (canvas radial-gradient texture). Deep -Z, scroll depth-push + fade, reduced-motion static.
- `config.ts` `cosmos` block added. `FogManager` in SceneCanvas retuned to void/blue (`#05060a`→`#0a0e1a`, near 12→16, far 48→60 so far cosmos isn't over-fogged).
- **DELETED** `EnvironmentNodes.tsx`. `SceneCanvas` uses `CosmicField`.

### ✅ Phase 5 — Cinematic Lighting + Post-Processing (DONE)
- Installed `@react-three/postprocessing@2.16.3` + `postprocessing@6.39.2` (R3F 8 compatible; used `--legacy-peer-deps` due to pre-existing eslint9/next16 peer conflict — unrelated).
- `Lighting.tsx` reworked: near-black ambient, cool starlight fill, dim blue rim; scroll cools/dims toward Contact. Removed `Environment preset="city"`. Retuned the SceneCanvas `<Environment>` Lightformers from violet/gold → cool blue/white.
- NEW `PostFX.tsx`: EffectComposer with **SMAA** (replaces disabled MSAA), **Bloom** (mipmapBlur, threshold 0.62), **ChromaticAberration** (tiny), **Vignette**, **Noise** film grain (overlay 0.32).
- Gating in `SceneCanvas`: `fxEnabled = perfOk && !prefersReducedMotion && !isMobile`. `PerformanceMonitor` now takes `setPerfOk` (drops FX on GPU decline). Canvas keeps `antialias:true` as fallback AA when FX off.
- Bundle: First Load 413kB → **490kB** (postprocessing lib, client-only). Build ✓.
- Gotcha fixed: v2.16.3 prop is `enableNormalPass` (default false), NOT `disableNormalPass` — just omit it.

### 🔧 Post-Phase-5 revisions (user feedback, DONE)
- **Nebula removed** — the soft dust sprites read as flat "planets" in a screenshot; deleted from CosmicField. Cosmos = **Earth + Moon + real asteroids** only.
- **Real asteroids added** — user dropped 5 GLBs in `public/models/asteroids/` (raw, now gitignored). Compressed each (resize 1024 → weld → simplify ratio 0.12 → Draco; the two PNG-heavy ones also WebP) into `public/models/asteroids/opt/` — **19MB → 2.9MB total**. NEW `AsteroidField.tsx` instances 5 types × 5 = 25 rocks (5 draw calls), normalized to unit radius, matte (emissive zeroed), tumble + drift, reduced-motion static.
- **Moon "moving spotlight" fixed** — removed the scroll-driven sun sweep; key light now stable upper-front (`[2,4,6]`), intensity 3.7→2.6. Bloom softened (intensity 1.15→0.9, threshold 0.5→0.68) so the matte moon glows gently instead of a harsh blooming blob; stars + Earth city-lights still bloom.
- **Perf:** DPR capped at 1.5 (SMAA handles AA) for constant 60fps; PerformanceMonitor incline→1.5, decline→1 + FX off.
- `screenshots/` gitignored.

### 🌌 Cosmos richness pass (user feedback, DONE)
- Asteroids reduced 25→**20** (`INSTANCES_PER_TYPE` 5→4).
- `Starfield.tsx` reworked into **4 layers**: tiny static (3600), medium twinkle (1400), large near+parallax+bloom (150), **Milky Way band** (2800, clustered along tilted great circle). Mobile ×0.4. Parallax weight from true distance (`aDepth`, global range 10–74).
- NEW `SpaceBackdrop.tsx` — inverted 90-radius sphere, unfogged, `depthWrite:false`, fbm shader painting: dark base + **Milky Way band haze** + **soft blue/purple nebula** + **cosmic dust** mottling. Plus 3 faint **galaxy** sprites (elliptical, additive). Purple `#7d5cff`, blue `SPACE.rim`, milkyway `#cdd8f0`.
- Mounted `<SpaceBackdrop/>` in SceneCanvas before the foreground group. Dark space fog (FogManager) retained.
- Raw ShaderMaterials aren't fogged, so stars + backdrop stay crisp; only moon/earth/asteroids fade into fog.

### 🔭 Visibility fixes (user: "fog too strong, stars/milkyway/galaxies invisible", DONE)
- **Root cause was camera far-plane clipping**, not just fog: Canvas camera `far` was 100, but the backdrop sphere (r90) and far stars (r74) sit ~40–100 units out in the view direction → clipped. Fixed: camera `far` 100 → **250**.
- Fog pushed way out: near 12→**30**, far 48/60 → **150/130** (gentle; only distant Earth/asteroids get slight haze now).
- Backdrop nebula/milkyway multipliers ~2–2.5× (nebula 0.55→1.15, mwHaze 0.14→0.38, mottle 0.05→0.14, dust 0.02→0.06). Galaxy opacities 0.10–0.16 → 0.26–0.38, slightly larger.
- Star sizes up: tiny 15→24, medium 30→36, large 66→72, milkyway band 14→22 (count 2800→3000).

### 🚀 Rich cosmos + dynamic elements (user feedback, DONE)
- Removed the fbm nebula/dust "clouds" (user saw them as fog) → `SpaceBackdrop.tsx` is now a clean dark gradient sphere only. The grey haze was actually (a) backdrop double-inversion bug (`scale={[-1,1,1]}` + `BackSide` cancelled → invisible → DOM Background showed through; fixed to BackSide only, depthTest false, renderOrder -100) and (b) the brightened nebula once it rendered.
- **Fog fully removed** (deleted FogManager) per user. Camera far 100→**250** (was clipping backdrop r90 / far stars). Hero DOM glow recolored violet→blue.
- Star counts up: tiny 7000, medium 3000, large 320, milkyway band 6000.
- NEW `Galaxies.tsx` — 4 distinct faint galaxy sprites (canvas texture: elliptical halo + spiral hint + bright core), depthTest false, additive.
- NEW `ShootingStars.tsx` — pool of 34 additive gradient streaks; spawns 1–3 normally, **meteor showers** (8–16 parallel from a radiant) occasionally & more often while scrolling (tracks scrollProgress velocity); reduced-motion off.
- NEW `Comets.tsx` — 2-comet pool, glowing sprite head + long tapering tail (trails opposite motion), slow cross every ~18–36s (more while scrolling).
- NEW `Debris.tsx` — 60 instanced tiny matte rock fragments (tiny asteroids + space debris), drift + tumble.
- NEW `Spacecraft.tsx` — **ISS** (compressed 44.5MB→**4.42MB** via resize 1024 + WebP + Draco → `public/models/spacestation/opt/ISS.glb`) near Earth clearly visible + slow spin/bob; **satellite** (`satellite.glb`, 323KB, already draco) orbiting Earth; **probe** (satellite clone) slow pass. Raw ISS + spaced-name satellite gitignored.
- AsteroidField kept at 20. All new dynamic components mounted in SceneCanvas. Bundle First Load ~493kB.

### 🛰️ Dynamic-elements polish (user feedback, DONE)
- **Shooting stars + comets rewritten as camera-facing sprites** (were flat 3D planes → "fake/cheap"). Sprites use `material.rotation` (screen-space) aligned to motion so they never flatten. Shooting stars now fall on clean **diagonals** (top-L→bottom-R or top-R→bottom-L), thin tapering streak + bright head texture. Comets: single soft sprite (coma head + long fanned tail), slower/subtler.
- **Spacecraft shrunk + repositioned** so they don't cover Earth: ISS size 8→**3.4** at `[-3,12,-24]` (upper area, clear of Earth's disc); satellite 2.4→**1.3**; probe 1.7→**0.9**.
- **Perf:** re-compressed with simplification — ISS 247k→**155k** tris (3.7MB), satellite 132k→**37k** tris (167KB, used ×2 for orbit+probe). Sprites are far cheaper than the old plane-mesh streaks.
- **ShootingStars + Comets REMOVED** (deleted files) — user found them not realistic enough; pending a better approach (GPU trail / persistent-train particles / near-static soft comet). Spacecraft visibility bug fixed: ISS was at y=12 (above top of frame at scroll 0 → only appeared on scroll); moved to `[-4,8,-24]` bob-baseline 8, probe y→9, and `frustumCulled=false` on all spacecraft meshes as a safety net.

### ✨ Cinematic ambient pass (user feedback + reference image, DONE)
- **Star flicker fixed**: added `gl_PointSize = max(size, 1.6*pixelRatio)` floor in `starShader.ts` (tiny far stars were sub-pixel → shimmer); zeroed drift on the static tiny/milkyway layers.
- **Density boosted** to match reference: tiny 12000, medium 4200, large 380, milkyway 9000. Galaxies 4→7 (added faint blue mid-field clusters).
- NEW `Sun.tsx` — bright HDR core (toneMapped:false) at upper-left `[-30,18,-56]` + soft additive halo; passed to PostFX via `onReady`/state.
- **GodRays** added to `PostFX.tsx` (volumetric light shafts from the sun); PostFX now takes `sun` prop.
- **HDR tone mapping**: Canvas `toneMapping: ACESFilmicToneMapping`; subtle scroll-driven **exposure animation** in CSSVariableSyncer (1.08→~0.92, gentle breathing).
- NEW `SpaceDust.tsx` — 480 fine near-camera additive motes, slow drift + collective twinkle (space dust / sparkles).
- **Lighting aligned to the sun**: Earth `sunDir` → `(-0.62,0.4,0.35)`, Moon key light → `[-5,5,6]` (both lit from the upper-left sun side).
- Bundle First Load ~494kB. GodRays gated with the rest of PostFX (off on reduced-motion/low-perf/mobile).
- Lens flare = sun halo sprite + bloom + godrays (no separate flare-ghost pass yet). Camera-exposure changes = the exposure animation.

### 🌌 Sun removed + star-galaxies (user feedback, DONE)
- **Sun mesh + GodRays REMOVED** (deleted `Sun.tsx`, dropped GodRays from PostFX, removed `sun` prop/state). Only directional "sunlight" remains. Kept HDR tone mapping + exposure animation + SpaceDust + bloom.
- **Sunlight now from the RIGHT-front** so ~25% (left edge) of Moon & Earth is in night: Earth `sunDir` → `(0.82,0.16,0.5)`; Moon key light → `[7,2.5,5]`, back rim-fill lowered 1.1→0.55 so the shadow reads as real terminator.
- **Galaxies rebuilt from real STARS** (`Galaxies.tsx` fully rewritten): 4 spiral point-cloud galaxies (2–3 arms), bright pale-lilac core fading **purple/magenta → blue** arms, using the shared star shader (no flicker), slow rotation. Removed the cheap sprite galaxies.
- **Star counts rebalanced**: tiny 8500, medium 3200, large 300, milkyway 4200 (band was overpowering at 9000).

### 🌍🌑 Night side 30% + hero galaxy (user feedback, DONE)
- Earth night → **~30%**: `sunDir` `(0.86,0.14,0.42)`, terminator smoothstep `(0.02,0.34)`, night city-lights texture boosted ×2.0 so the dark side clearly shows the night map.
- Moon dark side → **~30%** & genuinely dark: key light `[8,2,3.5]`, back rim fill 0.55→**0.28**, `envMapIntensity` 0.25→**0.12**.
- Galaxies: added a **large hero galaxy** deep in background (`pos [8,22,-140]`, scale 58, 13000 stars, radiusPow 2.4 + coreScale 2.0 for a bright dense nucleus that blooms) + 2 smaller ones. Behind everything (far z), star-based (no sprites).
- **PENDING:** user referenced a galaxy screenshot ("Screenshot 2026-07-05 at 1.16.05 AM") NOT in screenshots/ and NOT attached to messages — still can't see it. Asked them to drag the image directly into chat.

### 🔆 Consistent brightness + 35% night + gold galaxy (user feedback, DONE)
- **Brightness/bloom now constant across scroll** (user: hero bloom disappeared on scroll). Flattened all scroll-based dimming: `Lighting.tsx` `scrollVal=0`, exposure constant 1.08 (+ tiny breathing), removed `uScroll` fade from starShader (alpha + size) and backdrop.
- Earth night → **35%** + clearly visible: `sunDir (0.92,0.12,0.32)`, terminator `smoothstep(0.05,0.36)`, night city-lights ×3.4 with warm tint.
- Moon dark → **35%**: key light `[8.5,1.8,2.8]`.
- Galaxy palette changed to **purple / white / gold / magenta** (added GOLD, warm-gold nucleus, removed blue), arms dim into black at edges. Hero galaxy enlarged: `pos [6,15,-122]`, scale 56, **20000 stars**, ~60-70% background coverage, radiusPow 2.2 + coreScale 2.3.

### 💜 Purple accent + spacecraft orbits + quality (user feedback, DONE)
- **Accent → purple**: `SPACE.rim` `#5b8dd6`→**`#8b6fe0`**, `rimHi` →**`#b79bff`** (propagates to glass/nav/links/moon rim light). Backdrop subtly purple-tinted (`#0c0918`). Hero glow → purple, moved left. Earth atmosphere kept realistic blue (`#88b4ff`, hardcoded, not token).
- **Satellite** now orbits Earth in the **screen plane** (radius 7, always in front) → circles without overlapping. **ISS** does a slow small **arc** near Earth (radius 10, `sin(t*0.05)*0.5`) — moves a little, never much, clear of the disc.
- **ISS shimmer fixed**: matte materials in `normalize()` (roughness≥0.6, metalness≤0.4, envMapIntensity 0.35, map anisotropy 8) + DPR bump.
- **Quality**: DPR start 1.5→**1.75**, incline→**2**, decline→1.25. PostFX cleaner: grain 0.3→0.2, CA 0.0006→0.0004, vignette 0.72→0.68.
- Earth night pushed to a clearer **~35%**: `sunDir (0.97,0.1,0.22)`, terminator `smoothstep(0.1,0.44)`.

### 🌌 Milky Way texture + collisions + top-right sun (user feedback, DONE)
- User finally provided the galaxy ref (`screenshots/galaxy.png` = Milky Way band panorama). Copied to `public/textures/galaxy/milkyway.png`; NEW `MilkyWay.tsx` maps it on a large plane (`W112`, `pos [4,13,-108]`, additive, faint violet tint) behind everything. **Deleted procedural `Galaxies.tsx`**; reduced Starfield milkyway-band layer 4200→1500.
- **Hero glow removed** (reverted the odd hero-only colour shift on scroll).
- **No collisions**: satellite/ISS are concentric rings around Earth (done earlier); asteroids + debris now exclude a sphere around Earth (`AsteroidField` CLEAR=17, `Debris` 13) so nothing overlaps the Earth/spacecraft cluster.
- **Earth glowing ring reduced** to a thin authentic limb (fres pow 4.5, `0.04 + limbLit*0.2`).
- **Sun moved to TOP-RIGHT** (both Earth + Moon): Earth `sunDir (0.62,0.6,0.34)` → normalized ≈ **(0.67, 0.65, 0.37)**; Moon key light `[6.5,6,4]`. Night side = bottom-left ~35%. **Reported angle to user: ~44° above horizontal (screen plane), tilted ~21° toward camera.**

### 🌌 Milky Way blend + earth night lights (user feedback, DONE)
- **MilkyWay rectangle now invisible**: rewrote with a ShaderMaterial that feathers the plane edges to 0 (`smoothstep(0,uFeather,d)`, uFeather 0.32) over additive blend → seamless, no visible image boundary. **+18% bigger** (W112→132), **moved lower** (y13→8).
- **Fake asteroids removed**: deleted `Debris.tsx` (procedural icosahedron bits) + unmounted. Real `AsteroidField` models remain.
- **Earth night lights** reworked: warm amber city glow ×4.6 (from a city-light mask) + faint blue earthshine base so the whole night side reads pretty (not black over oceans). Blooms nicely.

### 🌫️ Earth night "fog" fix + probe removal (user feedback, DONE)
- The "fog over the 35% night area" was the **cloud layer** rendering faint grey on the dark side. Fixed: cloud shader now gates by sun angle (`dayMask = smoothstep(0,0.4,sun)`) → **clouds are invisible on the night side**, revealing the dark Earth + city lights. Earthshine base lowered to `(0.012,0.02,0.04)`.
- **Removed the passing probe** (the extra satellite crossing right→left). Only ISS + the orbiting satellite remain.

### 🌍 Clean Earth day/night + MilkyWay depth + twinkle (user feedback, DONE)
- Earth surface simplified to a **clean day/night split**: 65% = day (blue-marble) texture lit, 35% = the **actual night texture** (city lights) ×1.5, clean terminator `smoothstep(0.04,0.34)`. Removed the earthshine/city-mask complexity that wasn't reading. Added a **thin but visible blue atmospheric limb** (`vec3(0.35,0.56,1.0) * fres^3.2 * (0.35 + limbLit*0.75)`).
- **MilkyWay `depthTest: false → true`** — was drawing over opaque objects (ISS/satellite/asteroids "passing through" it); now closer objects correctly occlude it.
- Starfield **milkyway band**: twinkle ON, count 1500→3200, size 18→26, brighter → living/shining stars over the band.
- NOTE: user's reference images keep uploading as blank PNG placeholder icons — worked from text descriptions throughout.

### ✅ Phase 6 — Camera Choreography & Scroll Narrative (DONE)
- `CameraRig.tsx` fully rewritten: choreographed 7-beat CatmullRom **position path** + separate **look-at path** (directs the eye) + per-beat **FOV** (`[40,38,36,35,33,34,52]`) + subtle **dutch roll** + idle sway + mouse parallax, all heavy-damped. Shot list in the file header.
- **Earthrise finale**: over scroll 0.82→1.0 the Moon descends large into the lower frame (`Moon.tsx` anchor lerps to `[0,-5,-0.5]`), Earth flies up into the sky (`CosmicField` earthRef → `[-1.5,6,-16]`), camera lifts + widens (FOV 52) to reveal them together. Asteroids recede clear.
- Earth now wrapped in a moving group; **live Earth position published to `globalState.earthPos`** so ISS + satellite orbit it wherever it goes (Spacecraft reads it each frame).
- `InteractionController` scene-shift **neutralized** (camera rig owns all motion now; finale uses absolute world positions).
- **Moon re-compressed to 4K texture** (2K→4K, 7.12MB) for crisp close-ups; MilkyWay anisotropy 8→16 + mipmaps.

### 🎬 Phase 6 finale rework — "camera on the moon" close-up (user feedback, DONE)
Iterated the ending to match the user's reference (`screenshots/ChatGPT Image Jul 5, 2026, 09_46_21 PM.png` = Earthrise seen from the lunar surface — moon foreground/dome across the bottom, Earth a full disc up in the sky).
- **Final composition**: close-up **half-moon dome** fills the bottom of the frame (its rounded top half visible, bottom half off-screen); **Earth full disc up in front/above**. `Moon.tsx` finale: pos lerps to `[0,-11.5,-7]`, **scale 4.2** (radius ≈13.4). `CosmicField` Earth finale → `[-1.0,5.4,-13]`. Camera final POS `[0,0.6,9.0]`, LOOK `[-0.4,2.0,-13]`, FOV 55.
- **BUG FIXED — camera was inside the moon**: earlier attempts scaled the moon so large (radius >13 at scale 9) that its surface passed the camera (~9u away) → camera ended up *inside* the sphere and the moon "disappeared". Fix: keep moon **center in front of** the camera (`z −7`, negative) at a safe distance so radius < center-distance (~16u) → camera stays outside; the dome reads as a close half-moon.
- **Constant camera speed across the whole scroll** (user: "camera sped up from the hackathon section on"). Two causes fixed: (1) `CameraRig` now samples the path with **`getPointAt`** (arc-length parameterized) instead of `getPoint`, so every unit of scroll = equal world-space distance (the long final segment no longer races). (2) The moon+Earth finale window widened from the last **18%** (`smoothstep 0.82→1.0`) to the last **~45%** (`smoothstep 0.55→1.0`) in **both** `Moon.tsx` and `CosmicField.tsx` so the reveal eases in at the same steady pace instead of lurching at the hackathon beat.
- Verified: `tsc` clean, `next build` ✓ (First Load ~492kB).
- **Finale tunables** (for future nudges): moon `y −11.5`/`z −7`/scale `4.2` (Moon.tsx — keep radius <~16 so camera doesn't clip inside); Earth `[-1.0,5.4,-13]` (CosmicField.tsx); camera LOOK `[-0.4,2.0,-13]`/FOV 55 (CameraRig.tsx); finale-start `0.55` in the two `smoothstep`s.

### ✅ Phase 7 — DOM Re-skin & Typography (DONE)
- **Display font → Instrument Serif** (user pick over Space Grotesk / keeping Fraunces). Added `Instrument_Serif` in `layout.tsx` as `--font-instrument` (single 400 weight — its thin/thick contrast carries the cinematic feel; no bold available). NEW tailwind family **`display`** → `var(--font-instrument)`. Fraunces (`serif`) kept for now; Inter (`sans`) + JetBrains (`mono`) unchanged.
- **Hero** (`Hero.tsx`): name → `font-display` (dropped `font-semibold` — Instrument is 400-only), `leading-[1.05]`, `text-gradient`; eyebrow dot + label → purple (`bg-rim`, `text-rim-hi`); hover glow → rim violet. Semantic classes (`text-text`). CTA labels unchanged.
- **Navbar**: logo → `font-display text-2xl`; active pill `bg-rim` + `text-void`; links `text-text/65`; Resume btn `border-rim/40 text-rim-hi hover:bg-rim hover:text-void`; mobile menu recolored.
- **Footer**: name `font-display`, border/icons/tagline → `rim`/`text` semantic classes.
- **Loader**: space boot sequence (`ESTABLISHING UPLINK`, `RENDERING LUNAR SURFACE`, `IGNITING STARFIELD`, `CALIBRATING CAMERA RIG`, `MAPPING EARTH TERMINATOR`, `DEPLOYING SPACECRAFT`, `ENTERING ORBIT…`); bg `#160b1c`→void `#05060a`; **fixed invalid classes** `text-theme-gold`/`bg-theme-gold`→`rim` + `font-jetbrains`→`font-mono` (both were undefined no-ops).
- **globals.css**: aligned remaining **blue leftovers → purple rim** — `.glass` border/shadow `rgba(91,141,214)`→`rgba(139,111,224)`, `.glass-hover` `rgba(143,184,255)`→`rgba(183,155,255)`, `.text-gradient` mid-stop `#8fb8ff`→`#b79bff` (rimHi), `::selection` + scrollbar-hover + `--accent` → `#8b6fe0`.
- Verified: `tsc` clean, `next build` ✓. All P7 files clean of legacy/invalid classes.

### ✅ Phase 7.5 — Hero redesign (user feedback, DONE)
Rebuilt `Hero.tsx` from a static text stack into a cinematic "mission-control" hero: layered pointer-parallax (name/HUD/glow at different rates, spring-smoothed), masked line-reveal entrance, breathing violet bloom (radial-masked so no clipped seam vs next section — the old `overflow-hidden` on the section caused a visible line), live IST clock, animated **role rotator** (AI Engineer → ML Engineer → Software Developer), draw-in hairline, "Open to opportunities" status chip, animated scroll cue. **Whole hero column floats as one synced unit** (`animate-float-up`, 6s) matching other sections. Name = **Fraunces** (`font-serif`) editorial wordmark (dropped Instrument Serif for the name — too "AI-generated"), two-line: "Lovejeet" silver gradient + "*Singh.*" italic lilac gradient, ~15% smaller. **Descender clip (j/g) permanently fixed** by removing `overflow-hidden` from the name entirely (slide+fade reveal instead of mask-wipe). Removed the "SYSTEM_BOOT" eyebrow per user. Instrument Serif still wired + used for nav/footer logo.

### ✅ Phase 8 — Section Re-skin & Class Migration (DONE)
- **Root problem found & fixed:** the 7 sections were riddled with **undefined** Tailwind classes — `theme-gold` (95×), `theme-white` (59×), `font-jetbrains` (29×), `font-fraunces` (13×), plus gold hex/rgba — none of which were defined in the config, so headings rendered in fallback **Inter (not serif)** with **no accent colors**. This was a big cause of the "dull/flat" feel. Migrated ALL of them to real space tokens via ordered perl sweep across `sections/*.tsx` + `ui/*.tsx`: `theme-gold→rim`, `theme-white→text`, `font-jetbrains→font-mono`, `font-fraunces→font-serif`, `plum-*→void`, `violet-glow→rim`, gold `#e8b25c`/`rgba(232,178,92)`→`#8b6fe0`/`rgba(139,111,224)`, `rgba(168,85,247)`→rim purple, `border/text/bg-gold→-rim`, `text-cream→text-text`.
- Section **headings** now render in real Fraunces `text-text` with italic accent sub-words (mix of `text-rim/80` purple + `text-text/50` muted) — the intended editorial look, previously invisible.
- Shared **UI recolored**: `SectionHeading` (eyebrow `text-rim-hi/80`, divider `via-rim`), `Pill` (`border-rim`, learning badge `text-rim-hi`), `MagneticButton` (primary `bg-rim text-void` + purple glow, ghost `border-rim`). These cascade to every section.
- Existing per-section float/drift + 3D spotlight cards (About SYS_SPECS, Skills constellation, etc.) kept — they now animate in purple.
- Verified: **zero** undefined legacy classes remain in `src/` (only the legit `--font-*` variable defs in `layout.tsx`). `tsc` clean, `next build` ✓.

### ✅ Phase 8 (proper) — Section Headings & Scroll Motion Polish (DONE)
The aesthetic re-skin the plan actually specified (the earlier "Phase 8" entry was really the class-migration groundwork — kept, it enabled this).
- **NEW `ui/SectionEyebrow.tsx`** — space-themed story-spine "chapter marker" eyebrow (`// 001 — ORIGIN` style), mono, with a draw-in hairline beside it, `align` left/center/right, reduced-motion safe. Added to all 7 sections with the story spine: **001 Origin** (About), **002 The Work** (Projects), **003 Capabilities** (Skills), **004 Trajectory** (Education), **005 Arena** (Hackathons — inline, shares the animated tunnel title wrapper), **006 Milestones** (Achievements), **007 Uplink** (Contact).
- **`ui/Reveal.tsx`** refined: soft slide + fade + **micro-blur** (`blur(8px)→0`), cinematic easing `[0.16,1,0.3,1]`, duration 0.85, now **reduced-motion aware** (opacity-only fallback).
- **`ui/GlassCard.tsx`**: added optional `float`/`floatDelay` (zero-g `animate-float-up`, 7s) + inner top highlight via `.glass`.
- **`ui/SectionHeading.tsx`**: now renders `SectionEyebrow` when given `index`+`eyebrow`.
- **`globals.css`**: float utilities given a default 7s duration + **reduced-motion pause**; `.glass` got an `inset 0 1px 0 rgba(255,255,255,.06)` top-edge highlight for a more premium glass.
- Fixed last hardcoded `text-white` heading (Projects card `h3`) → `text-text`.
- **Content 100% untouched** — `content.ts` never edited (only presentation/wrappers/eyebrow strings). `tsc` clean, `next build` ✓ (First Load 492kB).

### ✅ Phase 9 — Perf, Accessibility, Cross-Device, Cleanup, Ship (DONE) — 🎉 REDESIGN COMPLETE
- **Legacy Tailwind aliases removed**: deleted `plum/dusk/gold/violet/cream` from `tailwind.config.ts` (confirmed **0** utility-class usages remained after P7/P8 migration). Only the semantic `void/moon/star/rim/text` palette remains. Build verified — nothing broke.
- **Dead code trimmed**: `three/config.ts` reduced to just the `moon` block (the `camera/particles/stars/cosmos/orb/material` blocks all had 0 usages — leftovers from the pre-redesign orb scene).
- **Repo hygiene**: deleted unimported `test.css` (48KB) and all `.DS_Store` files. `.gitignore` already covers `.DS_Store`, `moon-original.glb`, screenshots, raw asteroid/spacecraft sources.
- **WebGL fallback**: `SceneCanvas` now probes for WebGL on mount (`detectWebGL()`); if unavailable it renders nothing and the DOM `<Background/>` deep-space gradient shows through → site stays beautiful/usable instead of blanking on a failed context.
- **Metadata/SEO**: added `metadataBase` (fixes OG image URL resolution) + `siteName`; moved `themeColor`/`colorScheme:dark` into the proper Next 14 `viewport` export.
- **Perf/a11y audit (verified, already solid)**: mobile scales star counts ×0.4; `PerformanceMonitor` adapts DPR 1.25↔2 and drops the post-FX stack on weak GPUs; two reduced-motion guards in `globals.css` (global animation killer + the P8 float-pause); all autonomous 3D motion (spin/drift/twinkle/sway/SunRays shimmer) checks `useReducedMotion`; scroll-driven motion (camera/finale) is user-controlled so fine under RM.
- Verified: `tsc` clean, `next build` ✓ (First Load 495kB), no metadata warnings.
- **Optional/not done** (cosmetic, needs user assets): favicon/app icon, OG share image, real `resume.pdf` (currently `/resume.pdf` placeholder), robots/sitemap. `metadataBase` URL `https://lovejeet.dev` is a placeholder — update to the real deploy domain.

### (archived) NEXT pointer — all 9 phases complete
Perf pass (DPR/FX gating/counts on real mobile, target 60fps), full reduced-motion audit, WebGL fallback, remove temporary Tailwind legacy aliases (`plum/dusk/gold/violet/cream` in `tailwind.config.ts`) now that all usages are migrated, delete dead `orb`/`particles`/`material` blocks in `config.ts`, repo hygiene (test.css/.DS_Store, gitignore moon-original.glb), optional favicon/OG/resume.
Note: the legacy color aliases in `tailwind.config.ts` are now UNUSED by sections/ui — safe to remove in P9 (double-check `three/` + `layout/` first).
Tunables the user may want after seeing bloom: Bloom `intensity`/`luminanceThreshold`, grain `opacity`, vignette `darkness`; Earth city-lights brightness now that bloom is on.

**Gotchas for next session:**
- gltf-transform via `npx --yes @gltf-transform/cli@4.4.1`. Node v24 present.
- `resize` decodes draco (lossy warning) — always resize *before* draco.
- Phase 5 postprocessing (`@react-three/postprocessing`) disables Canvas MSAA → add SMAA/TAA pass there or shimmer returns.
- Some pre-existing invalid `theme-*` Tailwind classes exist in `Loader.tsx`/`Contact.tsx` (e.g. `text-theme-gold`) — not defined; handled during Phase 7/8 reskin.

---

## 0. Locked Decisions (do not re-litigate)

| Decision | Choice |
|---|---|
| **Color theme** | Deep Space + Moon Silver — near-black void, silver-white moon, icy starlight, cool blue rim |
| **Post-processing** | Full cinematic: Bloom + Vignette + Film Grain (+ subtle chromatic aberration), adaptive-gated for low-power/reduced-motion |
| **Scope** | Ambitious but phased-safe — full narrative, delivered in small verifiable steps |
| **Moon asset** | Compress via Draco (20.5MB → ~4MB, visually lossless). Keep original as backup. |
| **Moon look** | Realistic (real PBR + 520k-poly crater relief) **+** slight stylization (fresnel rim glow, cinematic lighting) |
| **Preloader** | Keep the boot-sequence loader, re-themed to space |
| **Execution** | Only after user approval of this plan |

### Reference palette (single source of truth — Phase 1 creates the token file)
```
VOID_0    #05060a   page base / deepest space
VOID_1    #0a0e1a   gradient mid
VOID_2    #10182e   nebula hint (very subtle)
MOON      #d8dce3   silver-white moon albedo tint
MOON_LO   #6b7280   moon shadow / terminator
STAR      #eaf2ff   icy white starlight
STAR_DIM  #9fb2d4   distant blue stars
RIM       #5b8dd6   cool cyan-blue rim / accent glow
RIM_HI    #8fb8ff   brighter accent for hover/active
TEXT      #eef2fb   primary text on void
TEXT_DIM  rgba(238,242,251,0.6)  secondary text
```
> Accent replaces every current `gold (#e8b25c)` / `violet (#a06bff)` usage.

---

## 1. Guardrails — What MUST NOT Change

**Content is frozen.** Do NOT edit the *data* in these — only their presentation may be re-skinned:
- `src/data/content.ts` — all project/hackathon/skill/education/about **text and facts** stay exactly as-is.
  - *Exception (allowed):* `site.bootLine`, `site.headline`, section-title strings, and `navLinks` **labels** may be re-themed. `resumeUrl` and factual data stay.
- The **section components' body content** (`About`, `Projects`, `Skills`, `Education`, `Hackathons`, `Achievements`, `Contact`) — their information architecture and copy stay. Only headings, colors, motion, and wrappers change.
- `src/app/api/contact/route.ts` — untouched (out of redesign scope).

**Architecture to PRESERVE (it's good — reuse it):**
- `src/lib/store.ts` `globalState` mutable-object pattern (60fps reads in `useFrame`). Keep and extend.
- `src/components/layout/ScrollTracker.tsx` (framer scroll → globalState). Keep.
- The `CameraRig` CatmullRom flight-path approach. Refine, don't replace.
- The shader-injection + `useFrame` damping patterns. Reuse the style.
- `dynamic(() => import(SceneCanvas), { ssr:false })` in `page.tsx`. Keep.
- Reduced-motion respect via `useReducedMotion` in every animated component.

**Coding conventions:**
- Match existing style: `'use client'` where needed, `easing.damp*` from `maath`, typed refs, `useMemo` for allocations, cached vectors in `useFrame` (no per-frame `new`).
- Every new `useFrame` reads scroll from `globalState.scrollProgress`, clamps `0..1`.
- No new per-frame allocations. No blocking main thread.

---

## 2. Naming / Story Spine (the narrative the scroll tells)

The scroll is a **journey from deep space toward the moon**:

| Scroll | Section | Moon / Camera beat | Feeling |
|---|---|---|---|
| 0.0 | Hero | Moon distant, right side, slow rotation, stars dense | Arrival / awe |
| ~0.15 | About | Camera drifts, moon grows subtly | Curiosity |
| ~0.35 | Projects | Moon centered-ish, rim glow strengthens | Exploration |
| ~0.55 | Skills / Education | Parallax debris passes, camera dips | Depth / mastery |
| ~0.75 | Hackathons / Achievements | Moon close, cratered detail, bloom peaks | Confidence |
| 1.0 | Contact | Moon large & serene, stars calm, grain settles | Quiet / invitation |

Section titles get space-themed framing (tunable in Phase 7), e.g. mono eyebrow labels like
`// 001 — ORIGIN`, `// 002 — THE WORK`, kept subtle and premium (not cheesy sci-fi).

---

## 3. Dependencies to Add

| Package | Why | Phase |
|---|---|---|
| `@react-three/postprocessing` + `postprocessing` | Bloom, Vignette, Noise, CA | Phase 5 |
| `three-stdlib` (already transitively via drei) | DRACOLoader | Phase 2 (verify, no install likely needed) |
| Dev-only, one-time: `@gltf-transform/cli` (via `npx`) | Compress moon.glb | Phase 2 (not a runtime dep) |

Draco **decoder** files are served from a CDN or `public/draco/` — decided in Phase 2.
No other runtime deps. Framer Motion, drei, three, maath already present.

---

## 4. Execution Phases

> Legend per phase: **Goal · Files (new/changed/removed) · Notes · Verify · Rollback**

### PHASE 1 — Color System & Theme Tokens (foundation)
**Goal:** Centralize the new Deep-Space palette so every later phase reads one source. No 3D swaps yet — just recolor the existing scene so we see the palette live.

- **New:** `src/theme/tokens.ts` — exports `SPACE` palette (hex + THREE.Color variants) used by both DOM and WebGL. Single source of truth.
- **Changed:**
  - `tailwind.config.ts` — replace `plum/dusk/gold/violet/cream` with space tokens (`void`, `moon`, `star`, `rim`, `text`). Keep old keys aliased temporarily to avoid mass breakage, remove in Phase 9.
  - `src/app/globals.css` — body bg → `VOID_0`, selection/scrollbar → rim, `.glass` borders → rim, `.text-gradient` → silver→rim gradient, noise opacity tuned.
  - `src/components/three/constants.ts` — `COLORS` remapped to space palette (this alone recolors orb/particles/nodes).
  - `src/components/layout/Background.tsx` — gradient → deep-space nebula (void → faint blue), blobs → cool starlight glows.
- **Verify:** `npx tsc --noEmit` clean; `npm run dev` → whole site is now deep-space colored, existing orb/particles still present but silver/blue. No layout breakage.
- **Rollback:** git revert the 4 changed files; tokens file is additive.

### PHASE 2 — Moon Asset Pipeline + Moon Component (replaces AgentOrb)
**Goal:** Compress the model, then render a realistic + slightly-stylized moon in the orb's place.

- **Asset step (one-time):**
  - Backup: copy `public/models/moon.glb` → `public/models/moon-original.glb` (gitignore the 20MB original; ship only compressed).
  - Compress: `npx @gltf-transform/cli draco public/models/moon-original.glb public/models/moon.glb` (Draco geometry, keep texture). Target ~4MB. If texture still heavy, `--` resize to 4K.
  - Confirm animation + material survive.
- **New:** `src/components/three/Moon.tsx`
  - `useGLTF('/models/moon.glb')` with DRACOLoader configured (drei `useGLTF` supports Draco; set decoder path).
  - Realistic: keep PBR material, feed real lighting; enhance albedo tint toward `MOON`.
  - Stylized: add a thin fresnel **rim-glow** (cool `RIM`) via a second shell mesh or `onBeforeCompile` injection — subtle, premium, not neon.
  - Behavior port: reuse `AgentOrb`'s scroll/hover/reduced-motion `useFrame` logic (position anchoring right side, damped scale, slow idle rotation, contact-section calm). Moon does NOT wobble like the orb — it rotates majestically.
  - Orbiting key light retained for specular crater highlights.
- **Changed:** `src/components/three/SceneCanvas.tsx` — import `Moon` instead of `AgentOrb`. `config.ts` — add `moon` sizing/rotation block.
- **Removed (end of phase, after verify):** `src/components/three/AgentOrb.tsx`, `src/components/three/shaders/orbMaterial.ts` (orb-specific). Keep the snoise helper if reused.
- **Verify:** Moon loads under the boot loader, looks crisp, rotates, lit realistically with a soft cool rim, sits where the orb was, responds to scroll. Compare against `moon-original.glb` for quality parity.
- **Rollback:** swap import back to `AgentOrb`; restore original glb.

### PHASE 3 — Starfield (replaces Particles)
**Goal:** Real 3D stars with depth, twinkle, parallax, zero-g drift.

- **New:** `src/components/three/Starfield.tsx` + `shaders/starShader.ts`
  - Thousands of instanced/point stars distributed in a large 3D sphere/shell around the camera (depth layers: near/mid/far).
  - Per-star: size, brightness, twinkle phase, color temp (mostly `STAR`, some `STAR_DIM` blue, rare warm).
  - Additive blending, soft circular sprites, distance fade, gentle parallax from `state.pointer` + scroll.
  - Zero-g: extremely slow drift; near layer parallaxes more than far (depth).
  - Reduced-motion: static field, no twinkle.
  - Perf: responsive counts (mobile ≪ desktop), reuse existing `CONFIG.particles` count pattern.
- **Changed:** `SceneCanvas.tsx` — `Particles` → `Starfield`. `config.ts` star block.
- **Removed (after verify):** `src/components/three/Particles.tsx`, `shaders/particleShader.ts`.
- **Verify:** Deep, twinkling, parallaxing starfield; smooth 60fps desktop; graceful mobile count.
- **Rollback:** swap back to `Particles`.

### PHASE 4 — Cosmic Environment (replaces EnvironmentNodes)
**Goal:** Replace floating glass panels with tasteful space elements — deep parallax, zero-g.

- **New:** `src/components/three/CosmicField.tsx`
  - Distant slow-drifting elements: a faint far planet or two, sparse asteroids/rock debris (low-poly instanced), and/or soft nebula dust planes far in Z.
  - Deep in `-Z`, heavy fog integration, fade with scroll (reuse the existing depth-fade logic).
  - Zero-g slow rotation + drift; never distracting from moon/text.
- **Changed:** `SceneCanvas.tsx` — `EnvironmentNodes` → `CosmicField`. Keep the `FogManager` but retune fog colors to void/blue.
- **Removed (after verify):** `src/components/three/EnvironmentNodes.tsx`.
- **Verify:** Subtle sense of a populated cosmos with real depth; no clutter; fog recedes elements on deep scroll.
- **Rollback:** swap back.

### PHASE 5 — Cinematic Lighting + Post-Processing
**Goal:** Filmic space lighting + the bloom/vignette/grain that sells "premium".

- **Changed:** `src/components/three/Lighting.tsx`
  - Rework to a space rig: cool key "sunlight" raking the moon (strong terminator/crater shadows), dim blue fill, near-black ambient, star-driven bounce. Retune the scroll color-evolution to stay within the void/blue/silver range.
  - Swap `Environment preset="city"` → space-appropriate (`"night"`/custom Lightformers already present — retune to cool).
- **New:** `src/components/three/PostFX.tsx` (uses `@react-three/postprocessing`)
  - `EffectComposer` with: **Bloom** (selective on moon rim + bright stars), **Vignette**, **Noise/film grain** (subtle), optional **ChromaticAberration** (edges only, tiny).
  - **Adaptive gating:** disabled when `useReducedMotion` OR when `PerformanceMonitor` reports low tier OR mobile. Wrap so it never tanks weak GPUs.
- **Changed:** `SceneCanvas.tsx` — mount `<PostFX/>` inside Canvas; ensure it composes with `Preload`/`PerformanceMonitor`.
- **Verify:** Moon rim and bright stars glow filmically; gentle vignette + grain; **measure fps** — must hold ~60 desktop, and auto-off on mobile/reduced-motion. No z-fighting/artifacts.
- **Rollback:** remove `<PostFX/>` mount (composer is isolated); lighting revert via git.

### PHASE 6 — Camera Choreography & Scroll Narrative
**Goal:** Turn the scroll into the "journey to the moon" (Section 2 spine).

- **Changed:** `src/components/three/CameraRig.tsx`
  - Reshape the `CatmullRomCurve3` control points to the narrative beats (moon distant→close), keeping the moon framed for the DOM text side.
  - Keep heavy damping / parallax / reduced-motion branch. Tune momentum for cinematic weight.
- **Changed (light):** `Moon.tsx`, `Starfield.tsx`, `CosmicField.tsx` — ensure their scroll-phase reactions align to the same beats (e.g., bloom peak & rim intensity near 0.75, calm at 1.0).
- **Verify:** Scrolling top→bottom feels like one continuous cinematic push toward a serene moon; no jarring cuts; buttery damping.
- **Rollback:** revert curve points.

### PHASE 7 — DOM Re-skin: Hero, Navbar, Footer, Loader, Typography
**Goal:** The 2D layer matches the cinematic space language.

- **Changed:**
  - `src/components/sections/Hero.tsx` — new headline treatment, space eyebrow (`site.bootLine` re-themed), silver→rim gradient text, refined entrance, CTA labels (e.g., "Explore the Work" / "Make Contact" — tunable), the DOM glow bridge recolored to rim/blue.
  - `src/components/layout/Navbar.tsx` — active-pill → rim, logo mark, resume button restyle; keep behavior.
  - `src/components/layout/Footer.tsx` — recolor, tagline "Built with Next.js & Three.js" kept or refined.
  - `src/components/layout/Loader.tsx` — boot messages re-themed to space (`ESTABLISHING UPLINK`, `RENDERING LUNAR SURFACE`, `IGNITING STARFIELD`, `ENTERING ORBIT…`), progress bar → rim glow, bg → `VOID_0`.
  - `src/app/layout.tsx` — **font decision** (tunable): keep Fraunces display or switch to a cleaner cinematic display face; update metadata title/description tone to space (facts unchanged).
- **Verify:** Above-the-fold reads as a premium space hero; nav/footer/loader cohesive; type hierarchy elegant.
- **Rollback:** per-file git revert.

### PHASE 8 — Section Headings & Scroll Motion Polish (content untouched)
**Goal:** Re-skin every section's *frame* and motion — zero-g floating, refined reveals — without touching copy/data.

- **Changed (presentation only):**
  - `src/components/ui/SectionHeading.tsx`, `Reveal.tsx`, `Pill.tsx`, `GlassCard.tsx`, `MagneticButton.tsx` — recolor to space tokens, add tasteful float/drift, refine reveal easing/stagger.
  - `About`, `Projects`, `Skills`, `Education`, `Hackathons`, `Achievements`, `Contact` — **only** wrappers/headings/hover/glow/motion updated; **all text and structure preserved**. Space-themed eyebrow labels per Section 2.
  - `globals.css` — refine `.glass`, floats, gradients to final space spec.
- **Verify:** Scroll through all sections — consistent zero-g premium feel, content 100% intact, reveals smooth, no CLS.
- **Rollback:** per-file revert.

### PHASE 9 — Perf, Accessibility, Cross-Device, Cleanup, Ship
**Goal:** Make it a *smooth* masterpiece everywhere and remove scaffolding.

- **Tasks:**
  - Perf pass: verify DPR adaptation, post-FX gating, star/debris counts on real mobile; target 60fps desktop / smooth mobile.
  - Accessibility: full reduced-motion audit (static moon/stars, no grain/CA), focus states, alt/aria, contrast on void bg.
  - WebGL fallback: graceful non-WebGL / low-power path (2D starfield or static hero).
  - Remove temporary Tailwind color aliases from Phase 1; delete any leftover dead files.
  - Repo hygiene (fold in): remove committed `test.css` and `.DS_Store`, gitignore `moon-original.glb`.
  - Optional polish (only if desired): favicon, OG image, `metadataBase`, robots/sitemap, real `resume.pdf`.
- **Verify:** `npx tsc --noEmit` clean; `npm run build` succeeds; Lighthouse/manual perf sane; test desktop + mobile + reduced-motion.
- **Rollback:** N/A (final polish).

---

## 5. Cross-Cutting Verification Checklist (run after every phase)
- [ ] `npx tsc --noEmit` passes (zero errors — current baseline is clean).
- [ ] `npm run dev` renders with no console errors.
- [ ] No new per-frame allocations introduced in `useFrame`.
- [ ] Reduced-motion path still works.
- [ ] The phase's change is visually confirmed in-browser before proceeding.
- [ ] Content/data in `content.ts` and section copy unchanged (except allowed title/label strings).

## 6. Risk Register
| Risk | Mitigation |
|---|---|
| Moon compression looks worse | Keep `moon-original.glb`; visual parity check in Phase 2; roll back instantly |
| Post-FX tanks weak GPUs | Adaptive gating (reduced-motion / perf tier / mobile) in Phase 5 |
| 20MB first-load stall | Compression (Phase 2) + existing Suspense boot loader masks it |
| Color change breaks Tailwind classes site-wide | Phase 1 aliases old keys, removes them only in Phase 9 |
| Scope creep / drift across sessions | This document is the contract; each phase is atomic + verifiable |

## 7. Open Tunables (safe to decide during execution; strong defaults chosen)
- Display font (keep Fraunces vs. switch) — decided in Phase 7.
- Exact section eyebrow-label wording — Phase 8.
- Whether CosmicField includes a visible distant planet or stays pure debris/dust — Phase 4.
- Hero CTA button copy — Phase 7.

---

### Execution order summary
`P1 Tokens → P2 Moon → P3 Stars → P4 Cosmos → P5 Light+FX → P6 Camera → P7 DOM/Type → P8 Sections → P9 Polish`

Each arrow = a compile-clean, visually-verified, rollback-safe checkpoint.
