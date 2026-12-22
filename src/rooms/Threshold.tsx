import { motion } from 'framer-motion'
import { birthdayConfig } from '../config/birthdayConfig'

type Props = { onEnter: () => void }

export default function Threshold({ onEnter }: Props) {
  return (
    <section className="threshold room-screen" aria-labelledby="threshold-title">
      <div className="fireflies" aria-hidden="true">
        {Array.from({ length: 10 }, (_, index) => (
          <i key={index} style={{ '--i': index } as React.CSSProperties} />
        ))}
      </div>
      <motion.div
        className="threshold-content"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2 }}
      >
        <p id="threshold-title" className="threshold-copy">{birthdayConfig.threshold.copy}</p>
        <button className="archway" type="button" onClick={onEnter} aria-label={birthdayConfig.threshold.button}>
          <svg viewBox="0 0 280 390" role="img" aria-label="Glowing brass archway">
            <defs>
              <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#F1CF8A" />
                <stop offset=".45" stopColor="#C88A3E" />
                <stop offset="1" stopColor="#7A5128" />
              </linearGradient>
              <radialGradient id="doorGlow">
                <stop stopColor="#F1D38C" stopOpacity=".95" />
                <stop offset=".55" stopColor="#C88A3E" stopOpacity=".38" />
                <stop offset="1" stopColor="#120E0C" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="140" cy="330" rx="120" ry="50" fill="url(#doorGlow)" />
            <path d="M58 350V126C58 68 94 38 140 38s82 30 82 88v224" fill="none" stroke="url(#brass)" strokeWidth="12" />
            <path d="M72 350V129c0-48 27-78 68-78s68 30 68 78v221" fill="rgba(18,14,12,.72)" stroke="#120E0C" strokeWidth="5" />
            <path d="M140 52v298M72 350h136" fill="none" stroke="#C88A3E" strokeOpacity=".45" strokeWidth="2" />
          </svg>
        </button>
        <button className="primary-button" type="button" onClick={onEnter}>
          {birthdayConfig.threshold.button}
        </button>
      </motion.div>
    </section>
  )
}
