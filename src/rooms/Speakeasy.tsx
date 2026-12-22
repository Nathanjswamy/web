import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Music2, Volume2, VolumeX } from 'lucide-react'
import { birthdayConfig } from '../config/birthdayConfig'
import { createJazzAudio, type JazzAudio } from '../lib/jazzAudio'
import { recordPour, unlockCard } from '../lib/journeyService'
import type { JourneyState } from '../types/journey'

type Props = {
  journey: JourneyState
  onUpdate: (state: JourneyState) => void
  onNext: () => void
}

const gameIds = ['ice_first', 'pour', 'cheers'] as const
type GameId = (typeof gameIds)[number]

const gameNames: Record<GameId, string> = {
  ice_first: 'Ice First',
  pour: 'The Pour',
  cheers: 'Cheers',
}

function isComplete(journey: JourneyState, game: GameId) {
  return journey.cardsUnlocked.includes(game)
}

export default function Speakeasy({ journey, onUpdate, onNext }: Props) {
  const [selectedGame, setSelectedGame] = useState<GameId>(
    () => gameIds.find((game) => !isComplete(journey, game)) ?? gameIds[0],
  )
  const [curtainsOpen, setCurtainsOpen] = useState(false)
  const [musicStarted, setMusicStarted] = useState(false)
  const [muted, setMuted] = useState(false)
  const [soundUnavailable, setSoundUnavailable] = useState(false)
  const [audio, setAudio] = useState<JazzAudio | null>(null)
  const audioRef = useRef<JazzAudio | null>(null)

  const completedGames = gameIds.filter((game) => isComplete(journey, game))
  const allComplete = completedGames.length === gameIds.length

  useEffect(() => {
    const timer = window.setTimeout(() => setCurtainsOpen(true), 100)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => () => audioRef.current?.stop(), [])

  const startOrMuteAudio = () => {
    if (!audioRef.current) {
      try {
        audioRef.current = createJazzAudio()
        setAudio(audioRef.current)
      } catch {
        setSoundUnavailable(true)
        return
      }
    }

    if (!musicStarted) {
      void audioRef.current.start().then(() => {
        setMusicStarted(true)
        setMuted(false)
      }).catch(() => {
        audioRef.current?.stop()
        audioRef.current = null
        setAudio(null)
        setSoundUnavailable(true)
      })
      return
    }

    const nextMuted = !muted
    audioRef.current.setMuted(nextMuted)
    setMuted(nextMuted)
  }

  const finishGame = (game: GameId) => {
    const next = unlockCard(game)
    onUpdate(next)
    if (gameIds.every((candidate) => next.cardsUnlocked.includes(candidate))) {
      audioRef.current?.playFlourish()
    }
    const nextGame = gameIds.find((candidate) => !next.cardsUnlocked.includes(candidate))
    if (nextGame) setSelectedGame(nextGame)
  }

  const updateParallax = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    event.currentTarget.style.setProperty('--parallax-back', `${x * 7}px`)
    event.currentTarget.style.setProperty('--parallax-band', `${x * -5}px`)
  }

  const resetParallax = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--parallax-back', '0px')
    event.currentTarget.style.setProperty('--parallax-band', '0px')
  }

  return (
    <section className="speakeasy-jazz room-screen" aria-labelledby="speakeasy-heading">
      <div className="jazz-topline">
        <div className="room-heading jazz-heading">
          <p className="room-kicker">Room 02 · After hours</p>
          <h1 id="speakeasy-heading">{birthdayConfig.speakeasy.title}</h1>
        </div>
        <div className="jazz-audio-controls">
          <button
            type="button"
            className="jazz-audio-button"
            onClick={startOrMuteAudio}
            aria-label={musicStarted ? (muted ? 'Unmute jazz music' : 'Mute jazz music') : 'Start original jazz music'}
            aria-pressed={musicStarted && !muted}
          >
            {musicStarted ? (muted ? <VolumeX size={17} /> : <Volume2 size={17} />) : <Music2 size={17} />}
            <span>{musicStarted ? (muted ? 'Unmute jazz' : 'Mute jazz') : 'Start jazz'}</span>
          </button>
          {soundUnavailable && <span className="sound-status" role="status">Sound unavailable; every game still works.</span>}
        </div>
      </div>

      <nav className="bar-tab" aria-label="Speakeasy games">
        {gameIds.map((game, index) => {
          const stamped = isComplete(journey, game)
          return (
            <button
              type="button"
              key={game}
              className={`bar-tab-item ${selectedGame === game ? 'selected' : ''} ${stamped ? 'stamped' : ''}`}
              onClick={() => setSelectedGame(game)}
              aria-current={selectedGame === game ? 'step' : undefined}
              aria-label={`${gameNames[game]}${stamped ? ', stamped complete' : ''}`}
            >
              <span className="tab-index">0{index + 1}</span>
              <span className="tab-name">{gameNames[game]}</span>
              {stamped && <span className="tab-stamp">STAMPED</span>}
            </button>
          )
        })}
      </nav>

      <div
        className={`bar-set ${curtainsOpen ? 'curtains-parted' : ''} ${allComplete ? 'jazz-finale' : ''}`}
        onPointerMove={updateParallax}
        onPointerLeave={resetParallax}
      >
        <JazzBarArtwork />
        <div className="haze haze-one" aria-hidden="true" />
        <div className="haze haze-two" aria-hidden="true" />
        <div className="curtain curtain-left" aria-hidden="true" />
        <div className="curtain curtain-right" aria-hidden="true" />
        {allComplete && <FinaleSparkles />}

        <div className="game-console">
          <div className="game-console-label">
            <span>{gameNames[selectedGame]}</span>
            <span>{completedGames.length} / 3 stamped</span>
          </div>
          {selectedGame === 'ice_first' && (
            <IceGame
              audio={audio}
              complete={isComplete(journey, 'ice_first')}
              onComplete={() => finishGame('ice_first')}
            />
          )}
          {selectedGame === 'pour' && (
            <PourGame
              audio={audio}
              onUpdate={onUpdate}
              bestPourAccuracy={journey.bestPourAccuracy}
              onComplete={() => finishGame('pour')}
            />
          )}
          {selectedGame === 'cheers' && (
            <CheersGame
              audio={audio}
              complete={isComplete(journey, 'cheers')}
              onComplete={() => finishGame('cheers')}
            />
          )}
        </div>
      </div>

      <div className="jazz-footer">
        <p className="pour-message" aria-live="polite">
          {allComplete ? 'The house band has one more for you.' : 'Good taste deserves good company.'}
        </p>
        {allComplete && (
          <motion.button
            className="doorway-button"
            type="button"
            onClick={onNext}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Enter the Courtyard
          </motion.button>
        )}
      </div>
    </section>
  )
}

