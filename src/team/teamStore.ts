import { useEffect, useReducer } from 'react'

export interface Team {
  id: string
  name: string
  emoji: string
  color: string
  score: number
}

export interface CellResult {
  /** Team that answered correctly (null — nobody). */
  winner: string | null
}

export interface HistoryEntry {
  cell?: string
  changes: Record<string, number>
}

/** Team journey: the solo adventure map played by teams taking turns. */
export interface Journey {
  scores: Record<string, number>
  streaks: Record<string, number>
  turn: number
  completed: number[]
  levelId: number | null
  stepIndex: number
  levelGain: Record<string, number>
  answered: string[]
  secrets: string[]
  showResults: boolean
}

export function freshJourney(): Journey {
  return { scores: {}, streaks: {}, turn: 0, completed: [], levelId: null, stepIndex: 0, levelGain: {}, answered: [], secrets: [], showResults: false }
}

export interface TeamGame {
  v: 1
  phase: 'setup' | 'board' | 'final' | 'podium' | 'journeyMap' | 'journeyLevel' | 'journeyPodium'
  journey: Journey | null
  teams: Team[]
  played: Record<string, CellResult>
  timer: number
  penalty: boolean
  history: HistoryEntry[]
  final: { bets: Record<string, number>; stage: 'bets' | 'question' | 'judge'; results: Record<string, boolean | null> }
}

export const MAX_TEAMS = 10
export const TEAM_EMOJI = ['🦃', '🎃', '🥧', '🌽', '🍁', '🍎', '🥔', '🍗', '🌰', '🍂']
export const TEAM_COLORS = ['#d97732', '#526b45', '#873f3f', '#b8862f', '#754c24', '#3e7c6a', '#c2453d', '#3e5f7a', '#7a5c99', '#8a6d3b']

const PROFILE = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('profile')?.replace(/[^\w-]/g, '').slice(0, 24) : ''
const KEY = PROFILE ? `thanksgiving-quest:team:v1:${PROFILE}` : 'thanksgiving-quest:team:v1'

let seq = 0
const newId = () => `t${Date.now().toString(36)}${(seq++).toString(36)}`

export function makeTeam(index: number, name: string): Team {
  return { id: newId(), name, emoji: TEAM_EMOJI[index % TEAM_EMOJI.length], color: TEAM_COLORS[index % TEAM_COLORS.length], score: 0 }
}

function initial(defaultNames: string[]): TeamGame {
  return {
    v: 1,
    phase: 'setup',
    teams: defaultNames.slice(0, 2).map((n, i) => makeTeam(i, n)),
    played: {},
    timer: 30,
    penalty: true,
    history: [],
    final: { bets: {}, stage: 'bets', results: {} },
    journey: null,
  }
}

export type TeamAction =
  | { type: 'addTeam'; name: string }
  | { type: 'removeTeam'; id: string }
  | { type: 'renameTeam'; id: string; name: string }
  | { type: 'cycleEmoji'; id: string }
  | { type: 'setTimer'; seconds: number }
  | { type: 'setPenalty'; on: boolean }
  | { type: 'start' }
  | { type: 'score'; changes: Record<string, number>; cell?: string }
  | { type: 'closeCell'; cell: string; winner: string | null }
  | { type: 'undo' }
  | { type: 'toFinal' }
  | { type: 'setBet'; id: string; bet: number }
  | { type: 'finalStage'; stage: TeamGame['final']['stage'] }
  | { type: 'finalJudge'; id: string; correct: boolean }
  | { type: 'finishFinal' }
  | { type: 'backToBoard' }
  | { type: 'rematch' }
  | { type: 'newTeams' }
  | { type: 'jStart'; fresh?: boolean }
  | { type: 'jPlay'; levelId: number }
  | { type: 'jAward'; points: number }
  | { type: 'jAnswer'; correct: boolean; stepId?: string }
  | { type: 'jMistake' }
  | { type: 'jNext'; rotate: boolean }
  | { type: 'jComplete' }
  | { type: 'jCloseResults' }
  | { type: 'jSecret'; id: string; points: number }
  | { type: 'jToMap' }
  | { type: 'jTurn'; index: number }
  | { type: 'toHub' }

function activeTeamId(s: TeamGame): string | undefined {
  if (!s.journey || s.teams.length === 0) return undefined
  return s.teams[s.journey.turn % s.teams.length]?.id
}

function withJourney(s: TeamGame, fn: (j: Journey, team: string | undefined) => Journey): TeamGame {
  if (!s.journey) return s
  return { ...s, journey: fn(s.journey, activeTeamId(s)) }
}

