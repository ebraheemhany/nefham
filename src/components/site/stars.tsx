/** Halton sequence: scattered evenly, and the same on the server and in the browser. */
function halton(index: number, base: number) {
  let result = 0;
  for (let f = 1 / base, i = index; i > 0; i = Math.floor(i / base), f /= base) result += f * (i % base);
  return result;
}
const stars = Array.from({ length: 110 }, (_, i) => ({
  x: `${(halton(i + 1, 2) * 100).toFixed(2)}%`,
  y: `${(halton(i + 1, 3) * 100).toFixed(2)}%`,
  r: (0.6 + halton(i + 1, 5) ** 3 * 1.5).toFixed(2),
  // In the footer, two thirds of the stars come out only when the lamp is off.
  late: i % 3 !== 0,
  twinkle: i % 7 === 0,
}));

export function Stars({ count = stars.length }: { count?: number }) {
  return (
    <svg aria-hidden className="stars">
      {stars.slice(0, count).map((star) => (
        <circle key={star.x} cx={star.x} cy={star.y} r={star.r} data-late={star.late} data-twinkle={star.twinkle} />
      ))}
    </svg>
  );
}
