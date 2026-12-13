
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

function IntroLoader({ onComplete }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const duration = 2200
    const interval = 20
    const increment = (interval / duration) * 100

    const timer = setInterval(() => {
      setProgress((current) => {
        const next = Math.min(current + increment, 100)

        if (next >= 100) {
          clearInterval(timer)

          setTimeout(onComplete, 400)
        }

        return next
      })
    }, interval)

    return () => clearInterval(timer)
  }, [onComplete])

  return (
    <AnimatePresence>
      {progress < 100 && (
        <motion.div
          className="intro-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ duration: 0.6 }}
        >
          <div className="loader-content">

            <motion.div
              className="loader-symbol"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              AH<span>.</span>
            </motion.div>

            <motion.p
              className="loader-caption"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              INITIALIZING DIGITAL EXPERIENCE
            </motion.p>

            <div className="loader-progress-track">
              <motion.div
                className="loader-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="loader-footer">
              <span>ABDUL HAMID SAYYED</span>
              <span>{Math.floor(progress)}%</span>
            </div>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default IntroLoader
