/**
 * Painterly Makoto Shinkai-inspired multi-depth parallax layers (inline SVG masks).
 * Rendered via GPU `transform: translate3d()` in World.jsx for locked 60fps performance.
 * Includes sunlit alpine mountain rim highlights, wooded foothills, detailed Thai-Japanese
 * riverside skyline (temple spire, cable-stayed bridge pylon, water tower, palms),
 * warm twilight windows, slender railway catenary gantries, and meadow grass silhouettes.
 */
const svg = (w, h, body) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`,
  )}")`;

export const LAYERS = [
  {
    id: "mountains",
    speed: 0.032,
    height: "50%",
    color: "var(--far)",
    opacity: 0.56,
    mask: svg(
      1800,
      440,
      `<path fill='#fff' d='M0 440 L0 302 C88 282 146 218 225 186 C292 158 340 162 402 204 C462 244 514 238 574 198 C652 146 738 78 848 74 C944 70 1004 148 1082 182 C1154 214 1216 184 1296 146 C1374 110 1446 102 1528 136 C1620 174 1702 262 1800 302 L1800 440 Z'/>`,
    ),
    tile: "1800px 100%",
  },
  {
    id: "mountains-rim",
    speed: 0.032,
    height: "50%",
    color: "var(--light)",
    opacity: 0.34,
    mask: svg(
      1800,
      440,
      `<path fill='none' stroke='#fff' stroke-width='9' stroke-linecap='round' d='M160 220 C215 182 285 156 355 174 M665 138 C742 84 824 72 908 86 M1275 156 C1365 112 1444 102 1538 140'/>`,
    ),
    tile: "1800px 100%",
  },
  {
    id: "hills",
    speed: 0.105,
    height: "36%",
    color: "var(--far)",
    opacity: 0.84,
    mask: svg(
      1440,
      340,
      `<g fill='#fff'>
        <path d='M0 340 L0 212 C128 176 226 128 368 144 C504 158 582 216 724 186 C862 156 972 114 1126 142 C1268 168 1352 222 1440 212 L1440 340 Z'/>
        <path d='M195 162 l8-16 8 16zm24 -6 l10-20 10 20zm28 -4 l7-14 7 14zm380 44 l9-18 9 18zm22 4 l7-14 7 14zm312 -52 l11-22 11 22zm28 -6 l8-16 8 16zm26 4 l9-18 9 18z' opacity='0.88'/>
      </g>`,
    ),
    tile: "1440px 100%",
  },
  {
    id: "town",
    speed: 0.25,
    height: "25%",
    color: "var(--near)",
    opacity: 0.88,
    mask: svg(
      1440,
      250,
      `<g fill='#fff'>
        <path d='M0 250 L0 206 Q84 184 168 202 T352 198 T548 204 T764 196 T996 202 T1230 194 T1440 206 L1440 250 Z'/>
        <rect x='42' y='142' width='46' height='108' rx='2'/>
        <rect x='94' y='158' width='52' height='92' rx='2'/>
        <path d='M166 250 V168 L194 142 L222 168 V250 Z'/>
        <path d='M186 142 L194 102 L202 142 Z'/>
        <path d='M176 154 H212 L194 128 Z'/>
        <rect x='254' y='168' width='80' height='82' rx='2'/>
        <path d='M250 168 L294 148 L338 168 Z'/>
        <path d='M388 250 V142 L396 142 L398 92 L404 92 L406 142 L414 142 V250 Z'/>
        <path d='M398 106 L342 198 M404 106 L460 198 M398 124 L356 198 M404 124 L446 198' stroke='#fff' stroke-width='1.5'/>
        <rect x='518' y='128' width='40' height='122' rx='2'/>
        <rect x='564' y='152' width='66' height='98' rx='2'/>
        <rect x='638' y='112' width='50' height='138' rx='2'/>
        <rect x='659' y='84' width='4' height='30'/>
        <path d='M738 250 V164 L774 140 L810 164 V250 Z'/>
        <path d='M864 250 C862 214 868 188 874 166 M874 166 C856 154 842 158 836 168 M874 166 C860 144 848 142 842 148 M874 166 C888 146 904 148 912 158 M874 166 C894 160 908 168 914 178' stroke='#fff' stroke-width='3.5' stroke-linecap='round' fill='none'/>
        <rect x='956' y='142' width='58' height='108' rx='2'/>
        <rect x='1022' y='162' width='44' height='88' rx='2'/>
        <rect x='1088' y='148' width='22' height='18' rx='6'/>
        <path d='M1092 166 L1086 250 M1106 166 L1112 250 M1090 192 H1108 M1088 216 H1110' stroke='#fff' stroke-width='2.4'/>
        <path d='M1156 250 V156 L1190 132 L1224 156 V250 Z'/>
        <rect x='1244' y='166' width='68' height='84' rx='2'/>
        <rect x='1322' y='152' width='46' height='98' rx='2'/>
      </g>`,
    ),
    tile: "1440px 100%",
  },
  {
    id: "citylights",
    speed: 0.25,
    height: "25%",
    color: "var(--light)",
    opacity: 0.9,
    mask: svg(
      1440,
      250,
      `<g fill='#fff'>
        <rect x='50' y='154' width='4' height='5'/><rect x='60' y='154' width='4' height='5'/><rect x='72' y='168' width='4' height='5'/>
        <rect x='50' y='180' width='4' height='5'/><rect x='104' y='170' width='5' height='4'/><rect x='124' y='170' width='5' height='4'/>
        <rect x='114' y='184' width='5' height='4'/><rect x='268' y='180' width='6' height='4'/><rect x='290' y='180' width='6' height='4'/>
        <rect x='310' y='192' width='6' height='4'/><circle cx='401' cy='90' r='3'/><rect x='528' y='142' width='4' height='5'/>
        <rect x='540' y='156' width='4' height='5'/><rect x='528' y='172' width='4' height='5'/><rect x='578' y='166' width='5' height='4'/>
        <rect x='598' y='166' width='5' height='4'/><rect x='648' y='126' width='5' height='5'/><rect x='666' y='126' width='5' height='5'/>
        <rect x='648' y='144' width='5' height='5'/><rect x='666' y='158' width='5' height='5'/><circle cx='661' cy='83' r='3'/>
        <rect x='968' y='156' width='5' height='4'/><rect x='988' y='156' width='5' height='4'/><rect x='978' y='172' width='5' height='4'/>
        <rect x='1034' y='176' width='4' height='5'/><rect x='1258' y='178' width='6' height='4'/><rect x='1282' y='178' width='6' height='4'/>
        <rect x='1334' y='166' width='5' height='5'/><rect x='1348' y='180' width='5' height='5'/>
      </g>`,
    ),
    tile: "1440px 100%",
  },
  {
    id: "poles",
    speed: 0.76,
    height: "44%",
    color: "var(--near)",
    opacity: 0.48,
    mask: svg(
      540,
      400,
      `<g fill='#fff'>
        <rect x='16' y='44' width='2.6' height='356'/>
        <rect x='22' y='44' width='1.4' height='356' opacity='0.6'/>
        <path d='M16 74 L23 86 M16 112 L23 124 M16 150 L23 162 M16 188 L23 200' stroke='#fff' stroke-width='1.1' fill='none' opacity='0.65'/>
        <rect x='8' y='52' width='38' height='2'/>
        <rect x='12' y='74' width='30' height='1.4'/>
        <path d='M20 54 Q280 102 556 54' stroke='#fff' stroke-width='1.1' fill='none' opacity='0.82'/>
        <path d='M20 75 Q280 118 556 75' stroke='#fff' stroke-width='0.8' fill='none' opacity='0.5'/>
      </g>`,
    ),
    tile: "540px 100%",
  },
  {
    id: "bushes",
    front: true,
    speed: 1.5,
    height: "11%",
    color: "var(--near)",
    opacity: 0.62,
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
