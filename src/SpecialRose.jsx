// src/SpecialRose.jsx - the rose on the Special button: it stands still; under the mouse, or when its menu opens, it draws itself once and its two sparkles twinkle (Navbar.css)
// rose: Lucide (lucide.dev, ISC licence). Sparkle: Lucide Animated (github.com/pqoqubbw/icons, MIT licence)
const SPARKLE = "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z";

function SpecialRose() {
  return (
    <svg className="special-rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path className="special-fill" d="M17 6h1a4 4 0 0 1 1.42 7.74l-2.29.87a6 6 0 0 1-5.339-10.68A6 6 0 0 1 20 6z" />
      <path className="special-line" pathLength="1" d="M9.77 12C4 15 2 22 2 22" />
      <path className="special-line" pathLength="1" d="M4.5 17c2.8-.5 4.4 0 5.5.8s1.8 2.2 2.3 3.7c-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2" />
      <path className="special-line" pathLength="1" d="M17 6h1a4 4 0 0 1 1.42 7.74l-2.29.87a6 6 0 0 1-5.339-10.68l2.069-1.31" />
      <path className="special-line" pathLength="1" d="M17 10h-1a4 4 0 1 1 4-4v.534" />
      <circle className="special-line" pathLength="1" cx="17" cy="8" r="2" />
      <g transform="translate(-.6 -.2) scale(.36)"><path className="special-star" d={SPARKLE} /></g>
      <g transform="translate(16.6 16.2) scale(.32)"><path className="special-star" d={SPARKLE} /></g>
    </svg>
  );
}

export default SpecialRose;
