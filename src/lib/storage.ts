import type { JourneyState } from '../types/journey'

const STORAGE_KEY = 'birthday-journal-v1'

export const createLocalJourney = (): JourneyState => ({
  id: crypto.randomUUID(),
  sessionCode: crypto.randomUUID().slice(0, 8).toUpperCase(),
  currentRoom: 0,
  highestRoom: 0,
  cardsUnlocked: [],
  bestPourAccuracy: null,
  pourAttempts: 0,
  lanternWishes: [],
  lanternReleaseCount: 0,
  passClaimed: false,
  claimedAt: null,
  herNote: '',
})

export function loadLocalJourney(): JourneyState | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value ? JSON.parse(value) as JourneyState : null
  } catch {
    return null
  }
}

export function saveLocalJourney(state: JourneyState): JourneyState {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  return state
}
