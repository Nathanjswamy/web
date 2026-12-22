import { supabase } from './supabase'
import { loadLocalJourney, saveLocalJourney, createLocalJourney } from './storage'
import type { JourneyState, LanternWish } from '../types/journey'

let currentPromise: Promise<JourneyState> | null = null

async function ensureAnonymousSession() {
  if (!supabase) return
  const { data } = await supabase.auth.getSession()
  if (!data.session) await supabase.auth.signInAnonymously()
}

async function syncJourney(state: JourneyState) {
  if (!supabase) return
  await ensureAnonymousSession()
  await supabase.from('journey_sessions').upsert({
    id: state.id,
    session_code: state.sessionCode,
    current_room: state.currentRoom,
    highest_room: state.highestRoom,
    cards_unlocked: state.cardsUnlocked,
    best_pour_accuracy: state.bestPourAccuracy,
    pour_attempts: state.pourAttempts,
  }, { onConflict: 'id' })

  for (const wish of state.lanternWishes) {
    await supabase.from('lantern_wishes').upsert({
      id: wish.id,
      session_id: state.id,
      wish_text: wish.wishText,
      is_custom: wish.isCustom,
      created_at: wish.createdAt,
    }, { onConflict: 'id' })
  }

  if (state.passClaimed) {
    await supabase.from('pass_redemptions').upsert({
      id: crypto.randomUUID(),
      session_id: state.id,
      claimed: true,
      her_note: state.herNote,
    }, { onConflict: 'session_id' })
  }
}

export async function startOrResumeJourney(): Promise<JourneyState> {
  if (currentPromise) return currentPromise
  currentPromise = (async () => {
    const state = loadLocalJourney() ?? createLocalJourney()
    saveLocalJourney(state)
    try {
      await syncJourney(state)
    } catch {
      // Local progress remains complete and will retry on the next load.
    }
    return state
  })()
  return currentPromise
}

export function setRoom(room: number): JourneyState {
  const state = loadLocalJourney() ?? createLocalJourney()
  const next = {
    ...state,
    currentRoom: room,
    highestRoom: Math.max(state.highestRoom, room),
  }
  saveLocalJourney(next)
  void syncJourney(next).catch(() => undefined)
  return next
}

export function unlockCard(cardIndex: number | string): JourneyState {
  const state = loadLocalJourney() ?? createLocalJourney()
  const cardsUnlocked = state.cardsUnlocked.includes(cardIndex)
    ? state.cardsUnlocked
    : [...state.cardsUnlocked, cardIndex]
  const next = { ...state, cardsUnlocked }
  saveLocalJourney(next)
  void syncJourney(next).catch(() => undefined)
  return next
}

export function recordPour(accuracy: number): JourneyState {
  const state = loadLocalJourney() ?? createLocalJourney()
  const next = {
    ...state,
    pourAttempts: state.pourAttempts + 1,
    bestPourAccuracy: Math.max(state.bestPourAccuracy ?? 0, accuracy),
  }
  saveLocalJourney(next)
  void syncJourney(next).catch(() => undefined)
  return next
}

export function addLanternWish(wishText: string, isCustom: boolean): LanternWish {
  const state = loadLocalJourney() ?? createLocalJourney()
  const wish: LanternWish = {
    id: crypto.randomUUID(),
    wishText,
    isCustom,
    createdAt: new Date().toISOString(),
  }
  const next = {
    ...state,
    lanternWishes: [...state.lanternWishes, wish],
    lanternReleaseCount: state.lanternReleaseCount + 1,
  }
  saveLocalJourney(next)
  void syncJourney(next).catch(() => undefined)
  return wish
}

export function claimPass(note: string): JourneyState {
  const state = loadLocalJourney() ?? createLocalJourney()
  if (state.passClaimed) return state
  const next = {
    ...state,
    herNote: note.slice(0, 280),
    passClaimed: true,
    claimedAt: new Date().toISOString(),
  }
  saveLocalJourney(next)
  void syncJourney(next).catch(() => undefined)
  return next
}
