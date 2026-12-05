import { journey, useJourney } from "../engine/store.js";

/**
 * Rose Express: nostalgic Thai diesel-electric passenger consist inspired by
 * BNK48 "อยากจะไปกับเธอ" (Kanchanaburi railway aesthetic: ivory-cream, ruby-crimson,
 * and marigold-gold Alsthom-style locomotive pulling vintage sliding-window coaches).
 *
 * Pure vector SVG. Wheel rotation, window glow, and headlight beams are driven
 * by CSS vars (--v, --night) written per frame by World.jsx.
 * Anchors for FX: data-fx-anchor="stack" (exhaust/horn puff) & "wheel" (brake sparks).
 */

const Wheel = ({ cx, cy = 186, r = 13.5, anchor }) => (
  <g className="rx-wheel" style={{ transformOrigin: `${cx}px ${cy}px` }} data-fx-anchor={anchor}>
    <circle cx={cx} cy={cy} r={r} fill="#251828" stroke="#533d52" strokeWidth="2.2" />
    <circle cx={cx} cy={cy} r={r - 4.5} fill="#3c2a3e" stroke="#d9c0b8" strokeWidth="1.2" />
    <path
      d={`M${cx - (r - 5)} ${cy}H${cx + (r - 5)}M${cx} ${cy - (r - 5)}V${cy + (r - 5)}`}
      stroke="#e6cfbe"
      strokeWidth="1.8"
    />
    <circle cx={cx} cy={cy} r="3" fill="#e8b86d" />
  </g>
);

const CoachBogie = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <Wheel cx={22} cy={186} r={13.5} />
    <Wheel cx={74} cy={186} r={13.5} />
    {/* Bogie sideframe, equalizer beam & coil springs */}
    <path d="M6 177 H90 L86 184 H10 Z" fill="#2c1d2e" stroke="#4a344d" strokeWidth="1.2" />
    <rect x="40" y="172" width="16" height="14" rx="2" fill="#3a273d" stroke="#6a4f66" strokeWidth="1" />
    <path d="M43 175h10M43 179h10M43 183h10" stroke="#c9a590" strokeWidth="1.2" />
    <circle cx="22" cy="186" r="4.5" fill="#1e1320" stroke="#755b70" strokeWidth="1.2" />
    <circle cx="74" cy="186" r="4.5" fill="#1e1320" stroke="#755b70" strokeWidth="1.2" />
  </g>
);

const LocoBogie = ({ x, sparkWheel = false }) => (
  <g transform={`translate(${x} 0)`}>
    <Wheel cx={18} cy={185} r={14.5} />
    <Wheel cx={56} cy={185} r={14.5} />
    <Wheel cx={94} cy={185} r={14.5} anchor={sparkWheel ? "wheel" : undefined} />
    <path d="M2 174 H110 L106 183 H6 Z" fill="#231626" stroke="#4e3852" strokeWidth="1.4" />
    {[35, 73].map((sx) => (
      <g key={sx}>
        <rect x={sx - 6} y="171" width="12" height="14" rx="2" fill="#38253b" stroke="#6c5168" strokeWidth="1" />
        <path d={`M${sx - 4} 174h8M${sx - 4} 178h8M${sx - 4} 182h8`} stroke="#d4af7a" strokeWidth="1.2" />
      </g>
    ))}
    {[18, 56, 94].map((ax) => (
      <circle key={ax} cx={ax} cy="185" r="4.8" fill="#1c111f" stroke="#85687d" strokeWidth="1.2" />
    ))}
  </g>
);

