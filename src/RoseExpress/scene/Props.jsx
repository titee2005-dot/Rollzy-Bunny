import { memo } from "react";
import { SPANS, POINTS } from "../data/props.js";
import { PROJECT } from "../data/project.js";

/**
 * Handcrafted botanical & architectural route props.
 * Positioned purely via CSS `translate3d((x - d) * k + train-x)` so nothing re-renders per frame.
 */
const W = PROJECT.worldLength;

const TREE_PALETTES = {
  sakura: { deep: "#d46a8c", mid: "#f7a4be", light: "#ffe1ec", bark: "#4d303c" },
  green: { deep: "#2f5e4e", mid: "#4e8a6b", light: "#98cc96", bark: "#3f2e2b" },
  gold: { deep: "#b86b28", mid: "#e8a846", light: "#ffe18c", bark: "#4a2c24" },
  maple: { deep: "#8f2930", mid: "#d4543d", light: "#f79c5c", bark: "#3d2028" },
};

const ART = {
  tree: ({ variant = "green", seed }) => {
    const p = TREE_PALETTES[variant] ?? TREE_PALETTES.green;
    const s = 0.84 + (seed % 5) * 0.1;
    const flip = seed % 2 === 0 ? 1 : -1;
    return (
      <svg
        viewBox="0 0 150 180"
        style={{ width: 138 * s, transform: `translateY(10px) scaleX(${flip})` }}
        aria-hidden="true"
      >
        {/* Sculpted organic trunk & graceful forked limbs */}
        <path
          d="M71 180 C72 146 70 124 67 104 C62 94 52 84 44 78 M79 180 C77 146 78 122 83 102 C89 90 98 82 108 76 M75 112 V80"
          stroke={p.bark}
          strokeWidth="6.5"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M68 180 L72 114 L78 114 L83 180 Z" fill={p.bark} />
        {/* Deep shadow foliage clusters */}
        <path
          d="M28 96 C18 76 32 54 54 52 C62 30 94 28 106 48 C128 50 138 74 124 94 C112 108 88 110 74 104 C56 112 36 108 28 96 Z"
          fill={p.deep}
        />
        {/* Mid-tone layered botanical canopy */}
        <circle cx="50" cy="72" r="24" fill={p.mid} />
        <circle cx="78" cy="54" r="27" fill={p.mid} />
        <circle cx="104" cy="74" r="22" fill={p.mid} />
        <circle cx="74" cy="82" r="24" fill={p.mid} />
        {/* Sunlit upper petal / leaf rim highlights */}
        <ellipse cx="66" cy="40" rx="18" ry="11" fill={p.light} opacity="0.72" />
        <ellipse cx="94" cy="54" rx="15" ry="9" fill={p.light} opacity="0.62" />
        <ellipse cx="44" cy="58" rx="13" ry="8" fill={p.light} opacity="0.58" />
        <circle cx="80" cy="64" r="5" fill={p.light} opacity="0.5" />
        <circle cx="56" cy="74" r="4" fill={p.light} opacity="0.45" />
      </svg>
    );
  },
  lamp: () => (
    <div className="rx-lamp">
      <svg viewBox="0 0 44 200" aria-hidden="true">
        {/* Wrought-iron heritage railway lamppost */}
        <path d="M18 200 L20 172 H24 L26 200 Z" fill="var(--near)" />
        <rect x="20.5" y="28" width="3" height="148" fill="var(--near)" />
        <path d="M22 46 C22 30 32 24 36 28" stroke="var(--near)" strokeWidth="2.4" fill="none" />
        <path d="M22 46 C22 30 12 24 8 28" stroke="var(--near)" strokeWidth="2.4" fill="none" opacity="0.55" />
        <path d="M12 28 H32 L28 18 H16 Z" fill="var(--plum-mid)" stroke="var(--brass)" strokeWidth="1" />
        <rect x="16" y="28" width="12" height="13" rx="3" className="rx-lamp-bulb" />
        <path d="M15 41 H29" stroke="var(--near)" strokeWidth="2" />
      </svg>
      <i className="rx-glow" />
      <i className="rx-lamp-cone" />
    </div>
  ),
  lantern: ({ seed }) => (
    <div className="rx-lantern" style={{ "--sway": `${(seed % 3) - 1}deg` }}>
      <svg viewBox="0 0 44 128" aria-hidden="true">
        <line x1="22" y1="0" x2="22" y2="52" stroke="var(--near)" strokeWidth="1.5" />
        <rect x="15" y="50" width="14" height="4" rx="1.5" fill="#f7c454" />
        <ellipse cx="22" cy="74" rx="15" ry="20" fill="#e84a70" />
        <ellipse cx="22" cy="74" rx="10" ry="18" fill="#ff8aa8" opacity="0.45" />
        <path d="M8 68 Q22 72 36 68 M8 80 Q22 84 36 80" stroke="#992040" strokeWidth="1" fill="none" opacity="0.6" />
        <rect x="16" y="92" width="12" height="3.5" rx="1.5" fill="#f7c454" />
        <path d="M22 96 V114 M19 96 L17 110 M25 96 L27 110" stroke="#f7c454" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      <i className="rx-glow" />
    </div>
  ),
  windmill: () => (
    <svg viewBox="0 0 140 230" style={{ width: 132 }} className="rx-windmill" aria-hidden="true">
      <path d="M66 230 L68.5 84 H71.5 L74 230 Z" fill="var(--far)" />
      <g className="rx-blades" style={{ transformOrigin: "70px 84px" }}>
        {[0, 120, 240].map((r) => (
          <path
            key={r}
            d="M70 84 L67.5 34 Q70 16 72.5 34 Z"
            fill="var(--light)"
            opacity="0.88"
            transform={`rotate(${r} 70 84)`}
          />
        ))}
      </g>
      <circle cx="70" cy="84" r="4" fill="var(--light)" />
      <circle cx="70" cy="84" r="1.8" fill="#ff5c7c" />
    </svg>
  ),
};

const SPAN_ART = {
  bridge: ({ len }) => (
    <div className="rx-bridge" style={{ width: len }}>
      <div className="rx-river" />
      <div className="rx-trestle" />
    </div>
  ),
  tunnel: ({ len }) => (
    <div className="rx-tunnel" style={{ width: len }}>
      <div className="rx-mountain" />
      <div className="rx-tunnel-arch rx-tunnel-arch--in" />
      <div className="rx-tunnel-arch rx-tunnel-arch--out" />
    </div>
  ),
  roseField: ({ len }) => <div className="rx-rosefield" style={{ width: len }} />,
};

function Props() {
  return (
    <div className="rx-props">
      {SPANS.map((s) => {
        const C = SPAN_ART[s.type];
        return (
          <div key={s.type + s.from} className={`rx-prop rx-prop--${s.type}`} style={{ "--x": s.from * W, "--k": 1 }}>
            <C len={(s.to - s.from) * W} />
          </div>
        );
      })}
      {POINTS.map((p, i) => {
        const C = ART[p.type];
        return (
          <div
            key={p.type + p.at}
            className={`rx-prop rx-prop--${p.type}`}
            style={{ "--x": p.at * W, "--k": p.depth ?? 1 }}
          >
            <C {...p} seed={i * 7} />
          </div>
        );
      })}
    </div>
  );
}

export default memo(Props);
