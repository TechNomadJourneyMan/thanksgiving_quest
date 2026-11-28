import { useEffect, useMemo, useRef, useState, type Dispatch } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowLeft, ChevronRight, Flame, Lock, Map as MapIcon, Play, Trophy, Users } from 'lucide-react'
import { useT } from '../i18n/useT'
import { useUI } from '../app/uiContext'
import type { Text } from '../i18n/types'
import type { Team, TeamAction, TeamGame } from '../team/teamStore'
import { LEVELS, getLevel } from '../content/levels'
import { AdventureMap, LAYOUTS } from './AdventureMap'
import { useMapLayout } from './MapScreen'
import { Modal } from '../components/ui/Modal'
import { AnimatedNumber } from '../components/ui/bits'
import { StepView } from '../steps/StepView'
import { RunOverrideContext, type RunOverride } from '../game/useRun'
import { POINTS } from '../game/scoring'
import { popBus } from '../game/bus'
import { sfx } from '../game/sound'
import { SECRETS, SECRET_POINTS } from '../content/achievements'
import { MemeCard } from '../components/MemeCard'
import { pickMeme } from '../game/memePicker'
import { PodiumView } from './TeamMode'
import type { LevelId } from '../game/types'

type P = { game: TeamGame; dispatch: Dispatch<TeamAction> }

const J = {
  title: { en: 'Team journey', ru: 'Командное путешествие' },
  hub: { en: 'Teams & modes', ru: 'Команды и режимы' },
  nextTurn: { en: 'Next turn', ru: 'Следующий ход' },
  turn: { en: 'Turn', ru: 'Ход команды' },
  whoAnswers: { en: 'Who answers now? Tap to change:', ru: 'Кто отвечает? Нажмите, чтобы сменить:' },
  storyNote: { en: 'Read it together — the turns start with the first question.', ru: 'Прочитайте вместе — ходы начнутся с первого вопроса.' },
  play: { en: 'Play this location', ru: 'Играть локацию' },
  resume: { en: 'Continue from step {n}', ru: 'Продолжить с шага {n}' },
  done: { en: 'Location restored', ru: 'Локация пройдена' },
  locked: { en: 'Restore the previous location first.', ru: 'Сначала пройдите предыдущую локацию.' },
  progress: { en: '{n} of 7 locations restored', ru: 'Пройдено локаций: {n} из 7' },
  results: { en: 'Location restored!', ru: 'Локация пройдена!' },
  earned: { en: 'Points in this location', ru: 'Очки за эту локацию' },
  total: { en: 'Total', ru: 'Всего' },
  nextLoc: { en: 'Next location', ru: 'Следующая локация' },
  toPodium: { en: 'To the podium!', ru: 'К пьедесталу!' },
  map: { en: 'Map', ru: 'Карта' },
  rematch: { en: 'New journey (same teams)', ru: 'Новое путешествие (те же команды)' },
  seePodium: { en: 'See the podium', ru: 'Смотреть пьедестал' },
  hint: {
    en: 'Teams take turns: every question or mini-game goes to the team whose turn it is. Correct answer +100, 3 in a row +50, mini-game +150, flawless mini-game +100, secrets +200.',
    ru: 'Команды ходят по очереди: каждый вопрос или мини-игра — команде, чей ход. Верный ответ +100, три подряд +50, мини-игра +150, мини-игра без ошибок +100, секреты +200.',
  },
} satisfies Record<string, Text>

function useJourneyTeams(game: TeamGame) {
  const j = game.journey!
  const teams: Team[] = game.teams.map((t) => ({ ...t, score: j.scores[t.id] ?? 0 }))
  const active = teams[j.turn % teams.length]
  return { j, teams, active }
}

