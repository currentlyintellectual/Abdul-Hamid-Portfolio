
import { useEffect, useState } from 'react'

import Navbar from './components/Navbar'
import IntroLoader from './components/IntroLoader'
import Hero from './components/Hero'

import useLenis from './hooks/useLenis'

const sections = [
  {
    id: 'about',
    number: '01',
    title: 'About Me',
    description:
      'A little about who I am, how I work and what drives me as a developer.',
  },
  {
    id: 'skills',
    number: '02',
    title: 'Skills & Technologies',
    description:
      'The languages, frameworks and tools I use to build digital products.',
  },
  {
    id: 'experience',
    number: '03',
    title: 'Experience',
    description:
      'My professional journey and experience at Verraxis Technology.',
  },
  {
    id: 'projects',
    number: '04',
    title: 'Featured Projects',
    description:
      'A closer look at the products and applications I have worked on.',
  },
  {
    id: 'contact',
    number: '05',
    title: 'Get In Touch',
    description:
      "Have an interesting opportunity or project? Let's connect.",
  },
]

function App() {
  const lenisRef = useLenis()

  const [theme, setTheme] = useState('dark')
  const [introComplete, setIntroComplete] = useState(false)

  // Apply selected theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // Toggle theme
  const handleToggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === 'dark' ? 'light' : 'dark'
    )
  }

  // Smooth navigation
  const handleNavigate = (id) => {
    const target = document.getElementById(id)

    if (target && lenisRef.current) {
      lenisRef.current.scrollTo(target)
    }
  }

  // Complete introduction
  const handleIntroComplete = () => {
    setIntroComplete(true)
  }

  return (
    <div className="site-wrapper">

      {/* Cinematic intro */}
      {!introComplete && (
        <IntroLoader onComplete={handleIntroComplete} />
      )}

      {/* Main navigation */}
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />

      <main>

        {/* Hero section */}
        <Hero onNavigate={handleNavigate} />

        {/* Remaining portfolio sections */}
        <div className="portfolio-content">

          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="portfolio-section"
            >
              <p className="section-label">
                SECTION {section.number}
              </p>

              <h2 className="section-heading">
                {section.title}
                <span className="gradient-text">.</span>
              </h2>

              <p className="section-description">
                {section.description}
              </p>
            </section>
          ))}

        </div>
      </main>

      {/* Footer */}
      <footer className="portfolio-footer">
        <p>
          Designed & developed by Abdul Hamid Sayyed.
        </p>

        <span>© {new Date().getFullYear()}</span>
      </footer>

    </div>
  )
}

export default App
