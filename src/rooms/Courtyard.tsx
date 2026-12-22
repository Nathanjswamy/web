import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { birthdayConfig } from '../config/birthdayConfig'
import { addLanternWish } from '../lib/journeyService'
import type { JourneyState } from '../types/journey'

type Props = {
  journey: JourneyState
  onUpdate: (state: JourneyState) => void
  onNext: () => void
}

type Lantern = { id: string; x: number; y: number; wish: string; animationDelay: number; flightFinished: boolean }
const LANTERN_LIMIT = 13
const LANTERN_FLIGHT_SECONDS = 15

function createLantern(wish: { id: string; wishText: string; createdAt: string }, index: number): Lantern {
  const parsedTime = Date.parse(wish.createdAt)
  const age = Number.isFinite(parsedTime) ? Math.max(0, Date.now() - parsedTime) : 0
  const durationMs = LANTERN_FLIGHT_SECONDS * 1000
  return {
    id: wish.id,
    x: 8 + ((index * 37) % 84),
    y: 34 + ((index * 23) % 40),
    wish: wish.wishText,
    animationDelay: -Math.min(age, durationMs) / 1000,
    flightFinished: age >= durationMs,
  }
}

export default function Courtyard({ journey, onUpdate, onNext }: Props) {
  const [lanterns, setLanterns] = useState<Lantern[]>(() =>
    journey.lanternWishes.slice(-LANTERN_LIMIT).map(createLantern),
  )
  const [customWish, setCustomWish] = useState('')
  const lastRelease = useRef(0)
  const [activeWish, setActiveWish] = useState('')
  const [releaseFeedback, setReleaseFeedback] = useState('')
  const count = Math.min(journey.lanternReleaseCount, LANTERN_LIMIT)
  const curatedReleased = journey.lanternWishes.filter((wish) => !wish.isCustom).length

  const releaseWish = (wishText: string, isCustom: boolean, x: number, y: number) => {
    const now = Date.now()
    if (count >= LANTERN_LIMIT) {
      setReleaseFeedback('All 13 wishes are released. Open the final door when you are ready.')
      return false
    }
    if (now - lastRelease.current < 800) {
      setReleaseFeedback('Give the last lantern a moment to lift, then release another.')
      return false
    }
    lastRelease.current = now
    const wish = addLanternWish(wishText, isCustom)
    onUpdate({
      ...journey,
      lanternWishes: [...journey.lanternWishes, wish],
      lanternReleaseCount: journey.lanternReleaseCount + 1,
    })
    setLanterns((current) => [...current, {
      ...createLantern(wish, current.length),
      x,
      y,
    }])
    setActiveWish(wishText)
    setReleaseFeedback('')
    return true
  }

  const handleCourtyardClick = (event: React.MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement
    if (target.closest('input, button, textarea, .wish-controls')) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    const wishIndex = curatedReleased
    const wishText = birthdayConfig.courtyard.wishes[wishIndex % birthdayConfig.courtyard.wishes.length]
    releaseWish(wishText, false, x, y)
  }

  const submitCustomWish = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = customWish.trim()
    if (!trimmed) {
      setReleaseFeedback('Write a wish first, or tap the courtyard to release a curated one.')
      return
    }
    if (releaseWish(trimmed.slice(0, 180), true, 50, 68)) setCustomWish('')
  }

  return (
    <section
      className="courtyard room-screen"
      aria-labelledby="courtyard-heading"
      tabIndex={0}
      onClick={handleCourtyardClick}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || (event.key !== ' ' && event.key !== 'Enter')) return
        event.preventDefault()
        const wish = birthdayConfig.courtyard.wishes[curatedReleased % birthdayConfig.courtyard.wishes.length]
        releaseWish(wish, false, 50, 55)
      }}
    >
      <div className="room-heading">
        <p className="room-kicker">Room 03</p>
        <h1 id="courtyard-heading">{birthdayConfig.courtyard.heading}</h1>
        <p>{birthdayConfig.courtyard.instruction}</p>
      </div>
      <div className="courtyard-embers" aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => (
          <i
            key={index}
            style={{
              left: `${4 + index * 7}%`,
              animationDuration: `${7 + index * 0.35}s`,
              animationDelay: `${index * -0.7}s`,
            }}
          />
        ))}
      </div>
      <div className="courtyard-arch" aria-hidden="true">
        <svg viewBox="0 0 640 500">
          <path d="M56 500V220C56 83 152 18 320 18s264 65 264 202v280" fill="none" stroke="currentColor" strokeWidth="18" />
          <path d="M84 500V220C84 101 168 48 320 48s236 53 236 172v280" fill="none" stroke="currentColor" strokeOpacity=".38" strokeWidth="3" />
          <path d="M0 500h640" stroke="currentColor" strokeOpacity=".5" strokeWidth="3" />
        </svg>
      </div>
      <div className="lantern-field" aria-live="polite">
        {lanterns.map((lantern) => lantern.flightFinished ? null : (
          <motion.div
            key={lantern.id}
            className="lantern"
            style={{ left: `${lantern.x}%`, top: `${lantern.y}%` }}
            role="img"
            aria-label={`Lantern carrying this wish: ${lantern.wish}`}
            initial={{ opacity: 0, y: 18, scale: 0.76 }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: -(window.innerHeight * 0.9),
              x: [0, 13, -5, 10],
              rotate: [0, 1.4, -1.2, 0],
              scale: [0.76, 1, 1, 0.9],
            }}
            transition={{ duration: LANTERN_FLIGHT_SECONDS, delay: lantern.animationDelay, ease: 'linear', times: [0, 0.08, 0.84, 1] }}
          >
            <LanternArtwork id={lantern.id.replace(/[^a-zA-Z0-9]/g, '')} />
            <span className="lantern-wish">{lantern.wish}</span>
          </motion.div>
        ))}
      </div>
      <form className="wish-controls" onSubmit={submitCustomWish}>
        <label htmlFor="custom-wish">{birthdayConfig.courtyard.inputHint}</label>
        <div className="wish-input-row">
          <input
            id="custom-wish"
            value={customWish}
            onChange={(event) => setCustomWish(event.target.value)}
            maxLength={180}
            placeholder={birthdayConfig.courtyard.inputHint}
          />
          <button type="submit" disabled={count >= LANTERN_LIMIT}>
            Release
          </button>
        </div>
        <p className="character-count">{customWish.length} / 180</p>
        <p className="wish-feedback" role="status">
          {releaseFeedback || (count >= LANTERN_LIMIT
            ? 'All 13 wishes are away.'
            : customWish.trim()
              ? 'Your wish is ready to release.'
              : 'Type a wish, then press Release.')}
        </p>
      </form>
      {activeWish && count < LANTERN_LIMIT && <p className="lantern-caption">{activeWish}</p>}
      <p className="lantern-count" aria-live="polite">{count} of {LANTERN_LIMIT}</p>
      {count >= LANTERN_LIMIT && (
        <motion.button
          className="doorway-button courtyard-next"
          type="button"
          onClick={onNext}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Open the Final Door
        </motion.button>
      )}
    </section>
  )
}

