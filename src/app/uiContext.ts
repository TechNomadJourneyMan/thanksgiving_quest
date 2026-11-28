import { createContext, useContext } from 'react'
import type { LevelId, Screen } from '../game/types'

export type ModalKind = null | 'achievements' | 'atlas' | 'restart' | 'qr'

export interface UICtx {
  screen: Screen
  go: (screen: Screen) => void
  playLevel: (id: LevelId, fresh?: boolean) => void
  levelId: LevelId | null
  modal: ModalKind
  setModal: (m: ModalKind) => void
  focusLevel: LevelId | null
  setFocusLevel: (id: LevelId | null) => void
}

export const UIContext = createContext<UICtx | null>(null)

export function useUI(): UICtx {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI must be used inside UIContext')
  return ctx
}
