/**
 * Crisp bespoke SVG icons & 13 collectible railway station stamp emblems.
 * Zero emojis anywhere in the UI.
 */
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const IconHorn = ({ size = 18 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M4 13.5v-3l9-4v11l-9-4Z" />
    <path d="M13 8.5c2.2 0 4-1.5 5-2.5v12c-1-1-2.8-2.5-5-2.5" />
    <path d="M20.5 9.5c.9 1.4.9 3.6 0 5" />
    <path d="M6.5 14.6 8 18.5h2.2l-1-3" />
  </svg>
);

export const IconTrain = ({ size = 18 }) => (
  <svg width={size} height={size} {...base}>
    <rect x="4" y="3.5" width="16" height="13.5" rx="3" />
    <path d="M4 11h16" />
    <path d="M8.5 7.2h7" />
    <circle cx="8" cy="14" r="1" fill="currentColor" stroke="none" />
    <circle cx="16" cy="14" r="1" fill="currentColor" stroke="none" />
    <path d="M7.5 17 5.5 20.5M16.5 17l2 3.5M6.5 19.5h11" />
  </svg>
);

export const IconWindow = ({ size = 18 }) => (
  <svg width={size} height={size} {...base}>
    <rect x="3.5" y="4" width="17" height="15" rx="3" />
    <path d="M12 4v15M3.5 13.5h17" />
    <path d="M6.5 7.5 9 10M15 7.5l2.5 2.5" strokeOpacity="0.6" />
  </svg>
);

export const IconSoundOn = ({ size = 18 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
    <path d="M16.5 9a4.5 4.5 0 0 1 0 6" />
    <path d="M19 6.5a8 8 0 0 1 0 11" />
  </svg>
);

export const IconSoundOff = ({ size = 18 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
    <path d="m16.5 9.5 4.5 5M21 9.5l-4.5 5" />
  </svg>
);

export const IconTicket = ({ size = 18 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 1 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 1 0 0-4V8Z" />
    <path d="M15 6.5v11" strokeDasharray="2 2.5" />
  </svg>
);

export const IconFirework = ({ size = 18 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    <path d="m5.6 5.6 2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
    <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
  </svg>
);

export const IconRose = ({ size = 18 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M12 13.5c3.2 0 5.5-2.3 5.5-5.3 0-1.9-1-3.4-2.5-4.2-.8 1.2-1.8 1.7-3 1.7S9.8 5.2 9 4C7.5 4.8 6.5 6.3 6.5 8.2c0 3 2.3 5.3 5.5 5.3Z" />
    <path d="M10 8.5c.8 1 3.2 1 4 0" />
    <path d="M12 13.5V21" />
    <path d="M12 17.5c2.2 0 3.8-1 4.5-2.3-1.8-.3-3.5.3-4.5 2.3Z" />
    <path d="M12 18.5c-2.2 0-3.8-1-4.5-2.3 1.8-.3 3.5.3 4.5 2.3Z" />
  </svg>
);

export const IconStampEmpty = ({ size = 26 }) => (
  <svg width={size} height={size} {...base}>
    <circle cx="12" cy="12" r="8.5" strokeDasharray="2.5 3" strokeOpacity="0.65" />
    <path d="M12 8.5v7M8.5 12h7" strokeOpacity="0.45" />
  </svg>
);

export const IconUpload = ({ size = 16 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M12 15V4.5M8 8.5l4-4 4 4" />
    <path d="M4.5 15.5v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2.5" />
  </svg>
);

export const IconCinema = ({ size = 16 }) => (
  <svg width={size} height={size} {...base}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M7 9.5v5l4.5-2.5L7 9.5Z" fill="currentColor" stroke="none" />
    <path d="M14.5 9.5h2.5M14.5 14.5h2.5" />
  </svg>
);

export const IconMiniTrain = () => (
  <svg width="56" height="15" viewBox="0 0 56 15" fill="none" aria-hidden="true">
    <rect x="1" y="3.5" width="17" height="8" rx="1.6" fill="currentColor" opacity="0.62" />
    <rect x="1" y="9" width="17" height="2" fill="#e85d82" />
    <rect x="20" y="3.5" width="17" height="8" rx="1.6" fill="currentColor" opacity="0.82" />
    <rect x="20" y="9" width="17" height="2" fill="#e85d82" />
    <path d="M39 3.5h11l4.5 4.2v3.8H39v-8Z" fill="currentColor" />
    <path d="M47 3.5h3l4.5 4.2v3.8H47v-8Z" fill="#f0b13a" />
    <rect x="41.5" y="5.2" width="6.5" height="2.6" rx="0.6" fill="#1b1019" />
    <circle cx="53.5" cy="9.2" r="1.4" fill="#fff3d1" />
  </svg>
);

export const IconPlay = ({ size = 15 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M7 5.5 18 12 7 18.5v-13Z" fill="currentColor" stroke="none" />
  </svg>
);

export const IconPause = ({ size = 15 }) => (
  <svg width={size} height={size} {...base}>
    <rect x="6.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" />
    <rect x="14" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" />
  </svg>
);

export const IconCalendar = ({ size = 14 }) => (
  <svg width={size} height={size} {...base}>
    <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
    <path d="M8 3v4M16 3v4M3.5 10h17" />
  </svg>
);

export const IconMapPin = ({ size = 14 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M12 21s6.5-5.6 6.5-11A6.5 6.5 0 1 0 5.5 10c0 5.4 6.5 11 6.5 11Z" />
    <circle cx="12" cy="10" r="2.2" />
  </svg>
);

export const IconChevronLeft = ({ size = 16 }) => (
  <svg width={size} height={size} {...base}>
    <path d="m14.5 6-6 6 6 6" />
  </svg>
);

export const IconChevronRight = ({ size = 16 }) => (
  <svg width={size} height={size} {...base}>
    <path d="m9.5 6 6 6-6 6" />
  </svg>
);

export const IconExternal = ({ size = 14 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M14 4.5h5.5V10M19.5 4.5 11 13" />
    <path d="M16 14v4a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V9.5A1.5 1.5 0 0 1 6 8h4" />
  </svg>
);

export const IconDownload = ({ size = 15 }) => (
  <svg width={size} height={size} {...base}>
    <path d="M12 4.5v10.5M7.8 11.2 12 15.4l4.2-4.2" />
    <path d="M4.5 16.5v1.5a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-1.5" />
  </svg>
);

const STAMP_PATHS = {
  sunrise: (
    <>
      <path d="M3 16h18M5 19.5h14" />
      <path d="M7.5 16a4.5 4.5 0 0 1 9 0" />
      <path d="M12 6.5v2.5M6.3 9.2l1.7 1.7M17.7 9.2 16 10.9" />
    </>
  ),
  letter: (
    <>
      <rect x="3.5" y="6" width="17" height="12" rx="2" />
      <path d="m4.5 7 7.5 5.5L19.5 7" />
      <path d="M12 14.8c1.2-1 2.2-1.8 2.2-2.7a1.3 1.3 0 0 0-2.2-.9 1.3 1.3 0 0 0-2.2.9c0 .9 1 1.7 2.2 2.7Z" fill="currentColor" stroke="none" />
    </>
  ),
  blossom: (
    <>
      <circle cx="12" cy="12" r="2" />
      <path d="M12 10c-2-3.8-.5-6.5 0-6.5s2 2.7 0 6.5Z" />
      <path d="M14 11.4c3.6-2 6.3-.5 6.3 0s-2.7 2-6.3 0Z" />
      <path d="M13.2 13.7c2 3.6.5 6.3 0 6.3s-2-2.7 0-6.3Z" />
      <path d="M10 12.6c-3.6 2-6.3.5-6.3 0s2.7-2 6.3 0Z" />
      <path d="M10.4 10.2C7.2 7.6 5.2 8.7 5.5 9.2s2.5 1.8 4.9 1Z" />
    </>
  ),
  wave: (
    <>
      <path d="M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      <path d="M3 17.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      <path d="M5 9.5a7 7 0 0 1 14 0" />
      <path d="M8.5 9.5v-3M12 9.5V5M15.5 9.5v-3" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19c1-7 6-12 14-14-1 8-6 13-14 14Z" />
      <path d="M5 19 15 9" />
    </>
  ),
  umbrella: (
    <>
      <path d="M4 12a8 8 0 0 1 16 0H4Z" />
      <path d="M12 4v14a2 2 0 0 1-4 0" />
      <path d="M6.5 16v1.5M17.5 15.5V17" />
    </>
  ),
  rainbow: (
    <>
      <path d="M4 17a8 8 0 0 1 16 0" />
      <path d="M7 17a5 5 0 0 1 10 0" />
      <path d="M10 17a2 2 0 0 1 4 0" />
      <path d="M3 17h18" />
    </>
  ),
  sunflower: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
    </>
  ),
  maple: (
    <>
      <path d="M12 3.5 14 8l4-1-2 4 3.5 2.5-4.5 1.5.5 2.5-3.5-1.5-3.5 1.5.5-2.5-4.5-1.5L8 11 6 7l4 1 2-4.5Z" />
      <path d="M12 15v5.5" />
    </>
  ),
  crescent: (
    <>
      <path d="M18 14.5A6.8 6.8 0 0 1 9.5 6a6.8 6.8 0 1 0 8.5 8.5Z" />
      <path d="M16.5 5v3M15 6.5h3" />
    </>
  ),
  lantern: (
    <>
      <path d="M12 3v2.5M9 5.5h6M9 17.5h6M12 17.5V21" />
      <rect x="7" y="5.5" width="10" height="12" rx="5" />
      <path d="M7.5 11.5h9" />
    </>
  ),
  sparkle: (
    <>
      <path d="m12 3 1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9L12 3Z" />
      <path d="M18.5 4v3M17 5.5h3M5.5 16.5v2.5M4.25 17.75h2.5" />
    </>
  ),
  rose: (
    <>
      <path d="M12 13.5c3.2 0 5.5-2.3 5.5-5.3 0-1.9-1-3.4-2.5-4.2-.8 1.2-1.8 1.7-3 1.7S9.8 5.2 9 4C7.5 4.8 6.5 6.3 6.5 8.2c0 3 2.3 5.3 5.5 5.3Z" />
      <path d="M10 8.5c.8 1 3.2 1 4 0" />
      <path d="M12 13.5V20.5" />
      <path d="M12 17c2.1 0 3.6-.9 4.2-2.1-1.7-.3-3.3.3-4.2 2.1Z" />
      <path d="M12 18c-2.1 0-3.6-.9-4.2-2.1 1.7-.3 3.3.3 4.2 2.1Z" />
    </>
  ),
};

export function StampIcon({ name, size = 24 }) {
  return (
    <svg width={size} height={size} {...base}>
      {STAMP_PATHS[name] ?? STAMP_PATHS.rose}
    </svg>
  );
}
