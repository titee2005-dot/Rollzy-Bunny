import { memo } from "react";
import { SPANS, POINTS } from "../data/props.js";
import { PROJECT } from "../data/project.js";

/**
 * Handcrafted realistic botanical & architectural route props.
 * Positioned purely via CSS `translate3d((x - d) * k + train-x)` for 60fps GPU rendering.
 */
const W = PROJECT.worldLength;

const TREE_PALETTES = {
  sakura: {
    deep: "#9c4d72",
    mid: "#e58fb4",
    bright: "#ffc2db",
    light: "#fff2f7",
    bark: "#4a2e3d",
    barkLit: "#734c5e",
  },
  green: {
    deep: "#245247",
    mid: "#428065",
    bright: "#7bb57e",
    light: "#c8ebae",
    bark: "#422f2c",
    barkLit: "#694d44",
  },
  gold: {
    deep: "#8f4e27",
    mid: "#d4893b",
    bright: "#f7c259",
    light: "#fff0b5",
    bark: "#4a2c24",
    barkLit: "#704639",
  },
  maple: {
    deep: "#6e1f2c",
    mid: "#bd3e3b",
    bright: "#ee7b52",
    light: "#ffc88c",
    bark: "#3d2028",
    barkLit: "#633842",
  },
  frost: {
    deep: "#3d4c7a",
    mid: "#758cc2",
    bright: "#bdd1f5",
    light: "#f2f7ff",
    bark: "#2b2e4a",
    barkLit: "#535b82",
  },
};

/* Layered painterly foliage/blossom puff coordinates for lush Ghibli-style tree canopies */
const CANOPY_BACK = [
  [36, 92, 22], [62, 72, 26], [96, 66, 28], [126, 86, 22], [116, 108, 20], [54, 106, 22], [84, 96, 26],
];
const CANOPY_MID = [
  [30, 84, 15], [48, 66, 18], [72, 52, 20], [98, 54, 21], [120, 72, 18], [132, 92, 14],
  [108, 98, 17], [78, 88, 20], [50, 94, 16], [88, 74, 18], [62, 76, 17],
];
const CANOPY_BRIGHT = [
  [44, 58, 12], [66, 44, 14], [90, 44, 15], [114, 60, 12], [126, 82, 10],
  [58, 66, 11], [82, 62, 13], [104, 78, 11], [36, 76, 10], [72, 80, 11],
];
const CANOPY_SPARKS = [
  [54, 42, 6.5], [76, 36, 7.5], [98, 40, 6.8], [118, 56, 5.8], [40, 62, 5.5],
  [84, 56, 5.2], [64, 54, 4.8], [108, 70, 4.6], [28, 78, 4.2], [134, 86, 4.2],
  [92, 84, 4.2], [46, 86, 4.0],
];

