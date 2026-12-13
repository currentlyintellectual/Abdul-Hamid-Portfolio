
import { useState } from 'react'
import {
  FiSun,
  FiMoon,
  FiMenu,
  FiX,
  FiArrowUpRight,
} from 'react-icons/fi'

const navItems = [
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Experience', id: 'experience' },
  { label: 'Projects', id: 'projects' },
  { label: 'Contact', id: 'contact' },
]

function Navbar({ theme, onToggleTheme, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleNavigation = (id) => {
  onNavigate(id)
  setMenuOpen(false)
}

  return (
    <header className="navbar">
      <div className="navbar-inner">

        {/* Brand */}
        <button
          className="brand"
          onClick={() => handleNavigation('home')}
          aria-label="Go to homepage"
        >
          AH<span>.</span>
        </button>

        {/* Desktop navigation */}
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.id)}
              className="nav-link"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="navbar-actions">

          <button
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title="Toggle theme"
          >
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>

          <button
            className="talk-button"
            onClick={() => handleNavigation('contact')}
          >
            Let's Talk <FiArrowUpRight />
          </button>

          {/* Mobile menu button */}
          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.id)}
              className="mobile-nav-link"
            >
              {item.label}
              <FiArrowUpRight />
            </button>
          ))}
        </nav>
      )}
    </header>
  )
}

export default Navbar
