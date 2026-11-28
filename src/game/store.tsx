import { createContext, useContext, useEffect, useReducer, useRef, type Dispatch, type ReactNode } from 'react'
import { detectLang, type Lang } from '../i18n/types'
import type { ActiveRun, GameState, LevelId, PowerUp, ScoreReason } from './types'
import { ACHIEVEMENTS } from '../content/achievements'
import { popBus, toastBus } from './bus'
import { setMuted, sfx } from './sound'

/** `?profile=name` keeps a separate save slot (handy for sharing one device or testing). */
const PROFILE = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('profile')?.replace(/[^\w-]/g, '').slice(0, 24) : ''
const STORAGE_KEY = PROFILE ? `thanksgiving-quest:v1:${PROFILE}` : 'thanksgiving-quest:v1'

export function initialState(lang: Lang = detectLang(), muted = false): GameState {
  return {
    v: 1,
    lang,
    muted,
    playerName: '',
    started: false,
    introSeen: false,
    completed: [],
    levelBest: {},
    levelStars: {},
    bonusPoints: 0,
    achievements: [],
    secrets: [],
    flags: [],
    stats: { correct: 0, wrong: 0, bestStreak: 0, speedAnswers: 0, memesSeen: [], countriesViewed: [] },
    inventory: { fifty: 0, hint: 0, shield: 0 },
    gratitudes: [],
    atlasUnlocked: false,
    activeRun: null,
    finished: false,
  }
}

function load(): GameState {
  const base = initialState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const saved = JSON.parse(raw) as Partial<GameState>
    if (saved.v !== 1) return base
    return {
      ...base,
      ...saved,
      stats: { ...base.stats, ...(saved.stats ?? {}) },
      inventory: { ...base.inventory, ...(saved.inventory ?? {}) },
    }
  } catch {
    return base
  }
}

export type Action =
  | { type: 'setLang'; lang: Lang }
  | { type: 'toggleMute' }
  | { type: 'setName'; name: string }
  | { type: 'start' }
  | { type: 'introSeen' }
  | { type: 'runStart'; levelId: LevelId; fresh?: boolean }
  | { type: 'runAward'; points: number; reason: ScoreReason }
  | { type: 'runAnswer'; correct: boolean; speed?: boolean; stepId?: string }
  | { type: 'runMistake' }
  | { type: 'runNext' }
  | { type: 'runFinish'; stars: number; reward: PowerUp }
  | { type: 'runAbandon' }
  | { type: 'flag'; flag: string }
  | { type: 'unlockAchievement'; id: string; reward: number }
  | { type: 'secret'; id: string; points: number }
  | { type: 'viewCountry'; id: string }
  | { type: 'seeMeme'; id: string }
  | { type: 'setGratitudes'; list: string[] }
  | { type: 'useItem'; item: PowerUp }
  | { type: 'unlockAtlas' }
  | { type: 'reset' }

function addUnique<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list : [...list, item]
}

