// src/Footer.jsx - the end of the page: the ground on which the bunny walks, where to follow Rose, who made the site and whose the pictures are
import Made from "./Made.jsx";
import WalkingBunny from "./WalkingBunny.jsx";
import "./Footer.css";

const rose = [
  ["Instagram", "https://www.instagram.com/rose.bnk48office/"],
  ["TikTok", "https://www.tiktok.com/@rose.bnk48official"],
  ["Facebook", "https://www.facebook.com/rose.bnk48official"],
  ["iAM48", "https://app.bnk48.com/member-profile/157"],
];

const Footer = () => (
  <footer className="ft">
    <WalkingBunny />
    <div className="ft-ground">
      <ul><li>ติดตามโรส</li>{rose.map(([name, href]) => <li key={name}><a href={href} target="_blank" rel="noopener noreferrer">{name}</a></li>)}</ul>
      <p><Made /></p>
      <p>Original Content &amp; Artist © by Independent Artist Management (iAM).</p>
    </div>
  </footer>
);

export default Footer;
