import type { Lang } from '../i18n/types'

export type LevelId = 1 | 2 | 3 | 4 | 5 | 6 | 7
export const LEVEL_IDS: LevelId[] = [1, 2, 3, 4, 5, 6, 7]

export type PowerUp = 'fifty' | 'hint' | 'shield'
export type Inventory = Record<PowerUp, number>

export type ScoreReason =
  | 'correct'
  | 'streak'
  | 'speed'
  | 'game'
  | 'perfect'
  | 'flawless'
  | 'secret'
  | 'bonus'
  | 'reaction'

export interface ScoreEntry {
  points: number
  reason: ScoreReason
}

export interface ActiveRun {
  levelId: LevelId
  stepIndex: number
  score: number
  streak: number
  mistakes: number
  log: ScoreEntry[]
  /** Ids of steps answered wrong in this run. */
  misses: string[]
  /** Ids of question steps already answered (so a reload can't re-answer them). */
  doneSteps: string[]
}

export interface Stats {
  correct: number
  wrong: number
  bestStreak: number
  speedAnswers: number
  memesSeen: string[]
  countriesViewed: string[]
}

export interface GameState {
  v: 1
  lang: Lang
  muted: boolean
  playerName: string
  started: boolean
  introSeen: boolean
  completed: LevelId[]
  levelBest: Partial<Record<LevelId, number>>
  levelStars: Partial<Record<LevelId, number>>
  /** Points that live outside levels: achievement rewards and map secrets. */
  bonusPoints: number
  achievements: string[]
  secrets: string[]
  /** One-off accomplishments used by achievements (e.g. "tablePerfect"). */
  flags: string[]
  stats: Stats
  inventory: Inventory
  gratitudes: string[]
  atlasUnlocked: boolean
  activeRun: ActiveRun | null
  finished: boolean
}

export type Screen = 'start' | 'intro' | 'map' | 'level' | 'final' | 'team'
