import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { JourneyState } from './types/journey'
import { startOrResumeJourney, setRoom } from './lib/journeyService'
import { createLocalJourney, loadLocalJourney, saveLocalJourney } from './lib/storage'
import Threshold from './rooms/Threshold'
import Gallery from './rooms/Gallery'
import Speakeasy from './rooms/Speakeasy'
import Courtyard from './rooms/Courtyard'
import LetterRoom from './rooms/LetterRoom'
import Grain from './components/Grain'
import GlobalChrome from './components/GlobalChrome'

function App() {
  const [journey, setJourney] = useState<JourneyState>(
    () => loadLocalJourney() ?? createLocalJourney(),
  )
  const [transitioning, setTransitioning] = useState(false)

  useEffect(() => {
    void startOrResumeJourney().then(setJourney)
  }, [])

  const goToRoom = (room: number) => {
    if (transitioning || room === journey.currentRoom) return
    if (room > journey.highestRoom + 1) return
    setTransitioning(true)
    window.setTimeout(() => {
      const next = setRoom(room)
      setJourney(next)
      setTransitioning(false)
    }, 900)
  }

  const enterThreshold = () => {
    setTransitioning(true)
    window.setTimeout(() => {
      const next = setRoom(1)
      setJourney(next)
      saveLocalJourney(next)
      setTransitioning(false)
    }, 900)
  }

  const updateJourney = (next: JourneyState) => setJourney(next)

  const room = {
    0: <Threshold onEnter={enterThreshold} />,
    1: <Gallery journey={journey} onUpdate={updateJourney} onNext={() => goToRoom(2)} />,
    2: <Speakeasy journey={journey} onUpdate={updateJourney} onNext={() => goToRoom(3)} />,
    3: <Courtyard journey={journey} onUpdate={updateJourney} onNext={() => goToRoom(4)} />,
    4: <LetterRoom journey={journey} onUpdate={updateJourney} />,
  }[journey.currentRoom] ?? null

  return (
    <main className="app-shell">
      <Grain />
      {journey.currentRoom > 0 && (
        <GlobalChrome
          currentRoom={journey.currentRoom}
          highestRoom={journey.highestRoom}
          onNavigate={goToRoom}
        />
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={journey.currentRoom}
          className="room"
          initial={{ opacity: 0, scale: 1.025 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.985 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {room}
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {transitioning && (
          <motion.div
            className="door-transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            aria-hidden="true"
          >
            <motion.div
              className="door-light"
              initial={{ scaleX: 0.15, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

export default App
