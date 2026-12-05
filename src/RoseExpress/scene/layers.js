/**
 * Foreground railway parallax layers (inline SVG masks rendered via GPU `translate3d`).
 * Distant mountains, terraced waterfall cliffs, shimmering river reflections, and hero
 * gouache trees are rendered by the 60fps painterly `ScenicCanvas`.
 */
const svg = (w, h, body) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`,
  )}")`;

export const LAYERS = [
  {
    id: "poles",
    speed: 0.76,
    height: "42%",
    color: "var(--near)",
    opacity: 0.34,
    mask: svg(
      540,
      400,
      `<g fill='#fff'>
        <rect x='16' y='44' width='2.4' height='356'/>
        <rect x='22' y='44' width='1.2' height='356' opacity='0.55'/>
        <path d='M16 74 L23 86 M16 112 L23 124 M16 150 L23 162 M16 188 L23 200' stroke='#fff' stroke-width='1.1' fill='none' opacity='0.6'/>
        <rect x='8' y='52' width='38' height='1.8'/>
        <rect x='12' y='74' width='30' height='1.2'/>
        <path d='M20 54 Q280 100 556 54' stroke='#fff' stroke-width='1' fill='none' opacity='0.72'/>
        <path d='M20 75 Q280 116 556 75' stroke='#fff' stroke-width='0.75' fill='none' opacity='0.44'/>
      </g>`,
    ),
    tile: "540px 100%",
  },
  {
    id: "bushes",
    front: true,
    speed: 1.5,
    height: "10%",
    color: "var(--near)",
    opacity: 0.52,
    mask: svg(
      1600,
      120,
      `<g fill='#fff'>
        <path d='M16 120 C36 74 106 58 172 74 C218 54 292 68 322 120 Z'/>
        <path d='M420 120 C424 94 432 82 436 72 C436 86 440 102 444 120 Z M448 120 C454 96 466 86 474 78 C468 94 464 108 464 120 Z'/>
        <path d='M740 120 C775 68 850 56 910 80 C955 62 1020 74 1055 120 Z'/>
        <path d='M1180 120 V82 H1190 V120 Z'/>
        <path d='M1320 120 C1355 78 1425 66 1490 88 C1535 76 1575 90 1595 120 Z'/>
      </g>`,
    ),
    tile: "1600px 100%",
  },
];
