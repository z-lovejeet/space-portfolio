/**
 * A soft, fixed darkening on the left of the screen, where all the copy lives, so
 * text stays readable over whatever the sky is doing — without hiding the Moon,
 * which always sits to the right. Sits above the backdrop (2D or 3D) and below
 * the content.
 */
export default function ReadingScrim() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
      style={{
        background:
          'linear-gradient(90deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.42) 34%, rgba(0,0,0,0.12) 56%, rgba(0,0,0,0) 68%)',
      }}
    />
  );
}