const ART = {
  tree: ({ variant = "green", seed }) => {
    const p = TREE_PALETTES[variant] ?? TREE_PALETTES.green;
    const s = 0.86 + (seed % 5) * 0.11;
    const flip = seed % 2 === 0 ? 1 : -1;
    const swayDelay = `${-((seed % 7) * 0.7).toFixed(1)}s`;
    return (
      <svg
        viewBox="0 0 168 196"
        style={{ width: 158 * s, transform: `translateY(12px) scaleX(${flip})` }}
        aria-hidden="true"
      >
        {/* Sculpted gnarled trunk with spreading limbs & sunlit left bark edge */}
        <path
          d="M74 196 C78 168 79 144 76 122 C70 106 54 96 42 86 L46 81 C58 90 72 98 80 112 C82 96 81 82 78 68 L84 68 C87 82 88 96 88 110 C98 96 112 88 124 80 L127 86 C114 96 100 106 92 124 C90 148 92 170 98 196 Z"
          fill={p.bark}
        />
        <path
          d="M78 196 C80 168 81 144 78 122 C73 108 60 98 48 88"
          stroke={p.barkLit}
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
          opacity="0.72"
        />
        <path
          d="M84 114 C94 102 106 94 118 86"
          stroke={p.barkLit}
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          opacity="0.55"
        />

        {/* Multi-tone gouache canopy with gentle wind sway */}
        <g className="rx-tree-canopy" style={{ animationDelay: swayDelay }}>
          {CANOPY_BACK.map(([cx, cy, r], idx) => (
            <circle key={`b${idx}`} cx={cx} cy={cy} r={r} fill={p.deep} opacity="0.92" />
          ))}
          {CANOPY_MID.map(([cx, cy, r], idx) => (
            <circle key={`m${idx}`} cx={cx} cy={cy} r={r} fill={p.mid} opacity="0.94" />
          ))}
          {CANOPY_BRIGHT.map(([cx, cy, r], idx) => (
            <circle key={`l${idx}`} cx={cx} cy={cy} r={r} fill={p.bright} opacity="0.88" />
          ))}
          {CANOPY_SPARKS.map(([cx, cy, r], idx) => (
            <circle key={`s${idx}`} cx={cx} cy={cy} r={r} fill={p.light} opacity="0.84" />
          ))}
        </g>
      </svg>
    );
  },
  lamp: () => (
    <div className="rx-lamp">
      <svg viewBox="0 0 44 200" aria-hidden="true">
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
      <svg viewBox="0 0 68 188" aria-hidden="true">
        {/* Planted vintage dark-iron & timber festival lantern post with stone plinth */}
        <path d="M16 188 L19 168 H29 L32 188 Z" fill="#322536" />
        <rect x="22" y="22" width="4" height="148" fill="#2d2031" />
        <rect x="22" y="22" width="1.4" height="148" fill="#6b556e" opacity="0.45" />
        {/* Graceful curved scroll bracket arm supporting the lantern */}
        <path
          d="M24 28 C28 16 44 16 49 28"
          stroke="#2d2031"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M24 44 C32 42 38 35 41 25"
          stroke="#59425e"
          strokeWidth="1.6"
          fill="none"
        />
        <circle cx="24" cy="20" r="3.2" fill="#e8b86d" />

        {/* Swaying traditional rose-crimson chochin lantern suspended cleanly from the arm hook */}
        <g className="rx-lantern-body" style={{ transformOrigin: "48px 28px" }}>
          <line x1="48" y1="28" x2="48" y2="38" stroke="#c99c52" strokeWidth="1.5" />
          <rect x="41" y="37" width="14" height="3.5" rx="1.5" fill="#f0bf59" />
          <ellipse cx="48" cy="59" rx="13.5" ry="19" fill="#e04368" />
          <ellipse cx="48" cy="59" rx="8.5" ry="16.5" fill="#ff9cb6" opacity="0.52" />
          <path
            d="M35.5 52 Q48 56 60.5 52 M35.5 64 Q48 68 60.5 64"
            stroke="#8f1c3a"
            strokeWidth="1"
            fill="none"
            opacity="0.6"
          />
          <rect x="42" y="76" width="12" height="3.2" rx="1.5" fill="#f0bf59" />
          <path
            d="M48 79 V94 M45.5 79 L44 91 M50.5 79 L52 91"
            stroke="#f0bf59"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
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
            opacity="0.9"
            transform={`rotate(${r} 70 84)`}
          />
        ))}
      </g>
      <circle cx="70" cy="84" r="4" fill="var(--light)" />
      <circle cx="70" cy="84" r="1.8" fill="#ff5c7c" />
    </svg>
  ),
};

