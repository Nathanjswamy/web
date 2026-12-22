import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { birthdayConfig } from '../config/birthdayConfig'
import { unlockCard } from '../lib/journeyService'
import type { JourneyState } from '../types/journey'

type Props = {
  journey: JourneyState
  onUpdate: (state: JourneyState) => void
  onNext: () => void
}

type CaseId = (typeof birthdayConfig.gallery.cases)[number]['id']
type Bubble = { id: number; left: number; delay: number }

const caseStamp = (journey: JourneyState, caseId: CaseId) =>
  journey.cardsUnlocked.includes(caseId)

export default function Gallery({ journey, onUpdate, onNext }: Props) {
  const cases = birthdayConfig.gallery.cases
  const firstOpenIndex = cases.findIndex((file) => !caseStamp(journey, file.id))
  const [activeCaseId, setActiveCaseId] = useState<CaseId>(
    () => cases[firstOpenIndex < 0 ? 0 : firstOpenIndex].id,
  )
  const [wrongAnswer, setWrongAnswer] = useState<number | null>(null)
  const [sassLine, setSassLine] = useState('')
  const [originSolved, setOriginSolved] = useState(false)
  const [sirened, setSirened] = useState(false)
  const [originConfetti, setOriginConfetti] = useState(false)

  const activeIndex = cases.findIndex((file) => file.id === activeCaseId)
  const activeCase = cases[activeIndex]
  const completedCount = cases.filter((file) => caseStamp(journey, file.id)).length
  const nextAvailableIndex = cases.findIndex((file) => !caseStamp(journey, file.id))
  const allComplete = completedCount === cases.length

  const selectCase = (index: number) => {
    const file = cases[index]
    if (caseStamp(journey, file.id) || index === nextAvailableIndex) {
      setActiveCaseId(file.id)
      if (file.id === 'first_convo') {
        setOriginSolved(false)
        setWrongAnswer(null)
        setSassLine('')
      }
    }
  }

  const closeCase = (caseId: CaseId) => {
    const updated = unlockCard(caseId)
    onUpdate(updated)
    const next = cases.find((file) => !updated.cardsUnlocked.includes(file.id))
    if (next) setActiveCaseId(next.id)
  }

  const answerQuestion = (answer: string, index: number) => {
    if (originSolved) return
    if (answer === birthdayConfig.gallery.cases[0].answers[0]) {
      setOriginSolved(true)
      setSirened(true)
      setOriginConfetti(true)
      window.setTimeout(() => setSirened(false), 850)
      window.setTimeout(() => setOriginConfetti(false), 1800)
      return
    }
    setWrongAnswer(index)
    setSassLine(
      birthdayConfig.gallery.cases[0].wrongLines[
        Math.floor(Math.random() * birthdayConfig.gallery.cases[0].wrongLines.length)
      ],
    )
    window.setTimeout(() => setWrongAnswer(null), 650)
  }

  return (
    <section className={`gossip-room room-screen ${allComplete ? 'files-complete' : ''}`} aria-labelledby="gallery-heading">
      <div className="desk-lamp" aria-hidden="true"><span /></div>
      <div className="room-heading gossip-heading">
        <p className="room-kicker">Room 01 · Evidence archive</p>
        <h1 id="gallery-heading">{birthdayConfig.gallery.heading}</h1>
      </div>

      <div className="desk-layout">
        <aside className="case-board" aria-label="Case folders">
          <div className="board-heading">
            <span>OPEN FILES</span>
            <span>{completedCount} / 4 STAMPS</span>
          </div>
          <div className="red-string string-one" aria-hidden="true" />
          <div className="red-string string-two" aria-hidden="true" />
          <div className="case-files">
            {cases.map((file, index) => {
              const stamped = caseStamp(journey, file.id)
              const openable = stamped || index === nextAvailableIndex
              return (
                <button
                  type="button"
                  key={file.id}
                  className={`case-folder folder-${index + 1} ${stamped ? 'stamped' : ''} ${file.id === activeCaseId ? 'selected' : ''}`}
                  onClick={() => selectCase(index)}
                  disabled={!openable}
                  aria-label={`${stamped ? 'Replay' : openable ? 'Open' : 'Locked'} case ${index + 1}: ${file.title}`}
                  aria-pressed={file.id === activeCaseId}
                >
                  <span className="folder-number">CASE 0{index + 1}</span>
                  <span className="folder-title">{file.title}</span>
                  {stamped && <span className="folder-stamp" aria-label="Case complete">SOLVED</span>}
                </button>
              )
            })}
          </div>
          <p className="board-note">{allComplete ? 'THE EVIDENCE IS COMPELLING' : 'EVERY LEAD IS WORTH FOLLOWING'}</p>
        </aside>

        <div className={`case-workspace ${sirened ? 'siren-flash' : ''}`}>
          <div className="desk-paperclip" aria-hidden="true" />
          <AnimatePresence mode="wait">
            <motion.article
              key={activeCaseId}
              className="active-case"
              initial={{ opacity: 0, x: 18, rotate: 1.5 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              exit={{ opacity: 0, x: -18, rotate: -1 }}
              transition={{ duration: 0.28 }}
            >
              <p className="file-label">CASE 0{activeIndex + 1} / {completedCount === 4 ? 'REPLAY' : 'ACTIVE'}</p>
              <h2>{activeCase.title}</h2>
              <p className="case-prompt">{activeCase.prompt}</p>

              {activeCase.id === 'first_convo' && (
                <div className="origin-case">
                  {!originSolved ? (
                    <div className="answer-chips">
                      {birthdayConfig.gallery.cases[0].answers.map((answer, index) => (
                        <motion.button
                          key={answer}
                          type="button"
                          className={`answer-chip ${wrongAnswer === index ? 'chip-falls' : ''}`}
                          onClick={() => answerQuestion(answer, index)}
                          animate={wrongAnswer === index ? { x: [0, -8, 8, -5, 0], rotate: [0, -2, 2, -3, 0] } : undefined}
                          disabled={wrongAnswer === index}
                        >
                          {answer}
                        </motion.button>
                      ))}
                    </div>
                  ) : (
                    <motion.div
                      className="origin-reveal"
                      initial={{ opacity: 0, scale: 0.8, rotate: -4 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    >
                      <span className="reveal-light" aria-hidden="true" />
                      <p>CASE SOLVED</p>
                      <strong>{birthdayConfig.gallery.cases[0].answers[0]}</strong>
                      {originConfetti && <Confetti />}
                    </motion.div>
                  )}
                  <p className="sass-line" aria-live="polite">{sassLine}</p>
                  {originSolved && <button className="stamp-case-button" type="button" onClick={() => closeCase('first_convo')}>Stamp file closed</button>}
                </div>
              )}

              {activeCase.id === 'mutuals' && (
                <MutualsCase
                  onComplete={() => closeCase('mutuals')}
                />
              )}

              {activeCase.id === 'timelines' && (
                <TimelineCase
                  onComplete={() => closeCase('timelines')}
                />
              )}

              {activeCase.id === 'tea' && (
                <TeaCase
                  onComplete={() => closeCase('tea')}
                />
              )}
            </motion.article>
          </AnimatePresence>
        </div>
      </div>

      <div className="desk-bottom-row">
        <p className="case-count" aria-live="polite">{completedCount} of 4 files stamped</p>
        {allComplete && (
          <motion.button
            type="button"
            className="doorway-button gossip-door"
            onClick={onNext}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
          >
            Enter the Speakeasy
          </motion.button>
        )}
      </div>
    </section>
  )
}

function Confetti() {
  return (
    <div className="case-confetti" aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => (
        <i key={index} style={{ '--hue': (index * 21) % 360, '--x': `${(index - 7.5) * 16}px`, '--y': `${-50 - (index % 4) * 30}px` } as React.CSSProperties} />
      ))}
    </div>
  )
}

function MutualsCase({ onComplete }: { onComplete: () => void }) {
  const [playing, setPlaying] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [pops, setPops] = useState(0)
  const [seconds, setSeconds] = useState(20)
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const [dots, setDots] = useState<Array<{ x: number; y: number }>>([])
  const nextBubbleId = useRef(0)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          window.clearInterval(timer)
          setPlaying(false)
          setGameOver(true)
          return 0
        }
        return value - 1
      })
    }, 1000)
    const spawner = window.setInterval(() => {
      setBubbles((current) => {
        const id = nextBubbleId.current++
        return [...current, { id, left: 8 + Math.random() * 84, delay: Math.random() * 1.2 }].slice(-16)
      })
    }, 620)
    return () => {
      window.clearInterval(timer)
      window.clearInterval(spawner)
    }
  }, [playing])

  const start = () => {
    setPops(0)
    setSeconds(20)
    setDots([])
    setBubbles(Array.from({ length: 5 }, (_, id) => ({ id, left: 8 + id * 18, delay: id * 0.18 })))
    nextBubbleId.current = 5
    setGameOver(false)
    setPlaying(true)
  }

  const pop = (id: number) => {
    if (!playing) return
    setBubbles((current) => current.filter((bubble) => bubble.id !== id))
    setDots((current) => [...current, {
      x: 12 + (current.length * 31 + 9) % 76,
      y: 16 + (current.length * 23 + 13) % 68,
    }])
    setPops((value) => {
      const next = value + 1
      if (next >= 20) {
        setPlaying(false)
        setGameOver(true)
      }
      return next
    })
  }

  return (
    <div className={`mutuals-case ${gameOver ? 'tangled' : ''}`}>
      {!playing && !gameOver && (
        <div className="case-instructions">
          <p>20 seconds. Twenty mutuals. This board is absolutely fine.</p>
          <button className="case-action" type="button" onClick={start}>Start the investigation</button>
        </div>
      )}
      {(playing || gameOver) && (
        <div className="mutual-board">
          <div className="mutual-score">
            <span>{pops} / 20 pinned</span>
            <span>{gameOver ? 'TIME FILED' : `00:${String(seconds).padStart(2, '0')}`}</span>
          </div>
          <svg className="string-web" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {dots.map((dot, index) => (
              <line key={`${dot.x}-${index}`} x1="50" y1="50" x2={dot.x} y2={dot.y} />
            ))}
            {gameOver && dots.flatMap((dot, index) =>
              dots.slice(index + 1, index + 5).map((other, offset) => (
                <line key={`tangle-${index}-${offset}`} x1={dot.x} y1={dot.y} x2={other.x} y2={other.y} />
              )),
            )}
          </svg>
          <span className="board-pin" aria-hidden="true" />
          {dots.map((dot, index) => <i className="pinned-dot" key={index} style={{ left: `${dot.x}%`, top: `${dot.y}%` }} />)}
          {bubbles.map((bubble) => (
            <button
              className="mutual-bubble"
              type="button"
              key={bubble.id}
              style={{ left: `${bubble.left}%`, animationDelay: `${bubble.delay}s` }}
              onClick={() => pop(bubble.id)}
              aria-label="Pop mutual"
            >
              mutual
            </button>
          ))}
          {gameOver && <div className="tangle-overlay" aria-live="polite">A perfectly normal number of mutuals.</div>}
        </div>
      )}
      {gameOver && (
        <motion.button className="stamp-case-button" type="button" onClick={onComplete} initial={{ scale: 1.5, rotate: -10 }} animate={{ scale: 1, rotate: -5 }}>
          Stamp file closed
        </motion.button>
      )}
    </div>
  )
}