function updateRun(state: GameState, fn: (run: ActiveRun) => ActiveRun): GameState {
  if (!state.activeRun) return state
  return { ...state, activeRun: fn(state.activeRun) }
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'setLang':
      return { ...state, lang: action.lang }
    case 'toggleMute':
      return { ...state, muted: !state.muted }
    case 'setName':
      return { ...state, playerName: action.name.slice(0, 24) }
    case 'start':
      return { ...state, started: true }
    case 'introSeen':
      return { ...state, introSeen: true, started: true }
    case 'runStart': {
      if (!action.fresh && state.activeRun?.levelId === action.levelId) return state
      return {
        ...state,
        activeRun: { levelId: action.levelId, stepIndex: 0, score: 0, streak: 0, mistakes: 0, log: [], misses: [], doneSteps: [] },
      }
    }
    case 'runAward':
      return updateRun(state, (r) => ({
        ...r,
        score: r.score + action.points,
        log: [...r.log, { points: action.points, reason: action.reason }],
      }))
    case 'runAnswer': {
      if (!state.activeRun) return state
      const run = { ...state.activeRun, doneSteps: action.stepId ? [...(state.activeRun.doneSteps ?? []), action.stepId] : state.activeRun.doneSteps ?? [] }
      if (action.correct) {
        const streak = run.streak + 1
        return {
          ...state,
          activeRun: { ...run, streak },
          stats: {
            ...state.stats,
            correct: state.stats.correct + 1,
            bestStreak: Math.max(state.stats.bestStreak, streak),
            speedAnswers: state.stats.speedAnswers + (action.speed ? 1 : 0),
          },
        }
      }
      return {
        ...state,
        activeRun: {
          ...run,
          streak: 0,
          mistakes: run.mistakes + 1,
          misses: action.stepId ? [...(run.misses ?? []), action.stepId] : run.misses ?? [],
        },
        stats: { ...state.stats, wrong: state.stats.wrong + 1 },
      }
    }
    case 'runMistake':
      return updateRun(state, (r) => ({ ...r, streak: 0, mistakes: r.mistakes + 1 }))
    case 'runNext':
      return updateRun(state, (r) => ({ ...r, stepIndex: r.stepIndex + 1 }))
    case 'runFinish': {
      const run = state.activeRun
      if (!run) return state
      const id = run.levelId
      const firstTime = !state.completed.includes(id)
      return {
        ...state,
        completed: addUnique(state.completed, id).sort((a, b) => a - b) as LevelId[],
        levelBest: { ...state.levelBest, [id]: Math.max(state.levelBest[id] ?? 0, run.score) },
        levelStars: { ...state.levelStars, [id]: Math.max(state.levelStars[id] ?? 0, action.stars) },
        inventory: firstTime && id !== 7 ? { ...state.inventory, [action.reward]: state.inventory[action.reward] + 1 } : state.inventory,
        flags: run.mistakes === 0 ? addUnique(state.flags, 'flawless') : state.flags,
        activeRun: null,
        finished: state.finished || id === 7,
      }
    }
    case 'runAbandon':
      return { ...state, activeRun: null }
    case 'flag':
      return { ...state, flags: addUnique(state.flags, action.flag) }
    case 'unlockAchievement':
      if (state.achievements.includes(action.id)) return state
      return { ...state, achievements: [...state.achievements, action.id], bonusPoints: state.bonusPoints + action.reward }
    case 'secret': {
      if (state.secrets.includes(action.id)) return state
      const secrets = [...state.secrets, action.id]
      if (state.activeRun) {
        return {
          ...state,
          secrets,
          activeRun: {
            ...state.activeRun,
            score: state.activeRun.score + action.points,
            log: [...state.activeRun.log, { points: action.points, reason: 'secret' }],
          },
        }
      }
      return { ...state, secrets, bonusPoints: state.bonusPoints + action.points }
    }
    case 'viewCountry':
      return { ...state, stats: { ...state.stats, countriesViewed: addUnique(state.stats.countriesViewed, action.id) } }
    case 'seeMeme':
      return { ...state, stats: { ...state.stats, memesSeen: addUnique(state.stats.memesSeen, action.id) } }
    case 'setGratitudes':
      return { ...state, gratitudes: action.list.slice(0, 7) }
    case 'useItem':
      if (state.inventory[action.item] <= 0) return state
      return { ...state, inventory: { ...state.inventory, [action.item]: state.inventory[action.item] - 1 } }
    case 'unlockAtlas':
      return { ...state, atlasUnlocked: true }
    case 'reset':
      return initialState(state.lang, state.muted)
    default:
      return state
  }
}

export function totalScore(state: GameState): number {
  return Object.values(state.levelBest).reduce((a, b) => a + (b ?? 0), 0) + state.bonusPoints
}

interface Ctx {
  state: GameState
  dispatch: Dispatch<Action>
}
const GameContext = createContext<Ctx | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  // Persist every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage can be full or blocked (private mode) — the game still works in memory */
    }
  }, [state])

  useEffect(() => {
    setMuted(state.muted)
  }, [state.muted])

  useEffect(() => {
    document.documentElement.lang = state.lang
  }, [state.lang])

  // Achievement watcher.
  const pending = useRef(new Set<string>())
  useEffect(() => {
    for (const a of ACHIEVEMENTS) {
      if (state.achievements.includes(a.id) || pending.current.has(a.id)) continue
      if (a.check(state)) {
        pending.current.add(a.id)
        dispatch({ type: 'unlockAchievement', id: a.id, reward: a.reward })
        sfx.achievement()
        toastBus.emit({ icon: a.icon, title: a.name, body: a.desc, points: a.reward })
        popBus.emit({ points: a.reward, label: 'achievement' })
      }
    }
  }, [state])

  useEffect(() => {
    if (state.achievements.length === 0) pending.current.clear()
  }, [state.achievements.length])

  return <GameContext.Provider value={{ state, dispatch }}>{children}</GameContext.Provider>
}

export function useGame(): Ctx {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used inside GameProvider')
  return ctx
}
