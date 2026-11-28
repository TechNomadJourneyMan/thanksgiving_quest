import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowLeft, Flame, Map as MapIcon, RotateCcw, Trophy, ChevronRight } from 'lucide-react'
import { useGame } from '../game/store'
import { useT } from '../i18n/useT'
import { useUI } from '../app/uiContext'
import { getLevel, levelMaxScore, type LevelDef, type Step } from '../content/levels'
import { AnimatedNumber, Stars } from '../components/ui/bits'
import { StepView } from '../steps/StepView'
import { POINTS, starsFor } from '../game/scoring'
import { popBus } from '../game/bus'
import { sfx } from '../game/sound'
import { Modal } from '../components/ui/Modal'
import { MemeCard } from '../components/MemeCard'
import { MEMES } from '../content/memes'
import { Gobbles } from '../components/Gobbles'
import { LEVEL_DONE_LINES, randomOf } from '../content/quips'
import type { LevelId, ScoreEntry, ScoreReason } from '../game/types'
import { SoundToggle } from '../components/HUD'

interface Result {
  level: LevelDef
  score: number
  log: ScoreEntry[]
  stars: number
  prevBest: number
  firstTime: boolean
  mistakes: number
  memeId: string
  line: string
}

const REASON_ORDER: ScoreReason[] = ['correct', 'streak', 'speed', 'game', 'perfect', 'reaction', 'bonus', 'secret', 'flawless']

