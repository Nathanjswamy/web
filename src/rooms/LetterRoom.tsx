import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { birthdayConfig } from '../config/birthdayConfig'
import { claimPass } from '../lib/journeyService'
import type { JourneyState } from '../types/journey'

type Props = {
  journey: JourneyState
  onUpdate: (state: JourneyState) => void
}

const letterPanels = [[0, 1], [2, 3], [4, 5, 6]]
const letterCharacterCount = birthdayConfig.letter.reduce((total, paragraph) => total + paragraph.length + 1, 0)
const letterCharacterOffsets = birthdayConfig.letter.map((_, index) =>
  birthdayConfig.letter.slice(0, index).reduce((total, paragraph) => total + paragraph.length + 1, 0),
)

export default function LetterRoom({ journey, onUpdate }: Props) {
  const [opened, setOpened] = useState(false)
  const [letterVisible, setLetterVisible] = useState(false)
  const [typedCharacters, setTypedCharacters] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [note, setNote] = useState(journey.herNote)
  const revealTimer = useRef<number | null>(null)

  useEffect(() => {
    if (!letterVisible || showAll || typedCharacters >= letterCharacterCount) return
    const timer = window.setTimeout(() => {
      setTypedCharacters((count) => Math.min(count + 3, letterCharacterCount))
    }, 48)
    return () => window.clearTimeout(timer)
  }, [letterVisible, showAll, typedCharacters])

  useEffect(() => () => {
    if (revealTimer.current !== null) window.clearTimeout(revealTimer.current)
  }, [])

  const openEnvelope = () => {
    if (opened) return
    setOpened(true)
    setTypedCharacters(0)
    revealTimer.current = window.setTimeout(() => setLetterVisible(true), 780)
  }

  const revealAll = () => {
    setShowAll(true)
    setTypedCharacters(letterCharacterCount)
  }

  const claim = () => onUpdate(claimPass(note))

  const claimedDate = journey.claimedAt
    ? new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(journey.claimedAt))
    : ''

  const visibleLetter = birthdayConfig.letter.map((paragraph, index) => {
    const charactersToShow = showAll
      ? paragraph.length
      : Math.max(0, Math.min(paragraph.length, typedCharacters - letterCharacterOffsets[index]))
    return paragraph.slice(0, charactersToShow)
  })

  return (
    <section className="letter-room room-screen" aria-labelledby="letter-heading">
      <header className="letter-room-heading">
        <p className="room-kicker">Room 04 · Kept in a desk drawer</p>
        <h1 id="letter-heading">A letter, by hand.</h1>
      </header>

      <div className="writing-desk">
        <span className="glass-ring" aria-hidden="true" />
        <div className="ink-bottle" aria-hidden="true"><span /></div>
        <div className="fountain-pen" aria-hidden="true">
          <span className="pen-nib" />
        </div>
        <span className="candle-light" aria-hidden="true" />

        <div className={`envelope-scene ${opened ? 'envelope-open' : ''}`}>
          <div className="envelope">
            <div className="envelope-body">
              <span className="envelope-fold fold-left" />
              <span className="envelope-fold fold-right" />
              <span className="envelope-fold fold-bottom" />
              <svg className="postage-stamp" viewBox="0 0 90 106" role="img" aria-label="Original postage stamp">
                <path d="M8 8h74v90H8z" fill="#E5D3AE" stroke="#70543B" strokeWidth="2" strokeDasharray="3 3" />
                <path d="M20 22h50v54H20z" fill="#B78654" stroke="#70543B" />
                <path d="M45 31v21m0 0c-14-14-22 8 0 15m0-15c14-14 22 8 0 15" fill="none" stroke="#F0E3CA" strokeWidth="3" />
                <text x="45" y="91" textAnchor="middle" fill="#533D2B" fontSize="7" letterSpacing="1">BY HAND</text>
              </svg>
              <div className="postmark" aria-label="Postmark: The Little Door">
                <span>THE LITTLE DOOR</span>
                <i /><i /><i />
              </div>
              <span className="by-hand">By hand</span>
            </div>
            <motion.div
              className="envelope-flap"
              animate={opened ? { rotateX: 180 } : { rotateX: 0 }}
              transition={{ duration: 0.8, ease: [0.2, 0.75, 0.25, 1] }}
            />
            {!opened && (
              <button
                type="button"
                className="flame-seal"
                onClick={openEnvelope}
                aria-label="Break the flame wax seal and open your letter"
              >
                <svg viewBox="0 0 48 56" aria-hidden="true">
                  <path d="M25 5c3 10-9 13-7 23 1 4 4 6 7 6 6 0 9-7 6-14 8 7 12 16 8 24-3 7-10 10-17 9C10 51 3 43 5 33c1-8 9-14 12-20 1 8 4 9 8 10-1-8 2-12 0-18z" fill="#F2D38C" />
                </svg>
              </button>
            )}
            {opened && (
              <div className="wax-fragments" aria-hidden="true">
                <i /><i /><i /><i /><i />
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {letterVisible && (
          <motion.article
            className="letter-paper"
            initial={{ height: 0, opacity: 0, y: -70, scaleY: 0.72 }}
            animate={{ height: 'auto', opacity: 1, y: 0, scaleY: 1 }}
            transition={{ duration: 1.4, ease: [0.2, 0.75, 0.25, 1] }}
            onClick={revealAll}
            aria-label="Birthday letter. Tap to reveal the whole letter."
          >
            <div className="paper-crease crease-one" aria-hidden="true" />
            <div className="paper-crease crease-two" aria-hidden="true" />
            <div className="letter-content">
              {letterPanels.map((panel, panelIndex) => {
                const visible = panel.filter((paragraphIndex) => visibleLetter[paragraphIndex].length > 0)
                if (!visible.length) return null
                return (
                  <section className="letter-panel" key={panelIndex}>
                    {visible.map((paragraphIndex) => {
                      const paragraph = visibleLetter[paragraphIndex]
                      const isWriting = !showAll && paragraph.length < birthdayConfig.letter[paragraphIndex].length
                      const className = paragraphIndex === 0
                        ? 'letter-typewriter'
                        : paragraphIndex === 6
                          ? 'letter-signature'
                          : 'letter-copy'
                      return (
                        <motion.p
                          key={paragraphIndex}
                          className={`${className}${isWriting ? ' letter-writing' : ''}`}
                          initial={{ opacity: 0, filter: 'blur(3px)', y: 5 }}
                          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                          transition={{ duration: 0.8 }}
                        >
                          {paragraph}
                          {isWriting && <span className="ink-caret" aria-hidden="true">▍</span>}
                        </motion.p>
                      )
                    })}
                  </section>
                )
              })}
            </div>
            {!showAll && typedCharacters < letterCharacterCount && (
              <p className="letter-reveal-hint">Tap the page to read it all at once.</p>
            )}
          </motion.article>
        )}
      </AnimatePresence>

      {opened && (
        <motion.article
          className={`birthday-pass ${journey.passClaimed ? 'claimed' : ''}`}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="pass-details">
            <p className="pass-ticket">Admit One · Ticket No. {journey.sessionCode}</p>
            <p className="pass-copy">{birthdayConfig.pass}</p>
            {!journey.passClaimed ? (
              <>
                <label htmlFor="pass-note" className="sr-only">A note for the pass</label>
                <textarea
                  id="pass-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={280}
                  placeholder={birthdayConfig.noteHint}
                />
                <button type="button" className="primary-button" onClick={claim}>Claim Pass</button>
              </>
            ) : (
              <div className="claimed-details" aria-live="polite">
                <p className="claim-stamp">CLAIMED</p>
                <time dateTime={journey.claimedAt ?? undefined}>{claimedDate}</time>
                <p>{birthdayConfig.claimedCopy}</p>
              </div>
            )}
          </div>
        </motion.article>
      )}
    </section>
  )
}
