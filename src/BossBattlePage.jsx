import React from 'react';
import Made from "./Made.jsx";
import Navbar from './Navbar.jsx';
import BossBattle from './BossBattle.jsx';

function BossBattlePage() {
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="page-wrapper">
      <Navbar activeId="boss-battle" />
      <BossBattle />
      <footer className="footer">
        <p className="footer-line1"><Made /></p>
        <p className="footer-line2">Original Content &amp; Artist © by Independent Artist Management (iAM).</p>
      </footer>
    </div>
  );
}

export default BossBattlePage;