function JazzBarArtwork() {
  return (
    <svg className="bar-artwork" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMin slice" role="img" aria-label="A 1960s jazz bar with velvet curtains, brass lamps, a trio and a polished mahogany counter">
      <defs>
        <linearGradient id="bar-wall" x2="0" y2="1">
          <stop stopColor="#2B1A1D" />
          <stop offset=".58" stopColor="#4A2426" />
          <stop offset="1" stopColor="#1B1314" />
        </linearGradient>
        <linearGradient id="mahogany" x2="0" y2="1">
          <stop stopColor="#8B4F33" />
          <stop offset=".18" stopColor="#542D22" />
          <stop offset="1" stopColor="#241513" />
        </linearGradient>
        <linearGradient id="brass" x2="0" y2="1">
          <stop stopColor="#F4D58A" />
          <stop offset=".5" stopColor="#AE7835" />
          <stop offset="1" stopColor="#6D4628" />
        </linearGradient>
        <linearGradient id="lamp-glow" x2="0" y2="1">
          <stop stopColor="#E6B867" stopOpacity=".35" />
          <stop offset="1" stopColor="#E6B867" stopOpacity="0" />
        </linearGradient>
        <pattern id="checker-floor" width="72" height="72" patternUnits="userSpaceOnUse">
          <rect width="72" height="72" fill="#171416" />
          <path d="M0 0h36v36H0zM36 36h36v36H36z" fill="#C5B29A" />
        </pattern>
        <filter id="neon-glow" x="-40%" y="-50%" width="180%" height="200%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="1440" height="900" fill="url(#bar-wall)" />
      <path d="M0 0h1440v75H0z" fill="#160F10" />
      <path d="M0 74h1440" stroke="#986538" strokeWidth="5" />
      <g className="neon-sign" filter="url(#neon-glow)">
        <rect x="464" y="34" width="512" height="96" rx="18" fill="#27151B" stroke="#D3A14D" strokeWidth="3" />
        <text x="720" y="98" textAnchor="middle" fill="#F2C779" fontFamily="Georgia,serif" fontSize="39" letterSpacing="7">THE LITTLE DOOR</text>
      </g>
      <g className="back-bar">
        <rect x="205" y="173" width="1030" height="250" rx="4" fill="#281B18" stroke="#845D39" strokeWidth="8" />
        <path d="M205 245h1030M205 333h1030" stroke="#9D7345" strokeWidth="7" />
        <path d="M250 178v244M1190 178v244" stroke="#5C402B" strokeWidth="5" />
        {Array.from({ length: 14 }, (_, index) => {
          const x = 250 + (index % 7) * 132
          const y = index < 7 ? 186 : 255
          const height = 45 + (index * 19) % 40
          return (
            <g key={index} transform={`translate(${x} ${y})`}>
              <path d={`M8 ${height}h44V18h-8V8H20v10h-8z`} fill={index % 3 === 0 ? '#63714C' : index % 3 === 1 ? '#A56A38' : '#77608A'} stroke="#D1A357" strokeWidth="2" />
              <path d={`M18 ${height - 8}h24`} stroke="#E4C37C" strokeOpacity=".7" strokeWidth="3" />
            </g>
          )
        })}
      </g>
      <g className="pendants">
        {[355, 1085].map((x) => (
          <g key={x}>
            <path d={`M${x} 74v90`} stroke="#A77A40" strokeWidth="4" />
            <path d={`M${x - 42} 164q42 50 84 0z`} fill="url(#brass)" />
            <path d={`M${x - 112} 165h224l115 316h-454z`} fill="url(#lamp-glow)" />
          </g>
        ))}
      </g>
      <g className="jazz-trio">
        <path d="M0 448h1440v130H0z" fill="#211718" />
        <path d="M450 542q20-75 40 0v34h-40zM484 544q20-76 40 0v33h-40z" fill="#121011" />
        <circle cx="470" cy="452" r="20" fill="#121011" /><path d="M452 476h38l22 70h-82z" fill="#121011" />
        <path d="M662 545q12-69 24 0v31h-24zM697 545q12-69 24 0v31h-24z" fill="#121011" />
        <circle cx="691" cy="448" r="19" fill="#121011" /><path d="M674 469h34l24 72h-80z" fill="#121011" />
        <path d="M690 468q34 25 7 59l-14 3q-10-12 1-25 16-18-3-31z" fill="none" stroke="#C4934C" strokeWidth="8" />
        <circle cx="940" cy="452" r="19" fill="#121011" /><path d="M922 473h36l22 69h-80z" fill="#121011" />
        <path d="M1034 524h132v48h-132z" fill="#181516" stroke="#A77A40" strokeWidth="4" />
        <path d="M1050 524v-40h100v40M1070 484v-22h60v22" fill="#211718" stroke="#A77A40" strokeWidth="4" />
        <path d="M1080 474h40" stroke="#E0BD78" strokeWidth="4" />
        <path d="M534 466q24 14 0 28M750 463q-18 17 2 28M980 463q21 14 0 28" fill="none" stroke="#A78561" strokeOpacity=".6" strokeWidth="3" />
      </g>
      <g className="turntable-art">
        <path d="M65 516h178v43H65z" fill="#261819" stroke="#9D7345" strokeWidth="4" />
        <circle className="record-disc" cx="147" cy="535" r="29" fill="#101012" stroke="#D4AA62" strokeWidth="3" />
        <circle cx="147" cy="535" r="6" fill="#C58D43" />
        <path d="M147 506a29 29 0 0 1 28 29" fill="none" stroke="#5A5860" strokeWidth="2" />
        <path d="M190 521l22 14-7 6-17-15z" fill="#D1AE70" />
      </g>
      <path d="M0 578h1440v146H0z" fill="url(#mahogany)" />
      <path d="M0 581h1440" stroke="url(#brass)" strokeWidth="13" />
      <path d="M0 606h1440" stroke="#D6AA5E" strokeOpacity=".54" strokeWidth="3" />
      <path d="M0 724h1440v176H0z" fill="url(#checker-floor)" />
      <path d="M0 724h1440" stroke="#B88A4C" strokeWidth="9" />
    </svg>
  )
}

function IceGame({ audio, complete, onComplete }: {
  audio: JazzAudio | null
  complete: boolean
  onComplete: () => void
}) {
  const [iceX, setIceX] = useState(50)
  const [dropX, setDropX] = useState(50)
  const [landed, setLanded] = useState(0)
  const [dropping, setDropping] = useState(false)
  const [missed, setMissed] = useState(false)
  const [status, setStatus] = useState('Tap to drop the cube when it swings over the glass.')
  const iceXRef = useRef(50)

  useEffect(() => {
    let frame = 0
    let lastUpdate = 0
    let startAt: number | null = null
    const animate = (time: number) => {
      if (startAt === null) startAt = time
      if (time - lastUpdate > 30) {
        const x = 50 + Math.sin((time - startAt) * 0.00235) * 36
        iceXRef.current = x
        setIceX(x)
        lastUpdate = time
      }
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [])

  const dropIce = () => {
    if (dropping || complete || landed >= 3) return
    const x = iceXRef.current
    const hit = Math.abs(x - 50) <= 13
    setDropX(x)
    setDropping(true)
    if (hit) {
      audio?.playIce()
      setLanded((value) => value + 1)
      setStatus(landed >= 2 ? 'Three cubes. A flawless opening move.' : 'Nice catch. Set up the next cube.')
    } else {
      audio?.playRimshot()
      setMissed(true)
      setStatus('A near miss. The drummer has notes.')
    }
    window.setTimeout(() => {
      setDropping(false)
      setMissed(false)
    }, hit ? 700 : 950)
  }

  const readyToStamp = landed >= 3 || complete

  return (
    <div className="ice-game">
      <div className="ice-target" aria-hidden="true" />
      <div className="ice-tongs" style={{ left: `${iceX}%` }} aria-hidden="true">
        <span /><span />
      </div>
      {!dropping && <div className="ice-cube swinging-cube" style={{ left: `${iceX}%` }} aria-hidden="true" />}
      {dropping && (
        <motion.div
          className={`ice-cube falling-cube ${missed ? 'ice-miss' : 'ice-hit'}`}
          style={{ left: `${dropX}%` }}
          initial={{ y: -20, rotate: 0 }}
          animate={{ y: missed ? 220 : 170, rotate: missed ? 120 : 0, x: missed ? 100 : 0, opacity: [1, 1, 0.9] }}
          transition={{ duration: 0.48, ease: 'easeIn' }}
          aria-hidden="true"
        />
      )}
      <div className="landed-ice" aria-label={`${landed} of 3 ice cubes landed`}>
        {Array.from({ length: 3 }, (_, index) => <span className={index < landed ? 'ice-in-glass' : ''} key={index} />)}
      </div>
      <p className="game-status" aria-live="polite">{status}</p>
      {readyToStamp ? (
        <button className="bar-action" type="button" onClick={onComplete}>Stamp Ice First</button>
      ) : (
        <button className="bar-action" type="button" onClick={dropIce}>Drop the ice</button>
      )}
    </div>
  )
}

function PourGame({ audio, onUpdate, onComplete, bestPourAccuracy }: {
  audio: JazzAudio | null
  onUpdate: Props['onUpdate']
  bestPourAccuracy: number | null
  onComplete: () => void
}) {
  const [fill, setFill] = useState(0)
  const [pouring, setPouring] = useState(false)
  const [misses, setMisses] = useState(0)
  const [message, setMessage] = useState<string>(birthdayConfig.speakeasy.instruction)
  const [success, setSuccess] = useState(false)
  const [spilled, setSpilled] = useState(false)
  const frameRef = useRef<number | null>(null)
  const previousTimeRef = useRef<number | null>(null)
  const fillRef = useRef(0)

  const zoneLow = misses >= 5 ? 66 : 72
  const zoneHigh = misses >= 5 ? 90 : 86

  useEffect(() => () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
  }, [])

  const stopAnimation = () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = null
    previousTimeRef.current = null
  }

  const animatePour = (time: number) => {
    if (previousTimeRef.current === null) previousTimeRef.current = time
    const elapsed = time - previousTimeRef.current
    previousTimeRef.current = time
    const next = Math.min(100, fillRef.current + elapsed * 0.028)
    fillRef.current = next
    setFill(next)
    if (next < 100) frameRef.current = requestAnimationFrame(animatePour)
    else frameRef.current = null
  }

  const startPour = () => {
    if (success || pouring) return
    setPouring(true)
    setSpilled(false)
    previousTimeRef.current = null
    audio?.playPour()
    frameRef.current = requestAnimationFrame(animatePour)
  }

  const stopPour = () => {
    if (!pouring) return
    setPouring(false)
    stopAnimation()
    const value = fillRef.current
    const accuracy = Math.max(0, Math.round(100 - 2 * Math.abs(value - 79)))
    onUpdate(recordPour(accuracy))

    if (value >= zoneLow && value <= zoneHigh) {
      setSuccess(true)
      setMessage(birthdayConfig.speakeasy.success)
      return
    }

    setMisses((count) => count + 1)
    if (value < zoneLow) {
      setMessage(birthdayConfig.speakeasy.under)
    } else {
      setMessage(birthdayConfig.speakeasy.over)
      setSpilled(true)
      window.setTimeout(() => {
        fillRef.current = 0
        setFill(0)
        setSpilled(false)
      }, 750)
    }
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    startPour()
  }

  const handlePointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    stopPour()
  }

  return (
    <div className="pour-game">
      <div className={`pour-scene ${pouring ? 'is-pouring' : ''} ${spilled ? 'has-spilled' : ''}`}>
        <div className="generic-bottle" aria-hidden="true">
          <svg viewBox="0 0 150 220">
            <path d="M60 12h30v42l24 24v119H36V78l24-24z" fill="#4B2425" stroke="#C69957" strokeWidth="4" />
            <path d="M60 12h30v20H60z" fill="#B78646" />
            <path d="M48 102h54v56H48z" fill="#301A19" stroke="#9E7040" strokeWidth="2" />
            <path d="M53 109h44" stroke="#D0AA67" strokeWidth="2" />
          </svg>
        </div>
        <div className="pour-glass" role="img" aria-label={`Glass filled to ${Math.round(fill)} percent`}>
          <div className="pour-glass-zone" style={{ bottom: `${zoneLow}%`, height: `${zoneHigh - zoneLow}%` }} />
          <div className="pour-liquid" style={{ height: `${fill}%` }} />
          {fill > 0 && <div className="floating-ice" style={{ bottom: `calc(10px + ${fill * 0.78}px)` }} />}
          <svg viewBox="0 0 180 260" aria-hidden="true">
            <path d="M24 18h132l-18 218H42L24 18z" fill="none" stroke="#E6C98F" strokeWidth="4" />
            <path d="M34 34h112" stroke="#E6C98F" strokeWidth="3" />
          </svg>
        </div>
        {spilled && <div className="bar-cloth" aria-hidden="true">✦</div>}
      </div>
      <p className="game-status" aria-live="polite">{message}</p>
      {success ? (
        <button className="bar-action" type="button" onClick={onComplete}>Stamp The Pour</button>
      ) : (
        <button
          type="button"
          className="bar-action pour-control"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={stopPour}
          onContextMenu={(event) => event.preventDefault()}
          disabled={success || spilled}
          onKeyDown={(event) => {
            if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
              event.preventDefault()
              startPour()
            }
          }}
          onKeyUp={(event) => {
            if (event.key === ' ' || event.key === 'Enter') {
              event.preventDefault()
              stopPour()
            }
          }}
        >
          {pouring ? 'Pouring… let go in the gold' : 'Hold to pour'}
        </button>
      )}
      <p className="pour-score">
        {bestPourAccuracy === null ? 'No score on the board yet.' : `Best pour: ${bestPourAccuracy}%`}
      </p>
    </div>
  )
}