function reducer(s: TeamGame, a: TeamAction): TeamGame {
  switch (a.type) {
    case 'jStart': {
      const j = s.journey
      const needFresh = a.fresh || !j || j.completed.length >= 7
      return { ...s, phase: 'journeyMap', journey: needFresh ? freshJourney() : { ...j, showResults: false } }
    }
    case 'jPlay':
      return withJourney({ ...s, phase: 'journeyLevel' }, (j) =>
        j.levelId === a.levelId ? j : { ...j, levelId: a.levelId, stepIndex: 0, levelGain: {}, answered: [], showResults: false },
      )
    case 'jAward':
      return withJourney(s, (j, team) =>
        team ? { ...j, scores: { ...j.scores, [team]: (j.scores[team] ?? 0) + a.points }, levelGain: { ...j.levelGain, [team]: (j.levelGain[team] ?? 0) + a.points } } : j,
      )
    case 'jAnswer':
      return withJourney(s, (j, team) =>
        team
          ? {
              ...j,
              streaks: { ...j.streaks, [team]: a.correct ? (j.streaks[team] ?? 0) + 1 : 0 },
              answered: a.stepId ? [...j.answered, a.stepId] : j.answered,
            }
          : j,
      )
    case 'jMistake':
      return withJourney(s, (j, team) => (team ? { ...j, streaks: { ...j.streaks, [team]: 0 } } : j))
    case 'jNext':
      return withJourney(s, (j) => ({ ...j, stepIndex: j.stepIndex + 1, turn: a.rotate ? j.turn + 1 : j.turn }))
    case 'jTurn':
      return withJourney(s, (j) => ({ ...j, turn: a.index }))
    case 'jComplete':
      return withJourney(s, (j) => ({
        ...j,
        turn: j.turn + 1,
        completed: j.levelId && !j.completed.includes(j.levelId) ? [...j.completed, j.levelId] : j.completed,
        showResults: true,
      }))
    case 'jCloseResults': {
      if (!s.journey) return s
      const done = s.journey.completed.length >= 7
      return { ...s, phase: done ? 'journeyPodium' : 'journeyMap', journey: { ...s.journey, showResults: false, levelId: null, stepIndex: 0, levelGain: {}, answered: [] } }
    }
    case 'jSecret':
      return withJourney(s, (j, team) =>
        j.secrets.includes(a.id) || !team
          ? j
          : { ...j, secrets: [...j.secrets, a.id], scores: { ...j.scores, [team]: (j.scores[team] ?? 0) + a.points }, levelGain: j.levelId ? { ...j.levelGain, [team]: (j.levelGain[team] ?? 0) + a.points } : j.levelGain },
      )
    case 'jToMap':
      return { ...s, phase: 'journeyMap' }
    case 'toHub':
      return { ...s, phase: 'setup' }
    case 'addTeam':
      if (s.teams.length >= MAX_TEAMS) return s
      return { ...s, teams: [...s.teams, makeTeam(s.teams.length, a.name)] }
    case 'removeTeam':
      if (s.teams.length <= 2) return s
      return { ...s, teams: s.teams.filter((t) => t.id !== a.id) }
    case 'renameTeam':
      return { ...s, teams: s.teams.map((t) => (t.id === a.id ? { ...t, name: a.name.slice(0, 22) } : t)) }
    case 'cycleEmoji':
      return {
        ...s,
        teams: s.teams.map((t) => (t.id === a.id ? { ...t, emoji: TEAM_EMOJI[(TEAM_EMOJI.indexOf(t.emoji) + 1) % TEAM_EMOJI.length] } : t)),
      }
    case 'setTimer':
      return { ...s, timer: a.seconds }
    case 'setPenalty':
      return { ...s, penalty: a.on }
    case 'start':
      return { ...s, phase: 'board' }
    case 'score':
      return {
        ...s,
        teams: s.teams.map((t) => (a.changes[t.id] ? { ...t, score: t.score + a.changes[t.id] } : t)),
        history: [...s.history, { cell: a.cell, changes: a.changes }].slice(-80),
      }
    case 'closeCell':
      return { ...s, played: { ...s.played, [a.cell]: { winner: a.winner } } }
    case 'undo': {
      const last = s.history[s.history.length - 1]
      if (!last) return s
      const played = { ...s.played }
      if (last.cell && played[last.cell]) delete played[last.cell]
      return {
        ...s,
        teams: s.teams.map((t) => (last.changes[t.id] ? { ...t, score: t.score - last.changes[t.id] } : t)),
        played,
        history: s.history.slice(0, -1),
      }
    }
    case 'toFinal':
      return { ...s, phase: 'final', final: { bets: {}, stage: 'bets', results: {} } }
    case 'setBet':
      return { ...s, final: { ...s.final, bets: { ...s.final.bets, [a.id]: a.bet } } }
    case 'finalStage':
      return { ...s, final: { ...s.final, stage: a.stage } }
    case 'finalJudge':
      return { ...s, final: { ...s.final, results: { ...s.final.results, [a.id]: a.correct } } }
    case 'finishFinal': {
      const changes: Record<string, number> = {}
      for (const t of s.teams) {
        const bet = Math.max(0, Math.min(s.final.bets[t.id] ?? 0, Math.max(0, t.score)))
        const r = s.final.results[t.id]
        if (r === true) changes[t.id] = bet
        else if (r === false) changes[t.id] = -bet
      }
      return {
        ...s,
        phase: 'podium',
        teams: s.teams.map((t) => ({ ...t, score: t.score + (changes[t.id] ?? 0) })),
        history: [...s.history, { changes }],
      }
    }
    case 'backToBoard':
      return { ...s, phase: 'board' }
    case 'rematch':
      return { ...s, phase: 'board', played: {}, history: [], teams: s.teams.map((t) => ({ ...t, score: 0 })), final: { bets: {}, stage: 'bets', results: {} } }
    case 'newTeams':
      return { ...s, phase: 'setup', played: {}, history: [], teams: s.teams.map((t) => ({ ...t, score: 0 })), final: { bets: {}, stage: 'bets', results: {} } }
    default:
      return s
  }
}

function load(defaultNames: string[]): TeamGame {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw) as TeamGame
      if (saved.v === 1 && Array.isArray(saved.teams) && saved.teams.length >= 2) return { ...initial(defaultNames), ...saved }
    }
  } catch {
    /* ignore broken saves */
  }
  return initial(defaultNames)
}

export function useTeamGame(defaultNames: string[]) {
  const [state, dispatch] = useReducer(reducer, defaultNames, load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage unavailable */
    }
  }, [state])
  return [state, dispatch] as const
}