function LanternArtwork({ id }: { id: string }) {
  const paperId = `lantern-paper-${id}`
  const flameId = `lantern-flame-${id}`
  const glowId = `lantern-glow-${id}`

  return (
    <svg className="lantern-art" viewBox="0 0 120 170" aria-hidden="true">
      <defs>
        <linearGradient id={paperId} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#A65E29" />
          <stop offset=".18" stopColor="#E4A64C" />
          <stop offset=".5" stopColor="#FFD98B" />
          <stop offset=".82" stopColor="#D38A38" />
          <stop offset="1" stopColor="#75401F" />
        </linearGradient>
        <radialGradient id={flameId}>
          <stop stopColor="#FFF8D7" />
          <stop offset=".3" stopColor="#FFC45C" />
          <stop offset="1" stopColor="#E86D2D" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={glowId}>
          <stop stopColor="#FFD27A" stopOpacity=".4" />
          <stop offset="1" stopColor="#FFD27A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="90" rx="57" ry="76" fill={`url(#${glowId})`} />
      <path d="M37 24Q60 13 83 24L94 126Q60 141 26 126z" fill={`url(#${paperId})`} stroke="#6D4426" strokeWidth="2" />
      <path d="M37 24Q60 32 83 24M26 126Q60 138 94 126" fill="none" stroke="#F0C67B" strokeWidth="3" />
      <path d="M37 25L31 127M83 25L89 127M60 29v103" fill="none" stroke="#704321" strokeOpacity=".78" strokeWidth="2" />
      <path d="M32 47Q60 54 88 47M29 70Q60 77 91 70M28 94Q60 101 92 94M27 116Q60 123 93 116" fill="none" stroke="#F9D18A" strokeOpacity=".58" strokeWidth="1.5" />
      <path d="M31 130L42 140M89 130L78 140M42 140h36" fill="none" stroke="#4F3824" strokeWidth="3" strokeLinecap="round" />
      <path d="M45 138Q44 126 55 121Q54 130 60 132Q67 125 64 116Q78 127 72 138z" fill={`url(#${flameId})`} />
      <path d="M56 137Q55 130 61 126Q66 132 64 137z" fill="#FFF6CF" />
      <path d="M47 140h27" stroke="#4F3824" strokeWidth="3" strokeLinecap="round" />
      <path d="M44 21q16-10 32 0" fill="none" stroke="#DDBB78" strokeWidth="3" />
      <path d="M50 18v-5m20 5v-5" stroke="#6D4426" strokeWidth="2" />
    </svg>
  )
}