const CoachWindow = ({ x, who }) => (
  <g>
    {/* Window recess & glass */}
    <rect x={x} y="75" width="44" height="39" rx="5" className="rx-window" />
    <rect x={x} y="75" width="44" height="39" rx="5" className="rx-window-glow" />
    {/* Subtle interior hanging straps */}
    <line x1={x + 12} y1="76" x2={x + 12} y2="83" stroke="#6e4458" strokeWidth="1" opacity="0.45" />
    <circle cx={x + 12} cy="84.5" r="1.8" fill="none" stroke="#6e4458" strokeWidth="1" opacity="0.45" />
    <line x1={x + 32} y1="76" x2={x + 32} y2="83" stroke="#6e4458" strokeWidth="1" opacity="0.45" />
    <circle cx={x + 32} cy="84.5" r="1.8" fill="none" stroke="#6e4458" strokeWidth="1" opacity="0.45" />

    {/* Passenger silhouettes */}
    {who === "pair" && (
      <g className="rx-pax" fill="#46253c">
        <circle cx={x + 15} cy="96" r="5.6" />
        <path d={`M${x + 6} 114 q9 -13 18 0z`} />
        <circle cx={x + 29} cy="97.5" r="5.2" />
        <path d={`M${x + 20.5} 114 q8.5 -12 17 0z`} />
        {/* Delicate rose-petal heart between them */}
        <path
          className="rx-heart"
          d={`M${x + 22} 89.2 c1.4-1.2 2.7-2.2 2.7-3.3 a1.55 1.55 0 0 0-2.7-1 a1.55 1.55 0 0 0-2.7 1 c0 1.1 1.3 2.1 2.7 3.3Z`}
          fill="#e24a72"
        />
      </g>
    )}
    {who === "one" && (
      <g className="rx-pax" fill="#46253c">
        <circle cx={x + 22} cy="97" r="5.5" />
        <path d={`M${x + 12} 114 q10 -13 20 0z`} />
      </g>
    )}
    {who === "gaze" && (
      <g className="rx-pax" fill="#46253c">
        <circle cx={x + 28} cy="97.5" r="5.2" />
        <path d={`M${x + 18} 114 q10 -12 20 0z`} />
      </g>
    )}

    {/* Soft curtains at sides */}
    <path d={`M${x + 1} 76 h6 q-2 18 -4 37 h-2z`} fill="#c94b6f" opacity="0.55" />
    <path d={`M${x + 43} 76 h-6 q2 18 4 37 h2z`} fill="#c94b6f" opacity="0.55" />
    {/* Classic Thai sliding-sash horizontal mullion + diagonal reflection */}
    <line x1={x} y1="101" x2={x + 44} y2="101" stroke="#b5a39e" strokeWidth="1.6" />
    <path d={`M${x + 8} 76 L${x + 18} 76 L${x + 6} 113 L${x + 1} 113Z`} fill="#fff8ef" opacity="0.16" />
    <rect x={x} y="75" width="44" height="39" rx="5" fill="none" stroke="#806568" strokeWidth="1.5" />
  </g>
);

