
import { lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import TechText from './TechText'
import Orb from './Orb';
import {
  FiArrowDown,
  FiArrowUpRight,
  FiMail,
} from 'react-icons/fi'

const TechCore = lazy(() => import('./TechCore'))

function Hero({ onNavigate }) {
  return (
    <section id="home" className="hero-section">

      <div className="hero-glow hero-glow-one" />
      <div className="hero-glow hero-glow-two" />

      <div className="hero-container">

        {/* Hero text */}
        <div className="hero-content">

          <motion.div
            className="hero-status"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <span className="status-dot" />
            OPEN TO OPPORTUNITIES
          </motion.div>

          <motion.p
            className="hero-eyebrow"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            HELLO, I'M
          </motion.p>

          <motion.h1
            className="hero-title"
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <div className="hero-name">
  <TechText
    text="Abdul Hamid"
    fontSize={150}
    fontWeight={700}
    color="#F5F5F7"
    accentColor="#8B5CF6"
    reach={180}
    softness={0.85}
    specks={5}
    labels={true}
    guides={true}
    draggable={false}
    sweep={false}
    selection={true}
    clickKick={false}
    intro="none"
    style={{ height: 'clamp(85px, 10vw, 125px)' }}
  />

  <TechText
    text="Sayyed."
    fontSize={150}
    fontWeight={700}
    color="#8B5CF6"
    accentColor="#22D3EE"
    reach={180}
    softness={0.85}
    specks={5}
    labels={true}
    guides={true}
    draggable={false}
    sweep={false}
    selection={true}
    clickKick={false}
    intro="none"
    style={{ height: 'clamp(85px, 10vw, 125px)' }}
  />
</div>
          </motion.h1>

          <motion.h2
            className="hero-role"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            Full Stack Developer
          </motion.h2>

          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            I build responsive web applications, integrate
            powerful APIs and explore innovative AI-powered
            experiences. Focused on creating digital products
            that are useful, intuitive and reliable.
          </motion.p>

          {/* Hero buttons */}
          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4 }}
          >
            <button
              className="hero-primary-button"
              onClick={() => onNavigate('projects')}
            >
              Explore Projects
              <FiArrowUpRight />
            </button>

            <a
              href="mailto:sabdulhamid322@gmail.com"
              className="hero-secondary-button"
            >
              <FiMail />
              Contact Me
            </a>
          </motion.div>

          <motion.div
            className="hero-location"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6 }}
          >
            <span>PUNE, MAHARASHTRA, INDIA</span>
            <span className="hero-location-divider" />
            <span>BUILDING FOR THE WEB</span>
          </motion.div>

        </div>

        {/* 3D technology core */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
        >
          <Suspense
            fallback={<div className="tech-core-fallback">AH.</div>}
          >
            <div className="hero-orb-wrapper">
  <Orb
    colors={['#8B5CF6', '#22D3EE', '#312E81']}
    hoverIntensity={1.5}
    rotateOnHover={true}
    forceHoverState={false}
    size={1}
    glow={1.2}
    backgroundColor="rgba(0,0,0,0)"
    followCursor={true}
    clickPulse={true}
    intro={true}
    opacity={1}
  />
</div>
          </Suspense>

          <div className="hero-visual-label">
            <span className="status-dot" />
            INTERACTIVE 3D EXPERIENCE
          </div>
        </motion.div>

      </div>

      {/* Scroll indicator */}
      <button
        className="hero-scroll-indicator"
        onClick={() => onNavigate('about')}
        aria-label="Scroll to about section"
      >
        <span>SCROLL TO EXPLORE</span>
        <FiArrowDown />
      </button>

    </section>
  )
}

export default Hero
