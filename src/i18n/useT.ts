import { useCallback } from 'react'
import { useGame } from '../game/store'
import { UI, type UIKey } from './ui'
import { format, pick, type Text } from './types'

export function useT() {
  const { state } = useGame()
  const lang = state.lang
  const t = useCallback((key: UIKey, vars?: Record<string, string | number>) => format(pick(UI[key], lang), vars), [lang])
  const tx = useCallback((text: Text | string, vars?: Record<string, string | number>) => format(pick(text, lang), vars), [lang])
  return { t, tx, lang }
}
