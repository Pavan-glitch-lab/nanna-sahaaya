// src/components/Navbar.jsx
import { useState } from 'react';

export function Navbar({ onScrollToChat }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  return (
    <nav className="navbar" role="navigation" aria-label="ಮುಖ್ಯ ನ್ಯಾವಿಗೇಶನ್">
      <div className="navbar-inner">
        {/* Brand */}
        <a className="navbar-brand" href="#" onClick={(e) => { e.preventDefault(); scrollTo('hero'); }}>
          <div className="navbar-logo-icon" aria-hidden>🤝</div>
          <div>
            <div className="navbar-brand-name">Nanna Sahaaya</div>
            <span className="navbar-brand-kn">ನನ್ನ ಸಹಾಯ</span>
          </div>
        </a>

        {/* Desktop nav links */}
        <ul className="navbar-links" role="list">
          <li><a href="#" onClick={(e) => { e.preventDefault(); scrollTo('hero'); }}>ಮನೆ</a></li>
          <li><a href="#" onClick={(e) => { e.preventDefault(); scrollTo('services'); }}>ಸೇವೆಗಳು</a></li>
          <li><a href="#" onClick={(e) => { e.preventDefault(); scrollTo('how'); }}>ಹೇಗೆ ಬಳಸುವುದು</a></li>
          <li><a href="#" onClick={(e) => { e.preventDefault(); scrollTo('footer'); }}>ನಮ್ಮ ಬಗ್ಗೆ</a></li>
        </ul>

        {/* Actions */}
        <div className="navbar-actions">
          <button className="lang-btn" aria-label="Language: Kannada">🇮🇳 ಕನ್ನಡ</button>
          <button className="avatar-btn" aria-label="User profile">ನ</button>
          {/* Hamburger */}
          <button
            className="hamburger"
            aria-label="ಮೆನು ತೆರೆಯಿರಿ"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`} role="menu">
        <a href="#" role="menuitem" onClick={(e) => { e.preventDefault(); scrollTo('hero'); }}>🏠 ಮನೆ</a>
        <a href="#" role="menuitem" onClick={(e) => { e.preventDefault(); scrollTo('services'); }}>🛎️ ಸೇವೆಗಳು</a>
        <a href="#" role="menuitem" onClick={(e) => { e.preventDefault(); scrollTo('how'); }}>❓ ಹೇಗೆ ಬಳಸುವುದು</a>
        <a href="#" role="menuitem" onClick={(e) => { e.preventDefault(); scrollTo('footer'); }}>ℹ️ ನಮ್ಮ ಬಗ್ಗೆ</a>
      </div>
    </nav>
  );
}
