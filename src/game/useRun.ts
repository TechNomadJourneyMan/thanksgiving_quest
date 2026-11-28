import { createContext, useCallback, useContext, type Dispatch } from 'react'
import { useGame } from './store'
import { popBus } from './bus'
import { sfx } from './sound'
import { POINTS } from './scoring'
import { SECRET_POINTS } from '../content/achievements'
import type { ScoreReason } from './types'
import type { Action } from './store'

/**
 * Lets another mode (the team journey) reuse the level steps while routing points elsewhere.
 * Anything provided here replaces the solo implementation.
 */
export interface RunOverride {
  award: (points: number, reason: ScoreReason, popLabel?: string) => void
  answer: (correct: boolean, opts?: { speed?: boolean; stepId?: string }) => void
  mistake: () => void
  flag: (f: string) => void
  secret: (id: string) => boolean
  dispatch: Dispatch<Action>
  isTeam: boolean
}
export const RunOverrideContext = createContext<RunOverride | null>(null)

/** Scoring helpers for the level that is currently being played. */
export function useRun() {
  const { state, dispatch } = useGame()
  const run = state.activeRun

  const award = useCallback(
    (points: number, reason: ScoreReason, popLabel?: string) => {
      dispatch({ type: 'runAward', points, reason })
      popBus.emit({ points, label: popLabel ?? reason })
      sfx.coin()
    },
    [dispatch],
  )

  const answer = useCallback(
    (correct: boolean, opts: { speed?: boolean; stepId?: string } = {}) => {
      if (!run) return
      dispatch({ type: 'runAnswer', correct, speed: correct && opts.speed, stepId: opts.stepId })
      if (correct) {
        award(POINTS.correct, 'correct')
        if (opts.speed) award(POINTS.speed, 'speed')
        const streak = run.streak + 1
        if (streak % POINTS.streakEvery === 0) award(POINTS.streak, 'streak', `streak:${streak}`)
      }
    },
    [run, dispatch, award],
  )

  const mistake = useCallback(() => dispatch({ type: 'runMistake' }), [dispatch])
  const flag = useCallback((f: string) => dispatch({ type: 'flag', flag: f }), [dispatch])

  const secret = useCallback(
    (id: string) => {
      if (state.secrets.includes(id)) return false
      dispatch({ type: 'secret', id, points: SECRET_POINTS })
      popBus.emit({ points: SECRET_POINTS, label: 'secret' })
      sfx.achievement()
      return true
    },
    [state.secrets, dispatch],
  )

  const override = useContext(RunOverrideContext)
  const base = { run, state, dispatch, award, answer, mistake, flag, secret, isTeam: false }
  return override ? { ...base, ...override } : base
}