function TimelineCase({ onComplete }: { onComplete: () => void }) {
  const [timeline, setTimeline] = useState(0)
  const merged = timeline === 100

  return (
    <div className="timeline-case">
      <div className={`school-corridor ${merged ? 'timelines-merged' : ''}`} role="img" aria-label="An illustrated school corridor with two timelines">
        <svg viewBox="0 0 640 280" aria-hidden="true">
          <defs>
            <linearGradient id="corridorWall" x2="0" y2="1">
              <stop stopColor="#F4E7D2" />
              <stop offset="1" stopColor="#C5A987" />
            </linearGradient>
          </defs>
          <path d="M0 0h640v280H0z" fill="url(#corridorWall)" />
          <path d="M0 0l220 78v118L0 280M640 0L420 78v118l220 84" fill="#D6C1A5" stroke="#A98766" strokeWidth="3" />
          <path d="M220 78h200v118H220z" fill="#8C684D" />
          <path d="M242 94h156v102H242z" fill="#EEDDC4" />
          <path d="M0 280l220-84h200l220 84" fill="#8E725A" />
          <path d="M320 196v84M220 196l-130 84M420 196l130 84M320 196l-48 84M320 196l48 84" stroke="#C9AD89" strokeWidth="2" />
          <circle cx="320" cy="33" r="13" fill="#C88A3E" />
        </svg>
        <div className={`silhouette her-silhouette ${merged ? 'at-center' : ''}`} style={{ left: `${12 + timeline * 0.32}%` }} aria-hidden="true">
          <span className="silhouette-head" /><span className="silhouette-body" /><span className="silhouette-legs" />
        </div>
        <div className={`silhouette his-silhouette ${merged ? 'at-center' : ''}`} style={{ left: `${79 - timeline * 0.27}%` }} aria-hidden="true">
          <span className="silhouette-head" /><span className="silhouette-body" /><span className="silhouette-legs" />
        </div>
        <span className="timeline-label her-label">HER PATH</span>
        <span className="timeline-label his-label">HIS PATH</span>
        {merged && <span className="timeline-spark" aria-label="Their paths meet">✦</span>}
      </div>
      <p className="timeline-caption">{merged ? 'One corridor. One moment. Finally in step.' : 'Slide all the way through the years.'}</p>
      <label className="timeline-control">
        <span className="sr-only">Move through the two timelines</span>
        <input type="range" min="0" max="100" value={timeline} onChange={(event) => setTimeline(Number(event.target.value))} aria-valuetext={merged ? 'Timelines met' : `${timeline} percent`} />
        <span className="timeline-ends"><span>HER ARRIVAL</span><span>HIS ARRIVAL</span></span>
      </label>
      {merged && <button className="stamp-case-button" type="button" onClick={onComplete}>Stamp file closed</button>}
    </div>
  )
}