function CheersGame({ audio, complete, onComplete }: {
  audio: JazzAudio | null
  complete: boolean
  onComplete: () => void
}) {
  const [cheersSuccess, setCheersSuccess] = useState(false)
  const [missed, setMissed] = useState(false)
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)
  const startAtRef = useRef<number | null>(null)

  useEffect(() => {
    if (complete || cheersSuccess) return
    let frame = 0
    startAtRef.current = null
    const animate = (time: number) => {
      if (startAtRef.current === null) startAtRef.current = time
      const next = ((time - startAtRef.current) % 2200) / 2200
      progressRef.current = next
      setProgress(next)
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [cheersSuccess, complete])

  const status = cheersSuccess
    ? 'Right on the beat. To us.'
    : missed
      ? 'Just a hair off. The glass slides back.'
      : 'Tap when the glasses meet on the beat.'

  const tapCheers = () => {
    if (cheersSuccess || complete) return
    const beat = progressRef.current
    if (beat >= 0.68 && beat <= 0.98) {
      setCheersSuccess(true)
      setMissed(false)
      audio?.playClink()
    } else {
      setMissed(true)
      progressRef.current = 0
      setProgress(0)
      startAtRef.current = null
      window.setTimeout(() => setMissed(false), 700)
    }
  }

  return (
    <div className={`cheers-game ${cheersSuccess ? 'cheers-hit' : ''}`}>
      <div className="cheers-counter">
        <span className="beat-ring" aria-hidden="true" />
        <div className="cheers-glass still-glass" aria-hidden="true"><i /></div>
        {!cheersSuccess && <div className="cheers-glass sliding-glass" style={{ left: `${8 + progress * 55}%` }} aria-hidden="true"><i /></div>}
        {cheersSuccess && <div className="cheers-star" aria-hidden="true">✦</div>}
      </div>
      <p className="game-status" aria-live="polite">{complete ? 'The glasses are already raised.' : status}</p>
      {cheersSuccess || complete ? (
        <button className="bar-action" type="button" onClick={onComplete}>Stamp Cheers</button>
      ) : (
        <button className="bar-action" type="button" onClick={tapCheers}>Cheers!</button>
      )}
    </div>
  )
}

function FinaleSparkles() {
  return (
    <div className="finale-sparkles" aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => (
        <i
          key={index}
          style={{
            left: `${8 + ((index * 23) % 84)}%`,
            top: `${10 + ((index * 37) % 78)}%`,
            animationDelay: `${index * -0.13}s`,
          }}
        />
      ))}
    </div>
  )
}