const Coach = ({ x, seats, plaque }) => (
  <g transform={`translate(${x} 0)`}>
    {/* Roof AC pods & ventilator domes */}
    <rect x="64" y="47" width="72" height="9" rx="4" fill="#d9cfc4" stroke="#624957" strokeWidth="1.4" />
    <rect x="226" y="47" width="72" height="9" rx="4" fill="#d9cfc4" stroke="#624957" strokeWidth="1.4" />
    {[156, 200].map((vx) => (
      <rect key={vx} x={vx} y="49" width="16" height="6" rx="3" fill="#7a5e6d" />
    ))}

    {/* Cambered roof */}
    <path d="M4 64 Q181 51 358 64 L358 68 L4 68 Z" fill="url(#rxRoof)" />
    {/* Main coach shell: ivory-cream upper + ruby-crimson lower */}
    <rect x="2" y="64" width="358" height="101" rx="7" fill="url(#rxCream)" stroke="#5c2b3e" strokeWidth="2.2" />
    <path d="M2 124 H360 V158 a7 7 0 0 1 -7 7 H9 a7 7 0 0 1 -7 -7 Z" fill="url(#rxCrimson)" />
    {/* Classic Thai golden-marigold & blush speed stripes */}
    <rect x="2" y="65" width="358" height="4" fill="#9c2444" />
    <rect x="2" y="121" width="358" height="5.5" fill="#f0b13a" />
    <rect x="2" y="128" width="358" height="2.2" fill="#f6c7d2" opacity="0.85" />
    <rect x="2" y="159" width="358" height="6" fill="#462033" />

    {/* Vestibule doors at left & right ends with grab rails */}
    {[10, 326].map((dx) => (
      <g key={dx}>
        <rect x={dx} y="73" width="26" height="86" rx="2" fill="none" stroke="#5c2b3e" strokeWidth="1.4" />
        <rect x={dx + 5} y="80" width="16" height="32" rx="3" className="rx-window" />
        <rect x={dx + 5} y="80" width="16" height="32" rx="3" className="rx-window-glow" />
        <line x1={dx - 2} y1="92" x2={dx - 2} y2="150" stroke="#e8c382" strokeWidth="1.8" />
        <line x1={dx + 28} y1="92" x2={dx + 28} y2="150" stroke="#e8c382" strokeWidth="1.8" />
      </g>
    ))}

    {/* 5 wide panoramic windows */}
    {seats.map((who, i) => (
      <CoachWindow key={i} x={48 + i * 54} who={who} />
    ))}

    {/* Destination plaque */}
    <rect x="112" y="136" width="138" height="17" rx="3" fill="#2c1727" stroke="#e8b86d" strokeWidth="1" />
    <text x="181" y="148" textAnchor="middle" className="rx-coach-plaque">
      {plaque}
    </text>

    {/* Underbody equipment boxes & brake tanks */}
    <rect x="128" y="165" width="44" height="14" rx="2" fill="#2a1a2c" />
    <rect x="180" y="165" width="30" height="12" rx="5" fill="#3a263c" />
    <rect x="218" y="165" width="22" height="13" rx="2" fill="#2a1a2c" />

    <CoachBogie x={26} />
    <CoachBogie x={240} />
  </g>
);

const Gangway = ({ x }) => (
  <g transform={`translate(${x} 68)`}>
    <rect width="14" height="90" fill="#2b1b2d" />
    <path d="M3 2v86M7 2v86M11 2v86" stroke="#4d3750" strokeWidth="1.5" />
    <rect x="-2" y="88" width="18" height="6" rx="2" fill="#1e1320" />
  </g>
);

