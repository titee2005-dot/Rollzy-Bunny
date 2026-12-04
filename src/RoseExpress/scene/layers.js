/**
 * Painterly Makoto Shinkai-inspired procedural parallax layers (inline SVG masks).
 * Flowing organic mountain ranges, misty valley ridges, Thai-Japanese twilight skyline,
 * warm city window lights at night, and slender architectural railway catenary gantries.
 */
const svg = (w, h, body) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`,
  )}")`;

export const LAYERS = [
  {
    id: "mountains",
    speed: 0.035,
    height: "48%",
    color: "var(--far)",
    opacity: 0.46,
    mask: svg(
      1800,
      420,
      `<path fill='#fff' d='M0 420 L0 285 C95 270 165 182 270 168 C375 154 435 232 545 215 C655 198 730 92 860 88 C990 84 1060 194 1175 186 C1290 178 1365 112 1495 128 C1610 142 1695 245 1800 285 L1800 420 Z'/>`,
    ),
    tile: "1800px 100%",
  },
  {
    id: "hills",
    speed: 0.11,
    height: "34%",
    color: "var(--far)",
    opacity: 0.78,
    mask: svg(
      1440,
      320,
      `<path fill='#fff' d='M0 320 L0 205 C140 168 235 126 375 142 C515 158 585 210 725 184 C865 158 970 112 1125 138 C1265 162 1350 218 1440 205 L1440 320 Z'/>`,
    ),
    tile: "1440px 100%",
  },
  {
    id: "town",
    speed: 0.26,
    height: "24%",
    color: "var(--near)",
    opacity: 0.86,
    mask: svg(
      1280,
      240,
      `<g fill='#fff'>
        <path d='M0 240 L0 198 Q75 178 150 194 T310 192 T490 196 T690 190 T900 196 T1110 188 T1280 198 L1280 240 Z'/>
        <rect x='46' y='136' width='44' height='104' rx='2'/>
        <rect x='98' y='152' width='52' height='88' rx='2'/>
        <path d='M168 240 V156 L194 134 L220 156 V240 Z'/>
        <path d='M188 134 L194 114 L200 134 Z'/>
        <rect x='258' y='162' width='78' height='78' rx='2'/>
        <path d='M388 240 V142 Q408 132 428 142 V240 Z'/>
        <rect x='406' y='108' width='4' height='30'/>
        <rect x='518' y='124' width='38' height='116' rx='2'/>
        <rect x='562' y='148' width='64' height='92' rx='2'/>
        <rect x='634' y='112' width='48' height='128' rx='2'/>
        <rect x='654' y='88' width='4' height='26'/>
        <path d='M738 240 V160 L772 138 L806 160 V240 Z'/>
        <path d='M864 240 C860 200 842 184 854 168 C866 152 894 152 908 170 C922 186 908 206 902 240 Z'/>
        <rect x='956' y='140' width='56' height='100' rx='2'/>
        <rect x='1020' y='158' width='44' height='82' rx='2'/>
        <path d='M1098 240 V150 L1132 126 L1166 150 V240 Z'/>
        <rect x='1184' y='164' width='62' height='76' rx='2'/>
      </g>`,
    ),
    tile: "1280px 100%",
  },
  {
    id: "citylights",
    speed: 0.26,
    height: "24%",
    color: "var(--light)",
    opacity: 0.85,
    mask: svg(
      1280,
      240,
      `<g fill='#fff'>
        <rect x='54' y='148' width='4' height='5'/><rect x='64' y='148' width='4' height='5'/><rect x='76' y='162' width='4' height='5'/>
        <rect x='54' y='174' width='4' height='5'/><rect x='108' y='164' width='5' height='4'/><rect x='128' y='164' width='5' height='4'/>
        <rect x='118' y='178' width='5' height='4'/><rect x='272' y='174' width='6' height='4'/><rect x='294' y='174' width='6' height='4'/>
        <rect x='314' y='186' width='6' height='4'/><rect x='528' y='138' width='4' height='5'/><rect x='540' y='152' width='4' height='5'/>
        <rect x='528' y='168' width='4' height='5'/><rect x='576' y='162' width='5' height='4'/><rect x='596' y='162' width='5' height='4'/>
        <rect x='644' y='126' width='5' height='5'/><rect x='662' y='126' width='5' height='5'/><rect x='644' y='144' width='5' height='5'/>
        <rect x='662' y='158' width='5' height='5'/><rect x='654' y='88' width='4' height='4'/>
        <rect x='968' y='154' width='5' height='4'/><rect x='988' y='154' width='5' height='4'/><rect x='978' y='170' width='5' height='4'/>
        <rect x='1032' y='172' width='4' height='5'/><rect x='1198' y='176' width='6' height='4'/><rect x='1222' y='176' width='6' height='4'/>
      </g>`,
    ),
    tile: "1280px 100%",
  },
  {
    id: "poles",
    speed: 0.78,
    height: "44%",
    color: "var(--near)",
    opacity: 0.55,
    mask: svg(
      520,
      400,
      `<g fill='#fff'>
        <rect x='16' y='44' width='3' height='356'/>
        <rect x='22' y='44' width='1.5' height='356' opacity='0.65'/>
        <path d='M16 74 L23 86 M16 112 L23 124 M16 150 L23 162 M16 188 L23 200' stroke='#fff' stroke-width='1.2' fill='none' opacity='0.7'/>
        <rect x='8' y='52' width='38' height='2.2'/>
        <rect x='12' y='74' width='30' height='1.6'/>
        <path d='M20 54 Q270 104 536 54' stroke='#fff' stroke-width='1.2' fill='none' opacity='0.85'/>
        <path d='M20 75 Q270 120 536 75' stroke='#fff' stroke-width='0.9' fill='none' opacity='0.55'/>
      </g>`,
    ),
    tile: "520px 100%",
  },
  {
    id: "bushes",
    front: true,
    speed: 1.55,
    height: "11%",
    color: "var(--near)",
    opacity: 0.65,
    mask: svg(
      1600,
      120,
      `<g fill='#fff'>
        <path d='M20 120 C40 72 110 58 175 74 C220 52 295 66 325 120 Z'/>
        <path d='M740 120 C775 68 850 56 910 80 C955 62 1020 74 1055 120 Z'/>
        <path d='M1320 120 C1355 78 1425 66 1490 88 C1535 76 1575 90 1595 120 Z'/>
      </g>`,
    ),
    tile: "1600px 100%",
  },
];
