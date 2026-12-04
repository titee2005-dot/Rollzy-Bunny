import { useMemo } from "react";

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Lightweight CSS particle weather: rain | petals | stars | null. */
export default function Weather({ kind }) {
  const bits = useMemo(
    () =>
      Array.from({ length: kind === "stars" ? 70 : 46 }, (_, i) => {
        const s = (kind?.length ?? 1) * 97 + i * 5;
        return {
          left: hash(s) * 100,
          top: hash(s + 1) * 60,
          delay: -hash(s + 2) * 6,
          dur: 2 + hash(s + 3) * 4,
          size: 0.5 + hash(s + 4),
          i,
        };
      }),
    [kind],
  );
  if (!kind) return null;
  return (
    <div className={`rx-weather rx-weather--${kind}`}>
      {bits.map((b) => (
        <i
          key={b.i}
          style={{
            left: b.left + "%",
            top: kind === "stars" ? b.top + "%" : undefined,
            animationDelay: b.delay + "s",
            animationDuration: b.dur + "s",
            "--s": b.size,
          }}
        />
      ))}
    </div>
  );
}