export function LevelScreen() {
  const { state, dispatch } = useGame()
  const { t, tx } = useT()
  const ui = useUI()
  const levelId = ui.levelId as LevelId
  const level = getLevel(levelId)
  const run = state.activeRun?.levelId === levelId ? state.activeRun : null
  const [result, setResult] = useState<Result | null>(null)
  const [finishing, setFinishing] = useState(false)
  const advancing = useRef<string | null>(null)

  // Make sure a run exists for this level.
  useEffect(() => {
    if (!run && !result) dispatch({ type: 'runStart', levelId })
  }, [run, result, levelId, dispatch])

  const step: Step | undefined = run ? level.steps[run.stepIndex] : undefined

  // A reload after answering (but before pressing Next) skips the answered question.
  useEffect(() => {
    if (run && step && (step.kind === 'mcq' || step.kind === 'tf') && run.doneSteps?.includes(step.id)) {
      advance(step.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run?.stepIndex])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [run?.stepIndex])

  const finish = () => {
    if (!run) return
    let score = run.score
    const log = [...run.log]
    if (run.mistakes === 0) {
      score += POINTS.flawless
      log.push({ points: POINTS.flawless, reason: 'flawless' })
      dispatch({ type: 'runAward', points: POINTS.flawless, reason: 'flawless' })
      popBus.emit({ points: POINTS.flawless, label: 'flawless' })
    }
    if (level.id === 4) {
      const tfIds = level.steps.filter((s) => s.kind === 'tf').map((s) => s.id)
      if (!tfIds.some((id) => run.misses?.includes(id))) dispatch({ type: 'flag', flag: 'mythsPerfect' })
    }
    const stars = starsFor(score, levelMaxScore(level))
    const levelMemes = MEMES.filter((m) => m.triggers.includes(level.id === 7 ? 'final' : 'level'))
    const meme = levelMemes[Math.floor(Math.random() * levelMemes.length)]
    setResult({
      level,
      score,
      log,
      stars,
      prevBest: state.levelBest[level.id] ?? 0,
      firstTime: !state.completed.includes(level.id),
      mistakes: run.mistakes,
      memeId: meme.id,
      line: tx(randomOf(LEVEL_DONE_LINES)),
    })
    dispatch({ type: 'seeMeme', id: meme.id })
    dispatch({ type: 'runFinish', stars, reward: level.reward })
    sfx.fanfare()
    const colors = ['#d97732', '#e8b85b', '#873f3f', '#526b45', '#fff4df']
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 }, colors, disableForReducedMotion: true })
    window.setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0 }, colors, disableForReducedMotion: true }), 250)
    window.setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1 }, colors, disableForReducedMotion: true }), 400)
  }

  function advance(fromStepId: string) {
    if (!run || advancing.current === fromStepId) return
    if (level.steps[run.stepIndex]?.id !== fromStepId) return
    advancing.current = fromStepId
    sfx.click()
    // Finish on the next render so points awarded in the same click are included.
    if (run.stepIndex >= level.steps.length - 1) setFinishing(true)
    else dispatch({ type: 'runNext' })
  }

  useEffect(() => {
    if (finishing && run) {
      setFinishing(false)
      finish()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishing, run])

  const renderStep = (s: Step) => <StepView level={level} step={s} onDone={() => advance(s.id)} />

  const stepIndex = run?.stepIndex ?? level.steps.length - 1
  const displayScore = result ? result.score : run?.score ?? 0

  return (
    <div className="min-h-dvh" style={{ background: `linear-gradient(170deg, ${level.theme.from} 0%, #fff4df 55%, ${level.theme.from} 100%)` }}>
      <header className="sticky top-0 z-30 backdrop-blur-md bg-cream/75 border-b-2 border-brown/10">
        <div className="mx-auto max-w-4xl px-3 sm:px-5 py-2.5 flex items-center gap-2 sm:gap-3">
          <button className="btn btn-secondary !px-3 !py-2" onClick={() => ui.go('map')} title={t('progressSaved')}>
            <ArrowLeft size={18} /> <span className="hidden sm:inline">{t('backToMap')}</span>
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-brown leading-none">{t('level', { n: level.id })}</div>
            <div className="font-black text-base sm:text-lg leading-tight truncate">{tx(level.name)}</div>
          </div>
          <AnimatePresence>
            {run && run.streak >= 2 && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="chip bg-pumpkin text-cream" title={t('streak')}>
                <Flame size={15} /> ×{run.streak}
              </motion.div>
            )}
          </AnimatePresence>
          <div className="flex items-baseline gap-1.5 rounded-xl bg-ink text-cream px-3 py-1.5">
            <span className="text-[11px] font-bold opacity-70 hidden sm:inline">{t('levelScore')}</span>
            <AnimatedNumber value={displayScore} className="font-black text-lg tabular-nums" />
          </div>
          <SoundToggle />
        </div>
        <div className="mx-auto max-w-4xl px-3 sm:px-5 pb-2.5">
          <div className="flex gap-1" aria-label={t('stepOf', { n: stepIndex + 1, total: level.steps.length })}>
            {level.steps.map((s, i) => (
              <div
                key={s.id}
                className={`h-2 flex-1 rounded-full transition-colors ${i < stepIndex || result ? 'bg-forest' : i === stepIndex ? 'bg-pumpkin' : 'bg-brown/15'}`}
              />
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-3 sm:px-5 py-5 sm:py-8 relative z-10">
        <AnimatePresence mode="wait">
          {step && !result && (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            >
              {renderStep(step)}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <ResultsModal
        result={result}
        onMap={() => ui.go('map')}
        onReplay={() => {
          setResult(null)
          advancing.current = null
          dispatch({ type: 'runStart', levelId, fresh: true })
        }}
        onNext={() => {
          if (level.id === 7) ui.go('final')
          else {
            ui.setFocusLevel((level.id + 1) as LevelId)
            ui.go('map')
          }
        }}
      />
    </div>
  )
}

function ResultsModal({ result, onMap, onReplay, onNext }: { result: Result | null; onMap: () => void; onReplay: () => void; onNext: () => void }) {
  const { t, tx } = useT()
  const meme = result ? MEMES.find((m) => m.id === result.memeId) : undefined
  const sums = useMemo(() => {
    const map = new Map<ScoreReason, number>()
    result?.log.forEach((e) => map.set(e.reason, (map.get(e.reason) ?? 0) + e.points))
    return REASON_ORDER.filter((r) => map.has(r)).map((r) => ({ reason: r, points: map.get(r)! }))
  }, [result])

  if (!result) return <Modal open={false} onClose={onMap} dismissable={false}>{null}</Modal>
  const { level } = result
  const newBest = result.score > result.prevBest && !result.firstTime
  const powerName = { fifty: t('powerFifty'), hint: t('powerHint'), shield: t('powerShield') }[level.reward]
  const powerIcon = { fifty: '🍽️', hint: '💡', shield: '🛡️' }[level.reward]

  return (
    <Modal open onClose={onMap} dismissable={false} wide>
      <div className="grid gap-5 md:grid-cols-[1fr_300px] pt-5">
        <div>
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
            <div className="hand text-2xl text-burgundy">{tx(level.name)}</div>
            <h2 className="text-3xl sm:text-4xl font-black leading-tight">{t('levelComplete')}</h2>
          </motion.div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Stars count={result.stars} size={34} animated />
            <div className="flex items-baseline gap-2">
              <AnimatedNumber value={result.score} className="text-4xl font-black text-pumpkin-dark tabular-nums" />
              <span className="font-bold text-brown">{t('score').toLowerCase()}</span>
            </div>
            {newBest && <span className="chip bg-forest text-cream">{t('newBest')}</span>}
          </div>

          <div className="mt-4 grid sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-cream border-2 border-brown/15 p-3 flex items-center gap-3">
              <motion.span className="text-4xl" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.5, type: 'spring' }}>
                {level.item.emoji}
              </motion.span>
              <div className="leading-tight">
                <div className="text-xs font-bold text-brown">{t('itemRestored')}</div>
                <div className="font-black">{tx(level.item.name)}</div>
              </div>
            </div>
            {result.firstTime && level.id !== 7 && (
              <div className="rounded-2xl bg-gold/25 border-2 border-gold/60 p-3 flex items-center gap-3">
                <span className="text-4xl">{powerIcon}</span>
                <div className="leading-tight">
                  <div className="text-xs font-bold text-brown">{t('itemGained')}</div>
                  <div className="font-black">{powerName}</div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 rounded-2xl bg-cream border-2 border-brown/15 p-4">
            <div className="font-extrabold mb-2">{t('breakdown')}</div>
            <ul className="space-y-1">
              {sums.map((s) => (
                <li key={s.reason} className="flex justify-between text-[15px]">
                  <span>{t(`r_${s.reason}` as const)}</span>
                  <span className="font-black tabular-nums">+{s.points}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4">
            <Gobbles mood="love" gear={level.gear} size="sm">
              <span className="hand text-xl leading-tight">{result.line}</span>
            </Gobbles>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {meme && <MemeCard meme={meme} className="-rotate-1" />}
        </div>
      </div>
      <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
        <button className="btn btn-ghost" onClick={onReplay}>
          <RotateCcw size={18} /> {t('replay')}
        </button>
        <button className="btn btn-secondary" onClick={onMap}>
          <MapIcon size={18} /> {t('backToMapBtn')}
        </button>
        <button className="btn btn-primary text-lg" onClick={onNext} autoFocus>
          {level.id === 7 ? <Trophy size={20} /> : null}
          {level.id === 7 ? t('toFinale') : t('nextLocation')} {level.id !== 7 && <ChevronRight size={20} />}
        </button>
      </div>
    </Modal>
  )
}