export default function Train() {
  const moving = useJourney((s) => s.isMoving);
  const reverse = useJourney((s) => s.isReverse);
  const honking = useJourney((s) => s.honking);

  return (
    <div
      className={`rx-train ${moving ? "is-moving" : ""} ${reverse ? "is-reverse" : ""} ${honking ? "is-honking" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        journey.horn();
      }}
      title="Rose Express · กดเพื่อบีบแตรรถไฟ"
    >
      <div className="rx-train-underlight" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="rx-taillight-halo" aria-hidden="true" />
      <div className="rx-train-body">
        <div className="rx-beam" aria-hidden="true" />
        <svg viewBox="0 0 1160 205" role="img" aria-label="Rose Express">
        <defs>
          <linearGradient id="rxCream" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff8ee" />
            <stop offset="1" stopColor="#f2e1cb" />
          </linearGradient>
          <linearGradient id="rxCrimson" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b82c50" />
            <stop offset="1" stopColor="#7c1835" />
          </linearGradient>
          <linearGradient id="rxGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f9cb5c" />
            <stop offset="1" stopColor="#d98e26" />
          </linearGradient>
          <linearGradient id="rxRoof" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4f364b" />
            <stop offset="1" stopColor="#2d1c2e" />
          </linearGradient>
          <linearGradient id="rxGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#cbe3f0" />
            <stop offset="1" stopColor="#6a7f9c" />
          </linearGradient>
        </defs>

        {/* Rear Coach + glowing ruby tail marker */}
        <Coach x={8} seats={["one", null, "gaze", null, "one"]} plaque="ROSE EXPRESS · 2026" />
        <circle cx="9" cy="144" r="3" fill="#ff4d72" className="rx-tail-lamp" />
        <Gangway x={370} />

        {/* Center Main Coach (features the pair sitting together) */}
        <Coach x={384} seats={[null, "one", "pair", null, "gaze"]} plaque="สายอยากจะไปกับเธอ · RS26" />
        <Gangway x={746} />

        {/* Iconic Thai Diesel-Electric Locomotive (Alsthom / GEA inspired) */}
        <g transform="translate(760 0)">
          {/* Rooftop hardware: cooling dome, exhaust stack, brass twin air horns, headsign */}
          <rect x="44" y="48" width="56" height="8" rx="3" fill="#463044" />
          <rect x="118" y="45" width="22" height="12" rx="3" fill="#2b1c2d" data-fx-anchor="stack" />
          <rect x="115" y="43" width="28" height="4" rx="2" fill="#4f3950" />
          <rect x="164" y="49" width="68" height="7" rx="3" fill="#523a50" />
          {/* Twin brass air horn trumpets */}
          <path d="M264 51 L282 47 V53 L264 53 Z" fill="#e8b86d" />
          <path d="M270 54 L286 51 V56 L270 56 Z" fill="#cfa056" />
          {/* Upper destination light box */}
          <rect x="312" y="51" width="28" height="10" rx="3" fill="#2b1b2d" stroke="#e8b86d" strokeWidth="1.2" />
          <rect x="315" y="53.5" width="22" height="5" rx="1.5" className="rx-headlight" />

          {/* Main sloped diesel locomotive body */}
          <path
            d="M4 62 Q165 51 334 62 L352 108 L368 124 V160 a6 6 0 0 1 -6 6 H8 a4 4 0 0 1 -4 -4 Z"
            fill="url(#rxCream)"
            stroke="#522136"
            strokeWidth="2.4"
          />
          {/* Dark roof cap */}
          <path d="M4 62 Q165 51 334 62 L338 69 H4 Z" fill="url(#rxRoof)" />
          {/* Ruby-crimson lower body */}
          <path d="M4 122 H368 V160 a6 6 0 0 1 -6 6 H8 a4 4 0 0 1 -4 -4 Z" fill="url(#rxCrimson)" />
          {/* Marigold-gold nose & chevron front (signature Thai diesel livery!) */}
          <path d="M312 69 H338 L352 108 L368 124 V158 H314 L292 122 V69 Z" fill="url(#rxGold)" />
          {/* Iconic ruby-crimson diagonal chevron stripes on the yellow nose */}
          <path d="M332 108 L354 108 L368 124 H344 Z" fill="#9c1f40" />
          <path d="M314 134 H368 V142 H319 Z" fill="#9c1f40" />
          <path d="M317 148 H368 V154 H320 Z" fill="#9c1f40" />
          {/* Continuous gold & blush speed stripe along locomotive flank */}
          <rect x="4" y="119" width="292" height="6" fill="#f0b13a" />
          <rect x="4" y="126.5" width="292" height="2.2" fill="#f6c7d2" opacity="0.85" />
          {/* Underframe sill */}
          <rect x="2" y="159" width="368" height="8" rx="2" fill="#2c1a2d" />

          {/* Engine hood cooling louver grilles */}
          {[32, 92, 152].map((gx) => (
            <g key={gx}>
              <rect x={gx} y="78" width="46" height="32" rx="3" fill="#e6d3bd" stroke="#85656b" strokeWidth="1.2" />
              {[84, 90, 96, 102].map((gy) => (
                <line key={gy} x1={gx + 4} y1={gy} x2={gx + 42} y2={gy} stroke="#73515c" strokeWidth="1.5" />
              ))}
            </g>
          ))}

          {/* Rose Express circular crest medallion on locomotive flank */}
          <g transform="translate(224 142)">
            <circle r="15" fill="#fff6eb" stroke="#e8b86d" strokeWidth="2.2" />
            <circle r="11.5" fill="none" stroke="#a82848" strokeWidth="1" strokeDasharray="2 1.8" />
            <path
              d="M0 -6 c2.5 0 4.3-1.8 4.3-4.1 0-1.5-.8-2.6-2-3.2 -.6.9-1.4 1.3-2.3 1.3s-1.7-.4-2.3-1.3c-1.2.6-2 1.7-2 3.2 0 2.3 1.8 4.1 4.3 4.1Z"
              transform="translate(0 7.5)"
              fill="#c9365e"
            />
            <text y="8.5" textAnchor="middle" className="rx-crest-no">
              48
            </text>
          </g>

          {/* Cab entry door + chrome vertical handrails */}
          <rect x="252" y="74" width="22" height="84" rx="2" fill="none" stroke="#5c283e" strokeWidth="1.4" />
          <rect x="256" y="80" width="14" height="28" rx="2.5" className="rx-window" />
          <rect x="256" y="80" width="14" height="28" rx="2.5" className="rx-window-glow" />
          <line x1="249" y1="86" x2="249" y2="155" stroke="#f2dfb8" strokeWidth="2" />
          <line x1="277" y1="86" x2="277" y2="155" stroke="#f2dfb8" strokeWidth="2" />

          {/* Cab side sliding window + driver with railway cap */}
          <rect x="284" y="76" width="38" height="32" rx="4" className="rx-window" />
          <rect x="284" y="76" width="38" height="32" rx="4" className="rx-window-glow" />
          <g className="rx-pax" fill="#46253c">
            <path d="M297 86 h14 l3 3 h-17 Z" />
            <circle cx="304" cy="94" r="5" />
            <path d="M294 108 q10 -11 20 0z" />
          </g>
          <rect x="284" y="76" width="38" height="32" rx="4" fill="none" stroke="#5c283e" strokeWidth="1.6" />

          {/* Angled wraparound front windshield + wiper */}
          <path d="M327 75 L340 75 L350 107 L327 107 Z" fill="url(#rxGlass)" stroke="#522136" strokeWidth="1.8" />
          <path d="M331 77 L336 77 L342 105 L337 105 Z" fill="#fff8ee" opacity="0.28" />
          <line x1="344" y1="106" x2="337" y2="85" stroke="#2c1a2d" strokeWidth="1.6" />

          {/* Twin glowing front headlights + ruby marker light */}
          <rect x="357" y="114" width="11" height="19" rx="3" fill="#2c1a2d" stroke="#e8b86d" strokeWidth="1" />
          <circle cx="363.5" cy="119.5" r="3.4" className="rx-headlight" />
          <circle cx="363.5" cy="127.5" r="3.4" className="rx-headlight" />
          <circle cx="361" cy="144" r="2.2" fill="#ff5470" />

          {/* Number plate on side */}
          <rect x="64" y="135" width="96" height="17" rx="3" fill="#2c1727" stroke="#f0b13a" strokeWidth="1.1" />
          <text x="112" y="147" textAnchor="middle" className="rx-train-label">
            ROSE · 2026
          </text>

          {/* Heavy front pilot / cowcatcher + coupler */}
          <path d="M352 167 L384 188 H346 L342 167 Z" fill="#2b1b2d" stroke="#533d52" strokeWidth="1.2" />
          <path d="M358 171 L376 184M352 175 L368 186" stroke="#f0b13a" strokeWidth="2.4" />
          <rect x="368" y="159" width="16" height="8" rx="2" fill="#1e1320" stroke="#755b70" strokeWidth="1.2" />

          {/* Heavy fuel tank slung between the two Co-Co bogies */}
          <rect x="136" y="167" width="84" height="22" rx="4" fill="#261828" stroke="#4f3950" strokeWidth="1.4" />
          <rect x="148" y="172" width="60" height="4" rx="2" fill="#463149" />
          <circle cx="208" cy="181" r="3.5" fill="#e8b86d" opacity="0.7" />

          {/* Twin 3-axle Co-Co diesel bogies */}
          <LocoBogie x={18} />
          <LocoBogie x={232} sparkWheel />
        </g>
      </svg>
        <div className="rx-headlight-flare" aria-hidden="true" />
      </div>
    </div>
  );
}