function JourneyScores({ game, dispatch, selectable = false }: P & { selectable?: boolean }) {
  const { j, teams, active } = useJourneyTeams(game)
  const { tx } = useT()
  const top = Math.max(...teams.map((t) => t.score))
  return (
    <div>
      {selectable && <div className="mb-1.5 text-xs font-bold text-brown">{tx(J.whoAnswers)}</div>}
      <div className="flex flex-wrap gap-2">
        {teams.map((t, i) => {
          const isActive = t.id === active.id
          const streak = j.streaks[t.id] ?? 0
          return (
            <motion.button
              key={t.id}
              layout
              disabled={!selectable}
              onClick={() => selectable && dispatch({ type: 'jTurn', index: i })}
              className={`relative flex items-center gap-2 rounded-2xl border-[3px] px-3 py-2 text-left bg-cream text-ink ${selectable ? 'cursor-pointer' : 'cursor-default'} ${isActive ? 'scale-[1.04]' : 'opacity-75'}`}
              style={{ borderColor: t.color, boxShadow: isActive ? `0 5px 0 ${t.color}, 0 0 0 4px ${t.color}55` : 'none' }}
              aria-pressed={isActive}
            >
              {top > 0 && t.score === top && <span className="absolute -top-3 -right-2 text-lg">👑</span>}
              <span className="text-2xl">{t.emoji}</span>
              <span className="min-w-0">
                <span className="block font-black text-sm leading-tight truncate max-w-[9rem]">{t.name}</span>
                <AnimatedNumber value={t.score} className="block font-black text-xl tabular-nums leading-tight" />
              </span>
              {streak >= 2 && (
                <span className="chip !px-1.5 !py-0.5 bg-pumpkin text-cream text-xs">
                  <Flame size={12} />×{streak}
                </span>
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

/* ───────────────────────────── Map ───────────────────────────── */

export function JourneyMap({ game, dispatch }: P) {
  const { tx } = useT()
  const layout = useMapLayout()
  const { j, active } = useJourneyTeams(game)
  const [selected, setSelected] = useState<LevelId | null>(null)
  const completed = j.completed as LevelId[]
  const current = (LEVELS.find((l) => !completed.includes(l.id) && (l.id === 1 || completed.includes((l.id - 1) as LevelId)))?.id ?? null) as LevelId | null
  const L = LAYOUTS[layout]
  const allDone = completed.length >= 7

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl sm:text-3xl font-black">🗺️ {tx(J.title)}</h1>
        <span className="chip bg-cream/10 text-cream border-2 border-cream/20">{tx(J.progress, { n: completed.length })}</span>
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="btn btn-ghost !text-cream/80 hover:!bg-cream/10 !py-2" onClick={() => dispatch({ type: 'toHub' })}>
            <Users size={18} /> {tx(J.hub)}
          </button>
          {allDone && (
            <button className="btn btn-primary !py-2" onClick={() => dispatch({ type: 'jCloseResults' })}>
              <Trophy size={18} /> {tx(J.seePodium)}
            </button>
          )}
        </div>
      </div>
      <p className="text-cream/80 text-sm leading-relaxed max-w-3xl">{tx(J.hint)}</p>
      <JourneyScores game={game} dispatch={dispatch} />
      {!allDone && (
        <div className="text-sm font-bold text-gold">
          {tx(J.nextTurn)}: {active.emoji} {active.name}
        </div>
      )}
      <div
        className="mx-auto rounded-[28px] overflow-hidden border-[3px] border-cream/30"
        style={{ aspectRatio: `${L.w} / ${L.h}`, maxWidth: layout === 'wide' ? `calc((100dvh - 120px) * ${L.w / L.h})` : undefined }}
      >
        <AdventureMap
          layout={layout}
          completed={completed}
          current={current}
          stars={{}}
          onSelect={(id) => {
            sfx.click()
            setSelected(id)
          }}
          onSecret={() => {
            if (j.secrets.includes(SECRETS.mapPumpkin)) return
            dispatch({ type: 'jSecret', id: SECRETS.mapPumpkin, points: SECRET_POINTS })
            popBus.emit({ points: SECRET_POINTS, label: 'secret' })
            sfx.achievement()
          }}
          secretFound={j.secrets.includes(SECRETS.mapPumpkin)}
        />
      </div>

      <JourneyCard
        id={selected}
        game={game}
        onClose={() => setSelected(null)}
        onPlay={(id) => {
          setSelected(null)
          dispatch({ type: 'jPlay', levelId: id })
          window.scrollTo({ top: 0 })
        }}
      />
    </div>
  )
}

function JourneyCard({ id, game, onClose, onPlay }: { id: LevelId | null; game: TeamGame; onClose: () => void; onPlay: (id: LevelId) => void }) {
  const { tx } = useT()
  const [last, setLast] = useState<LevelId | null>(id)
  useEffect(() => {
    if (id) setLast(id)
  }, [id])
  const shown = id ?? last
  if (!shown) return <Modal open={false} onClose={onClose}>{null}</Modal>
  const j = game.journey!
  const level = getLevel(shown)
  const done = j.completed.includes(level.id)
  const unlocked = level.id === 1 || j.completed.includes(level.id - 1)
  const inProgress = j.levelId === level.id && j.stepIndex > 0
  return (
    <Modal
      open={id !== null}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          <span className="grid place-items-center w-9 h-9 rounded-full bg-pumpkin text-cream text-lg font-black border-2 border-ink">{level.id}</span>
          {tx(level.name)}
        </span>
      }
    >
      <h3 className="text-lg font-black text-burgundy leading-tight">{tx(level.title)}</h3>
      <p className="mt-1 text-[15px] leading-relaxed text-ink/85">{tx(level.description)}</p>
      <ul className="mt-3 space-y-1">
        {level.tasks.map((task) => (
          <li key={task.en} className="flex gap-2 text-[15px]">
            <span className="text-pumpkin">◆</span> {tx(task)}
          </li>
        ))}
      </ul>
      <div className="mt-5">
        {done ? (
          <div className="chip bg-forest text-cream">✓ {tx(J.done)}</div>
        ) : !unlocked ? (
          <div className="flex items-center gap-2 font-bold text-burgundy">
            <Lock size={18} /> {tx(J.locked)}
          </div>
        ) : (
          <button className="btn btn-primary text-lg w-full sm:w-auto" onClick={() => onPlay(level.id)}>
            <Play size={20} fill="currentColor" /> {inProgress ? tx(J.resume, { n: j.stepIndex + 1 }) : tx(J.play)}
          </button>
        )}
      </div>
    </Modal>
  )
}

/* ───────────────────────────── Level ───────────────────────────── */

export function JourneyLevel({ game, dispatch }: P) {
  const { tx } = useT()
  const { j, teams, active } = useJourneyTeams(game)
  const level = getLevel(j.levelId ?? 1)
  const step = level.steps[Math.min(j.stepIndex, level.steps.length - 1)]
  const advancing = useRef<string | null>(null)
  const scored = step.kind !== 'story'

  const award: RunOverride['award'] = (points, reason, popLabel) => {
    dispatch({ type: 'jAward', points })
    popBus.emit({ points, label: popLabel ?? reason })
    sfx.coin()
  }
  const override: RunOverride = {
    isTeam: true,
    dispatch: () => undefined,
    award,
    answer: (correct, opts = {}) => {
      dispatch({ type: 'jAnswer', correct, stepId: opts.stepId })
      if (correct) {
        award(POINTS.correct, 'correct')
        if (opts.speed) award(POINTS.speed, 'speed')
        const streak = (j.streaks[active.id] ?? 0) + 1
        if (streak % POINTS.streakEvery === 0) award(POINTS.streak, 'streak', `streak:${streak}`)
      }
    },
    mistake: () => dispatch({ type: 'jMistake' }),
    flag: () => undefined,
    secret: (id) => {
      if (j.secrets.includes(id)) return false
      dispatch({ type: 'jSecret', id, points: SECRET_POINTS })
      popBus.emit({ points: SECRET_POINTS, label: 'secret' })
      sfx.achievement()
      return true
    },
  }

  const advance = (fromId: string) => {
    if (advancing.current === `${j.levelId}-${fromId}` || step.id !== fromId) return
    advancing.current = `${j.levelId}-${fromId}`
    sfx.click()
    if (j.stepIndex >= level.steps.length - 1) dispatch({ type: 'jComplete' })
    else dispatch({ type: 'jNext', rotate: step.kind !== 'story' })
  }

  // A reload after answering skips the answered question.
  useEffect(() => {
    if ((step.kind === 'mcq' || step.kind === 'tf') && j.answered.includes(step.id) && !j.showResults) advance(step.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [j.stepIndex])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [j.stepIndex])

  return (
    <div className="rounded-[28px] px-3 sm:px-6 py-5 sm:py-7" style={{ background: `linear-gradient(170deg, ${level.theme.from} 0%, #fff4df 55%, ${level.theme.from} 100%)` }}>
      <div className="mx-auto max-w-4xl text-ink">
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-secondary !px-3 !py-2" onClick={() => dispatch({ type: 'jToMap' })}>
            <ArrowLeft size={18} /> {tx(J.map)}
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-brown">{tx(J.title)}</div>
            <div className="font-black text-lg leading-tight">{tx(level.name)}</div>
          </div>
        </div>
        <div className="mt-3 flex gap-1">
          {level.steps.map((s, i) => (
            <div key={s.id} className={`h-2 flex-1 rounded-full ${i < j.stepIndex || j.showResults ? 'bg-forest' : i === j.stepIndex ? 'bg-pumpkin' : 'bg-brown/15'}`} />
          ))}
        </div>

        <div className="mt-4 rounded-2xl bg-cream/70 border-2 border-brown/15 p-3">
          <JourneyScores game={game} dispatch={dispatch} selectable={scored} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={`${step.id}-${active.id}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
            {scored ? (
              <div className="rounded-2xl px-4 py-3 text-cream flex items-center gap-3" style={{ background: active.color }}>
                <span className="text-4xl">{active.emoji}</span>
                <div>
                  <div className="text-xs font-bold opacity-85">{tx(J.turn)}</div>
                  <div className="text-2xl font-black leading-tight">{active.name}</div>
                </div>
              </div>
            ) : (
              <div className="text-sm font-bold text-brown">{tx(J.storyNote)}</div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-4">
          <RunOverrideContext.Provider value={override}>
            <AnimatePresence mode="wait">
              {!j.showResults && (
                <motion.div key={`${j.levelId}-${step.id}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
                  <StepView level={level} step={step} onDone={() => advance(step.id)} />
                </motion.div>
              )}
            </AnimatePresence>
          </RunOverrideContext.Provider>
        </div>
      </div>

      <JourneyResults game={game} dispatch={dispatch} teams={teams} />
    </div>
  )
}

function JourneyResults({ game, dispatch, teams }: P & { teams: Team[] }) {
  const { tx } = useT()
  const j = game.journey!
  const open = j.showResults
  const level = getLevel(j.levelId ?? 1)
  const meme = useMemo(() => (open ? pickMeme(level.id === 7 ? 'final' : 'level') : null), [open, level.id])
  useEffect(() => {
    if (!open) return
    sfx.fanfare()
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 }, colors: teams.map((t) => t.color).concat('#e8b85b'), disableForReducedMotion: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  const sorted = [...teams].sort((a, b) => (j.levelGain[b.id] ?? 0) - (j.levelGain[a.id] ?? 0))
  const last = j.completed.length >= 7

  return (
    <Modal open={open} onClose={() => dispatch({ type: 'jCloseResults' })} dismissable={false} wide>
      <div className="grid gap-5 md:grid-cols-[1fr_280px] pt-5">
        <div>
          <div className="hand text-2xl text-burgundy">{tx(level.name)}</div>
          <h2 className="text-3xl sm:text-4xl font-black">{tx(J.results)}</h2>
          <div className="mt-4 rounded-2xl bg-cream border-2 border-brown/15 p-4">
            <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 gap-y-2 items-center">
              <span className="text-xs font-bold text-brown" />
              <span className="text-xs font-bold text-brown text-right">{tx(J.earned)}</span>
              <span className="text-xs font-bold text-brown text-right">{tx(J.total)}</span>
              {sorted.map((t) => (
                <div key={t.id} className="contents">
                  <span className="font-black truncate">
                    {t.emoji} {t.name}
                  </span>
                  <span className="font-black text-forest text-right tabular-nums">+{j.levelGain[t.id] ?? 0}</span>
                  <span className="font-black text-right tabular-nums">{t.score}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        {meme && <MemeCard meme={meme} className="-rotate-1 self-start" />}
      </div>
      <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
        <button className="btn btn-primary text-lg" onClick={() => dispatch({ type: 'jCloseResults' })} autoFocus>
          {last ? <Trophy size={20} /> : <MapIcon size={20} />} {last ? tx(J.toPodium) : tx(J.nextLoc)} {!last && <ChevronRight size={20} />}
        </button>
      </div>
    </Modal>
  )
}

/* ───────────────────────────── Podium ───────────────────────────── */

export function JourneyPodium({ game, dispatch }: P) {
  const { tx } = useT()
  const ui = useUI()
  const { teams } = useJourneyTeams(game)
  return (
    <PodiumView
      teams={teams}
      rematchLabel={tx(J.rematch)}
      onRematch={() => dispatch({ type: 'jStart', fresh: true })}
      onNewTeams={() => dispatch({ type: 'toHub' })}
      onMenu={() => ui.go('start')}
    />
  )
}
