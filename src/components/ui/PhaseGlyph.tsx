const DEG = Math.PI / 180;

/** SVG path of the lit part of a disc at phase angle θ (0 full → 180 new), lit toward +x. */
export function litPath(r: number, phaseDeg: number): string {
  const c = Math.cos(phaseDeg * DEG);
  const steps = 48;
  // Lit region: from the terminator x = −cosθ·√(r²−y²) out to the limb x = +√(r²−y²)
  let d = `M 0 ${-r}`;
  for (let i = 1; i <= steps; i++) {
    const y = -r + (2 * r * i) / steps;
    const s = Math.sqrt(Math.max(0, r * r - y * y));
    d += ` L ${(-c * s).toFixed(3)} ${y.toFixed(3)}`;
  }
  // back up along the lit limb (right half-circle)
  d += ` A ${r} ${r} 0 0 0 0 ${-r} Z`;
  return d;
}

type Props = {
  /** Phase angle in degrees: 0 = full, 90 = quarter, 180 = new */
  phase: number;
  /** Lit side direction in degrees: 0 = right, 90 = up, 180 = left */
  tilt?: number;
  size?: number;
  className?: string;
};

/** A small moon at a given phase — dark disc, faint rim, lit region in regolith white. */
export default function PhaseGlyph({ phase, tilt = 0, size = 28, className = '' }: Props) {
  const r = 10;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-12 -12 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle r={r} fill="#14130f" />
      <g transform={`rotate(${-tilt})`}>
        <path d={litPath(r, phase)} fill="#ECE9E3" />
      </g>
      <circle r={r} fill="none" stroke="rgba(236,233,227,0.28)" strokeWidth="0.75" />
    </svg>
  );
}
