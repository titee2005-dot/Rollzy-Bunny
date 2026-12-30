// src/ThemeIcon.jsx - a moon that turns into a sun
function ThemeIcon() {
  return (
    <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true">
      <mask id="theme-moon">
        <rect width="24" height="24" fill="#fff" />
        <circle className="theme-bite" cx="16.4" cy="8" r="6.7" fill="#000" />
      </mask>
      <g mask="url(#theme-moon)"><circle className="theme-disc" cx="12" cy="12" r="8" fill="currentColor" /></g>
      <path className="theme-rays" d="M12 2.4v2M12 19.6v2M2.4 12h2M19.6 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M5.2 18.8l1.4-1.4M17.4 6.6l1.4-1.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default ThemeIcon;