/** Heritage stone-masonry railway tunnel portal (cut-stone voussoir arch, keystone plaque, moss, signal & warm interior sconce). */
function TunnelPortal({ side }) {
  const isOut = side === "out";
  return (
    <div className={`rx-tunnel-portal rx-tunnel-portal--${side}`} aria-hidden="true">
      <svg
        viewBox="0 0 132 216"
        style={isOut ? { transform: "scaleX(-1)" } : undefined}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`tp-stone-${side}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8a7c87" />
            <stop offset="48%" stopColor="#635663" />
            <stop offset="100%" stopColor="#3c323f" />
          </linearGradient>
          <linearGradient id={`tp-trim-${side}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#aba0a8" />
            <stop offset="100%" stopColor="#584b59" />
          </linearGradient>
          <radialGradient id={`tp-bore-${side}`} cx="58%" cy="62%" r="62%">
            <stop offset="0%" stopColor="#261a24" />
            <stop offset="55%" stopColor="#120c14" />
            <stop offset="100%" stopColor="#07040a" />
          </radialGradient>
          <radialGradient id={`tp-sconce-${side}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe59e" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#f5a856" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#f5a856" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Heavy battered stone retaining headwall & side buttress */}
        <path
          d="M14 216 L18 32 L114 32 L118 216 Z"
          fill={`url(#tp-stone-${side})`}
        />
        {/* Cut-stone ashlar masonry courses & subtle mortar joints */}
        <g stroke="#2a202c" strokeWidth="1.2" opacity="0.52" fill="none">
          <path d="M17 58 H115 M17 82 H115 M16 106 H116 M16 130 H116 M15 154 H117 M15 178 H117 M14 202 H118" />
          <path d="M40 32 V58 M72 32 V58 M96 32 V58 M28 58 V82 M104 58 V82 M36 82 V106 M96 82 V106 M26 106 V130 M106 106 V130 M32 130 V154 M100 130 V154 M24 154 V178 M108 154 V178 M32 178 V202 M100 178 V202" />
        </g>
        {/* Subtle sunlit top-left stone facets */}
        <g fill="#d8ccd6" opacity="0.16">
          <rect x="20" y="36" width="18" height="19" rx="1" />
          <rect x="44" y="36" width="25" height="19" rx="1" />
          <rect x="19" y="61" width="14" height="18" rx="1" />
          <rect x="18" y="109" width="12" height="18" rx="1" />
          <rect x="17" y="157" width="11" height="18" rx="1" />
        </g>

        {/* Projecting stone coping cornice & capstone molding */}
        <rect x="10" y="22" width="112" height="11" rx="2.5" fill={`url(#tp-trim-${side})`} stroke="#2a202c" strokeWidth="1.2" />
        <rect x="14" y="33" width="104" height="4" fill="#2b202e" opacity="0.55" />
        <line x1="12" y1="24" x2="120" y2="24" stroke="#efe6ec" strokeWidth="1.2" opacity="0.45" />

        {/* Deep horseshoe tunnel bore */}
        <path
          d="M32 216 V114 C32 78 52 60 66 60 C80 60 100 78 100 114 V216 Z"
          fill={`url(#tp-bore-${side})`}
        />
        {/* Recessed inner brick lining rim giving true 3D tunnel depth */}
        <path
          d="M37 216 V116 C37 85 54 68 66 68 C78 68 95 85 95 116 V216"
          fill="none"
          stroke="#4d3d4a"
          strokeWidth="4.5"
          opacity="0.55"
        />

        {/* Sculpted radial voussoir stone arch ring */}
        <path
          d="M27 216 V113 C27 72 48 53 66 53 C84 53 105 72 105 113 V216"
          fill="none"
          stroke={`url(#tp-trim-${side})`}
          strokeWidth="10"
        />
        <path
          d="M27 216 V113 C27 72 48 53 66 53 C84 53 105 72 105 113 V216"
          fill="none"
          stroke="#261d29"
          strokeWidth="1.4"
          strokeDasharray="11 11"
          opacity="0.65"
        />

        {/* Carved trapezoidal keystone + heritage brass plaque "RS-26" */}
        <polygon points="58,45 74,45 71,62 61,62" fill="#b4a7b0" stroke="#2c222e" strokeWidth="1.2" />
        <rect x="46" y="36" width="40" height="10" rx="2" fill="#3a2a38" stroke="#e4b96c" strokeWidth="1" />
        <line x1="53" y1="41" x2="79" y2="41" stroke="#f5d598" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.85" />

        {/* Warm interior tunnel sconce light casting amber glow on the inner stone arch */}
        <circle cx="84" cy="112" r="24" fill={`url(#tp-sconce-${side})`} />
        <circle cx="84" cy="112" r="3.2" fill="#fff6d4" />

        {/* Organic moss & creeping fern clusters draped along the weathered cornice */}
        <g fill="#3f6b58" opacity="0.9">
          <path d="M12 24 C18 14 30 13 38 22 C44 15 54 16 58 23 C46 27 24 27 12 24 Z" />
          <path d="M76 23 C84 14 96 14 104 21 C111 16 119 18 122 25 C109 28 88 27 76 23 Z" />
        </g>
        <g fill="#6fa37b" opacity="0.72">
          <ellipse cx="26" cy="20" rx="9" ry="4" />
          <ellipse cx="48" cy="21" rx="7" ry="3.2" />
          <ellipse cx="95" cy="19" rx="10" ry="4" />
          <circle cx="20" cy="28" r="2.8" />
          <circle cx="109" cy="27" r="2.6" />
        </g>

        {/* Vintage railway portal signal light mounted on the outer left buttress */}
        <rect x="5" y="102" width="11" height="24" rx="4" fill="#29212e" stroke="#857885" strokeWidth="1" />
        <circle cx="10.5" cy="109" r="3" fill="#63e6be" />
        <circle cx="10.5" cy="109" r="7" fill="#63e6be" opacity="0.28" />
        <circle cx="10.5" cy="119" r="2.6" fill="#4f2c38" />
      </svg>
    </div>
  );
}

const SPAN_ART = {
  bridge: ({ len }) => (
    <div className="rx-bridge" style={{ width: len }}>
      <div className="rx-bridge-truss" aria-hidden="true" />
      <div className="rx-river" aria-hidden="true" />
      <div className="rx-trestle" aria-hidden="true" />
      <div className="rx-bridge-deck" aria-hidden="true" />
    </div>
  ),
  tunnel: ({ len }) => (
    <div className="rx-tunnel" style={{ width: len }}>
      {/* Sculpted multi-layer Ghibli forested mountain ridge rising organically above the stone tunnel */}
      <svg
        className="rx-tunnel-ridge"
        viewBox="0 0 1000 320"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tr-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f7482" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#2e4a59" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#1b2a38" />
          </linearGradient>
          <linearGradient id="tr-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#355b5a" />
            <stop offset="52%" stopColor="#223b45" />
            <stop offset="100%" stopColor="#141e2c" />
          </linearGradient>
          <linearGradient id="tr-cliff" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4e5964" />
            <stop offset="45%" stopColor="#323847" />
            <stop offset="100%" stopColor="#1b1c29" />
          </linearGradient>
        </defs>
        {/* Distant misty forested shoulder softening the mountain silhouette into the painted sky */}
        <path
          d="M0 320 L0 198 C35 160 85 112 155 86 C235 56 320 44 410 38 C515 30 615 36 710 56 C800 76 885 110 950 154 C978 174 994 192 1000 206 L1000 320 Z"
          fill="url(#tr-back)"
        />
        {/* Lush rainforest tree-crown silhouettes along the mountain crest */}
        <path
          d="M62 150 C76 122 104 114 124 128 C142 98 182 90 206 108 C228 74 274 66 306 86 C334 52 386 44 422 64 C458 34 516 32 552 56 C588 38 640 42 670 68 C704 54 750 64 776 92 C808 82 852 94 876 122 C902 118 934 132 950 162 L950 220 L62 220 Z"
          fill="url(#tr-mid)"
        />
        {/* Sculpted dark rocky cliff embankment resting directly over the stone tunnel vault */}
        <path
          d="M28 320 L38 176 C95 148 185 128 290 120 C415 110 585 110 710 122 C820 132 908 152 964 178 L972 320 Z"
          fill="url(#tr-cliff)"
        />
        {/* Sunlit upper moss & mist highlights hugging the rocky brow */}
        <path
          d="M84 164 C168 134 290 116 455 114 C625 112 765 126 914 162 C825 146 665 134 490 134 C315 134 172 146 84 164 Z"
          fill="#8ebda8"
          opacity="0.28"
        />
      </svg>

      {/* Architectural Cutaway Heritage Brick-Vaulted Tunnel Gallery behind the train */}
      <div className="rx-tunnel-gallery" aria-hidden="true">
        <div className="rx-tunnel-cornice" />
        <div className="rx-tunnel-vines" />
        <div className="rx-tunnel-vault" />
      </div>

      <TunnelPortal side="in" />
      <TunnelPortal side="out" />
    </div>
  ),
  roseField: ({ len }) => <div className="rx-rosefield" style={{ width: len }} aria-hidden="true" />,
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
      {POINTS.filter((p) => p.type !== "tree" && p.type !== "windmill").map((p, i) => {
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