function TeaCase({ onComplete }: { onComplete: () => void }) {
  const [gossip, setGossip] = useState('')
  const [pouring, setPouring] = useState(false)
  const [shredded, setShredded] = useState(false)
  const pouringRef = useRef(false)
  const shreddedRef = useRef(false)

  const beginPour = () => {
    if (shreddedRef.current) return
    pouringRef.current = true
    setPouring(true)
  }

  const shred = () => {
    if (!pouringRef.current || shreddedRef.current) return
    pouringRef.current = false
    shreddedRef.current = true
    setPouring(false)
    setGossip('')
    setShredded(true)
  }

  const keyboardStart = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
      event.preventDefault()
      beginPour()
    }
  }

  const keyboardEnd = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      shred()
    }
  }

  return (
    <div className="tea-case">
      <label htmlFor="gossip-note">Your latest gossip</label>
      <textarea
        id="gossip-note"
        value={gossip}
        onChange={(event) => setGossip(event.target.value)}
        maxLength={1000}
        placeholder="Write it down, then watch it disappear."
        autoComplete="off"
        spellCheck={false}
        disabled={shredded}
      />
      <p className="privacy-note">Kept on this desk only. Never saved or sent.</p>
      <div className={`shredder ${shredded ? 'shredder-active' : ''}`} aria-live="polite">
        <span className="shredder-slot" />
        {shredded && (
          <div className="shred-confetti" aria-hidden="true">
            {Array.from({ length: 14 }, (_, index) => <i key={index} style={{ '--hue': (index * 24) % 360, left: `${10 + index * 6}%` } as React.CSSProperties} />)}
          </div>
        )}
      </div>
      {!shredded ? (
        <button
          type="button"
          className={`teapot-button ${pouring ? 'teapot-pouring' : ''}`}
          onPointerDown={(event) => {
            event.preventDefault()
            event.currentTarget.setPointerCapture(event.pointerId)
            beginPour()
          }}
          onPointerUp={shred}
          onPointerCancel={() => {
            pouringRef.current = false
            setPouring(false)
          }}
          onKeyDown={keyboardStart}
          onKeyUp={keyboardEnd}
          onClick={() => {
            if (!pouringRef.current && !shreddedRef.current) {
              beginPour()
              shred()
            }
          }}
          onContextMenu={(event) => event.preventDefault()}
          aria-label="Hold to pour the gossip into the shredder"
        >
          <svg viewBox="0 0 120 90" aria-hidden="true">
            <path d="M25 29h57v34c0 12-10 20-28 20S25 75 25 63V29z" fill="currentColor" />
            <path d="M82 38c25-9 29 22 3 25" fill="none" stroke="currentColor" strokeWidth="8" />
            <path d="M18 45C0 42 0 69 25 68" fill="none" stroke="currentColor" strokeWidth="7" />
            <path d="M31 26c0-16 44-16 47 0M50 10c6-11 20-4 17 2" fill="none" stroke="currentColor" strokeWidth="6" />
          </svg>
          <span>{pouring ? 'Pouring...' : 'Hold to pour'}</span>
        </button>
      ) : (
        <div className="shredded-confirmation">
          <p>Gone. Not even the desk knows.</p>
          <button className="stamp-case-button" type="button" onClick={onComplete}>Stamp file closed</button>
        </div>
      )}
    </div>
  )
}
