import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { GameProvider, useGame } from './game/store'
import { UIContext, type ModalKind, type UICtx } from './app/uiContext'
import type { LevelId, Screen } from './game/types'
import { StartScreen } from './screens/StartScreen'
import { IntroStory } from './screens/IntroStory'
import { MapScreen } from './screens/MapScreen'
import { LevelScreen } from './screens/LevelScreen'
import { FinalScreen } from './screens/FinalScreen'
import { TeamMode } from './screens/TeamMode'
import { AppModals } from './screens/Modals'
import { FallingLeaves, MemeLayer, ScorePops, Toasts } from './components/Overlays'

function Shell() {
  const { state, dispatch } = useGame()
  const [screen, setScreen] = useState<Screen>('start')
  const [levelId, setLevelId] = useState<LevelId | null>(null)
  const [modal, setModal] = useState<ModalKind>(null)
  const [focusLevel, setFocusLevel] = useState<LevelId | null>(null)

  const go = useCallback((s: Screen) => {
    setModal(null)
    setScreen(s)
    window.scrollTo({ top: 0 })
  }, [])

  const playLevel = useCallback(
    (id: LevelId, fresh = false) => {
      const unlocked = id === 1 || state.completed.includes((id - 1) as LevelId)
      if (!unlocked) return
      dispatch({ type: 'runStart', levelId: id, fresh })
      setLevelId(id)
      go('level')
    },
    [state.completed, dispatch, go],
  )

  const ui: UICtx = useMemo(
    () => ({ screen, go, playLevel, levelId, modal, setModal, focusLevel, setFocusLevel }),
    [screen, go, playLevel, levelId, modal, focusLevel],
  )

  // Guard against impossible screens after a reset.
  const effective: Screen = screen === 'level' && !levelId ? 'map' : screen === 'final' && !state.finished ? 'map' : screen

  return (
    <UIContext.Provider value={ui}>
      {effective !== 'level' && effective !== 'final' && effective !== 'team' && <FallingLeaves count={effective === 'start' ? 16 : 9} />}
      <AnimatePresence mode="wait">
        <motion.div
          key={effective + (effective === 'level' ? levelId : '')}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="relative z-10"
        >
          {effective === 'start' && <StartScreen />}
          {effective === 'intro' && <IntroStory />}
          {effective === 'map' && <MapScreen />}
          {effective === 'level' && <LevelScreen />}
          {effective === 'final' && <FinalScreen />}
          {effective === 'team' && <TeamMode />}
        </motion.div>
      </AnimatePresence>
      <AppModals />
      <ScorePops />
      <Toasts />
      <MemeLayer />
    </UIContext.Provider>
  )
}

export default function App() {
  return (
    <GameProvider>
      <Shell />
    </GameProvider>
  )
}
