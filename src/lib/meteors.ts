/**
 * A meteor shower, shared by the 2D sky shader and the 3D sky sphere.
 *
 * Like a real shower, every meteor radiates from one point (the radiant, up and to
 * the right, just off screen), most are faint and quick, a few are bright, slower,
 * flash green-white and leave a glowing train, and they arrive in clusters of one to
 * three (now and then four), so a few often streak at once. Spawned here in JS (so the 2D renderer knows when to run at full rate) and
 * drawn in the shaders from a small fixed pool of uniforms.
 *
 * Screen units: positions in 0..1 UV (x right, y up); speed in shortest-side lengths
 * per second; time in seconds on the caller's clock.
 */

export const METEOR_SLOTS = 8;
const RADIANT = { x: 1.16, y: 1.24 };
const MEAN_GAP = 1.6; // seconds between clusters on average: a lively shower
const TRAIN = 1.6; // seconds a bright meteor's train can linger

type Meteor = { x: number; y: number; dx: number; dy: number; born: number; dur: number; speed: number; bright: number };

export type Shower = {
  /** Advance the shower to `now` (seconds) for a screen of this aspect (w / h). */
  update: (now: number, aspect: number) => void;
  /** Is any meteor (or train) still visible at `now`? */
  active: (now: number) => boolean;
  /** Launch a bright one from a point on screen (UV), e.g. where the visitor clicked. */
  spawnAt: (now: number, x: number, y: number, aspect: number) => void;
  /** Pack the pool: a = [x, y, dx, dy] and b = [born, duration, speed, brightness] per slot. */
  pack: (a: Float32Array, b: Float32Array) => void;
};

const life = (m: Meteor) => m.dur + (m.bright > 0.45 ? TRAIN : 0.05);

export function createShower(random: () => number = Math.random): Shower {
  const pool: (Meteor | null)[] = Array.from({ length: METEOR_SLOTS }, () => null);
  let next = 4 + random() * 4; // the first one a few seconds in
  let burst = 0;

  const spawn = (now: number, aspect: number, at?: { x: number; y: number; bright: number }) => {
    let slot = pool.findIndex((m) => !m || now > m.born + life(m));
    if (slot < 0 && at) slot = pool.reduce((oldest, m, i) => (m && m.born < (pool[oldest]?.born ?? Infinity) ? i : oldest), 0);
    if (slot < 0) return;
    const bright = at ? at.bright : Math.pow(random(), 3.2); // mostly faint
    const x = at ? at.x : 0.04 + random() * 0.96;
    const y = at ? at.y : 0.32 + random() * 0.66;
    // away from the radiant, measured with true screen proportions
    let dx = (x - RADIANT.x) * aspect;
    let dy = y - RADIANT.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    pool[slot] = {
      x,
      y,
      dx,
      dy,
      born: now,
      dur: 0.3 + 0.75 * bright + random() * 0.25,
      speed: 0.42 + random() * 0.38,
      bright,
    };
  };

  return {
    spawnAt(now, x, y, aspect) {
      spawn(now, aspect, { x, y, bright: 0.55 + random() * 0.45 });
    },
    update(now, aspect) {
      if (now < next) return;
      spawn(now, aspect);
      if (burst > 0) {
        // the rest of this cluster, a beat apart
        burst -= 1;
        next = now + 0.06 + random() * 0.32;
      } else {
        // a new cluster: 1-3 meteors (occasionally 4), at random intervals
        const r = random();
        burst = r < 0.3 ? 0 : r < 0.7 ? 1 : r < 0.95 ? 2 : 3;
        next = now - Math.log(1 - random()) * MEAN_GAP; // Poisson arrivals
      }
    },
    active(now) {
      return pool.some((m) => m && now >= m.born && now <= m.born + life(m));
    },
    pack(a, b) {
      pool.forEach((m, i) => {
        const o = i * 4;
        if (!m) {
          a.fill(0, o, o + 4);
          b.set([-100, 0, 0, 0], o);
          return;
        }
        a.set([m.x, m.y, m.dx, m.dy], o);
        b.set([m.born, m.dur, m.speed, m.bright], o);
      });
    },
  };
}

/** The meteor shader, shared: needs uniforms uMeteorA/uMeteorB[4], and uTime in seconds. */
export const METEOR_GLSL = /* glsl */ `
uniform vec4 uMeteorA[${METEOR_SLOTS}]; // start (uv), direction (unit, px space)
uniform vec4 uMeteorB[${METEOR_SLOTS}]; // born (s), duration (s), speed (shortest sides / s), brightness

// One meteor at pixel p (device px, origin bottom-left)
vec3 meteorAt(vec2 p, vec4 A, vec4 B, vec2 res, float px, float now) {
  float age = now - B.x;
  float dur = B.y;
  if (dur <= 0.0 || age < 0.0 || age > dur + 1.7) return vec3(0.0);
  float bright = B.w;
  float minRes = min(res.x, res.y);
  vec2 dir = A.zw;
  float speed = B.z * minRes;
  float headDist = min(age, dur) * speed;
  vec2 rel = p - A.xy * res;
  float along = dot(rel, dir);                        // from the start, along the path
  float across = abs(rel.x * dir.y - rel.y * dir.x);  // from the path
  float behind = headDist - along;                    // behind the head
  vec3 c = vec3(0.0);
  float lt = age / dur;
  if (lt <= 1.0) {
    float lc = smoothstep(0.0, 0.12, lt) * (1.0 - smoothstep(0.6, 1.0, lt)); // flare up, burn out
    float len = max(min(headDist, mix(0.05, 0.2, bright) * minRes), 1.0);
    float fade = 1.0 - clamp(behind / len, 0.0, 1.0);
    float w = px * (0.45 + 1.1 * bright) * (0.55 + 0.45 * fade);
    float trail = step(0.0, behind) * fade * fade * exp(-across * across / (w * w));
    float head = exp(-(behind * behind + across * across) / (px * px * (1.5 + 9.0 * bright)));
    vec3 tint = mix(vec3(0.86, 0.9, 1.0), vec3(0.62, 1.0, 0.74), bright * 0.6); // fireballs flash green
    c += (vec3(0.86, 0.9, 1.0) * trail + tint * head * 1.2) * lc * mix(0.4, 1.7, bright);
  }
  // the glowing train a bright one leaves behind, fading over a second or so
  if (bright > 0.45 && along > 0.0 && along < headDist) {
    float since = age - along / speed;
    float tr = exp(-since / 0.55) * smoothstep(0.0, 0.08, since);
    c += vec3(0.72, 0.84, 1.0) * tr * exp(-across * across / (px * px * 9.0)) * 0.2 * bright;
  }
  return c;
}

vec3 meteorShower(vec2 p, vec2 res, float px, float now) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < ${METEOR_SLOTS}; i++) c += meteorAt(p, uMeteorA[i], uMeteorB[i], res, px, now);
  return c;
}
`;
