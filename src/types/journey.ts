export type LanternWish = {
  id: string
  wishText: string
  isCustom: boolean
  createdAt: string
}

export type JourneyState = {
  id: string
  sessionCode: string
  currentRoom: number
  highestRoom: number
  cardsUnlocked: Array<number | string>
  bestPourAccuracy: number | null
  pourAttempts: number
  lanternWishes: LanternWish[]
  lanternReleaseCount: number
  passClaimed: boolean
  claimedAt: string | null
  herNote: string
}
