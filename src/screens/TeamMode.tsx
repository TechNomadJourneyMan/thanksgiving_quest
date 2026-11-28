import { useEffect, useMemo, useRef, useState, type Dispatch } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowLeft, Check, Crown, Eye, Gavel, Map as MapIcon, Minus, Pause, Play, Plus, RotateCcw, Trophy, Undo2, UserPlus, Users, X } from 'lucide-react'
import { useT } from '../i18n/useT'
import { useUI } from '../app/uiContext'
import { LangToggle, SoundToggle } from '../components/HUD'
import { QRButton } from '../components/ShareQR'
import { BOARD, FINAL_ROUND, TOTAL_CELLS, cellId, type BoardCategory, type BoardQuestion } from '../content/jeopardy'
import { MAX_TEAMS, useTeamGame, type Team, type TeamAction, type TeamGame } from '../team/teamStore'
import { AnimatedNumber } from '../components/ui/bits'
import { Modal } from '../components/ui/Modal'
import { sfx } from '../game/sound'
import { Turkey } from '../components/art/Turkey'
import type { Text } from '../i18n/types'
import { memeBus } from '../game/bus'
import { JourneyLevel, JourneyMap, JourneyPodium } from './TeamJourney'

const DEFAULT_NAMES: Record<'en' | 'ru', string[]> = {
  en: ['Turkeys', 'Pumpkins', 'Pies', 'Corn Cobs', 'Maple Leaves', 'Apples', 'Potatoes', 'Drumsticks', 'Acorns', 'Falling Leaves'],
  ru: ['Индейки', 'Тыквы', 'Пироги', 'Кукуруза', 'Кленовые листья', 'Яблоки', 'Картошки', 'Ножки', 'Жёлуди', 'Листопад'],
}

const L = {
  title: { en: 'Svoya Igra: Thanksgiving', ru: 'Своя игра: День благодарения' },
  modeName: { en: 'Team mode', ru: 'Командный режим' },
  intro: {
    en: 'One host, several teams, one board. The host opens a cell, reads the question aloud, judges the answers and reveals the right one. Perfect for a TV or a projector.',
    ru: 'Один ведущий, несколько команд, одно табло. Ведущий открывает клетку, читает вопрос вслух, засчитывает ответы и показывает правильный. Идеально для телевизора или проектора.',
  },
  teams: { en: 'Teams', ru: 'Команды' },
  addTeam: { en: 'Add a team', ru: 'Добавить команду' },
  teamName: { en: 'Team name', ru: 'Название команды' },
  timer: { en: 'Answer timer', ru: 'Таймер на ответ' },
  off: { en: 'Off', ru: 'Выкл.' },
  penalty: { en: 'Wrong answer subtracts points (classic rules)', ru: 'Неверный ответ отнимает очки (классические правила)' },
  rules: { en: 'Rules', ru: 'Правила' },
  ruleBasic: {
    en: 'Correct answer: + the cell value. Wrong answer: − the cell value (if enabled), and another team may try.',
    ru: 'Верный ответ: + стоимость клетки. Неверный: − стоимость (если включено), и ответить может другая команда.',
  },
  ruleCat: {
    en: '🐈 Cat in the bag: the team that opened the cell must hand the question to another team.',
    ru: '🐈 Кот в мешке: команда, открывшая клетку, обязана передать вопрос другой команде.',
  },
  ruleAuction: {
    en: '🔨 Auction: teams bid; the highest bidder answers and wins or loses its bid.',
    ru: '🔨 Аукцион: команды торгуются, отвечает предложившая больше — и выигрывает или теряет свою ставку.',
  },
  ruleFinal: {
    en: '🥧 Final: every team bets up to its score, then everyone answers one question.',
    ru: '🥧 Финал: каждая команда ставит до всего своего счёта, затем все отвечают на один вопрос.',
  },
  startGame: { en: 'Start the game', ru: 'Начать игру' },
  continueGame: { en: 'Continue the game', ru: 'Продолжить игру' },
  played: { en: 'Played {n} of {total}', ru: 'Сыграно {n} из {total}' },
  toFinal: { en: 'Go to the final', ru: 'Перейти к финалу' },
  undo: { en: 'Undo', ru: 'Отменить' },
  setup: { en: 'Teams & settings', ru: 'Команды и настройки' },
  catTitle: { en: 'Cat in the bag!', ru: 'Кот в мешке!' },
  catBody: { en: 'Hand this question to another team. Who gets it?', ru: 'Передайте этот вопрос другой команде. Кому достаётся?' },
  aucTitle: { en: 'Auction!', ru: 'Аукцион!' },
  aucBody: {
    en: 'Teams bid out loud, starting at {v}. Pick the winning team and its bid.',
    ru: 'Команды торгуются вслух, начиная с {v}. Выберите победившую команду и её ставку.',
  },
  bid: { en: 'Bid', ru: 'Ставка' },
  allIn: { en: 'All in', ru: 'Ва-банк' },
  answersFor: { en: 'answers for {v}', ru: 'отвечает за {v}' },
  showQuestion: { en: 'Show the question', ru: 'Показать вопрос' },
  showAnswer: { en: 'Show the answer', ru: 'Показать ответ' },
  answer: { en: 'Answer', ru: 'Ответ' },
  whoAnswered: { en: 'Who answered?', ru: 'Кто ответил?' },
  nobody: { en: 'Nobody — close the cell', ru: 'Никто — закрыть клетку' },
  backToBoard: { en: 'Back to the board', ru: 'Вернуться к табло' },
  timeUp: { en: 'Time’s up!', ru: 'Время вышло!' },
  correctBy: { en: '{team} takes {v}!', ru: '{team} забирает {v}!' },
  finalTitle: { en: 'The final', ru: 'Финал' },
  finalBets: {
    en: 'Each team bets from 0 up to its current score. Teams at zero or below bet 0. Write bets secretly, then enter them here.',
    ru: 'Каждая команда ставит от 0 до своего текущего счёта. Команды с нулём или минусом ставят 0. Запишите ставки тайно, затем введите их здесь.',
  },
  betsDone: { en: 'Bets are in — show the question', ru: 'Ставки сделаны — показать вопрос' },
  judge: { en: 'Mark each team’s answer', ru: 'Отметьте ответ каждой команды' },
  results: { en: 'Show the results', ru: 'Подвести итоги' },
  podium: { en: 'And the winner is…', ru: 'Победитель праздничного стола…' },
  rematch: { en: 'Play again (same teams)', ru: 'Сыграть ещё раз (те же команды)' },
  newTeams: { en: 'New teams', ru: 'Новые команды' },
  mainMenu: { en: 'Main menu', ru: 'Главное меню' },
  boardNotDone: { en: 'Some cells are still closed — you can go to the final anyway.', ru: 'Ещё не все клетки открыты — но в финал можно перейти в любой момент.' },
  adjust: { en: 'Adjust score', ru: 'Поправить счёт' },
  pts: { en: 'pts', ru: 'очк.' },
  chooseMode: { en: 'Choose a team mode', ru: 'Выберите командный режим' },
  modeBoard: { en: 'Svoya Igra (Jeopardy board)', ru: '«Своя игра»' },
  modeBoardDesc: {
    en: 'Board of 6 categories × 5 questions, cat in the bag, auction and a final with bets. The host reads the questions.',
    ru: 'Табло 6 категорий × 5 вопросов, кот в мешке, аукцион и финал со ставками. Вопросы читает ведущий.',
  },
  modeJourney: { en: 'Team journey', ru: 'Командное путешествие' },
  modeJourneyDesc: {
    en: 'The same map and 7 locations as the solo adventure. Teams take turns: each question or mini-game scores for the team whose turn it is.',
    ru: 'Та же карта и 7 локаций, что в одиночной игре. Команды ходят по очереди: очки за вопрос или мини-игру получает команда, чей ход.',
  },
  startJourney: { en: 'Start the journey', ru: 'Начать путешествие' },
  continueJourney: { en: 'Continue the journey', ru: 'Продолжить путешествие' },
  restartJourney: { en: 'Restart the journey', ru: 'Начать путешествие заново' },
  resetBoard: { en: 'Reset the board', ru: 'Сбросить табло' },
} satisfies Record<string, Text>

export function TeamMode() {
  const { tx, lang } = useT()
  const ui = useUI()
  const [game, dispatch] = useTeamGame(DEFAULT_NAMES[lang])

  return (
    <div className="min-h-dvh bg-gradient-to-b from-[#3b2414] via-[#4f3217] to-[#3b2414] text-cream">
      <header className="sticky top-0 z-30 bg-[#3b2414]/90 backdrop-blur border-b border-cream/10">
        <div className="mx-auto max-w-7xl px-3 sm:px-5 py-2.5 flex items-center gap-2 sm:gap-3">
          <button className="btn btn-secondary !px-3 !py-2" onClick={() => ui.go('start')}>
            <ArrowLeft size={18} /> <span className="hidden sm:inline">{tx(L.mainMenu)}</span>
          </button>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="text-xs font-bold text-gold">{tx(L.modeName)}</div>
            <div className="font-black text-base sm:text-xl truncate">{game.phase.startsWith('journey') ? tx(L.modeJourney) : tx(L.title)}</div>
          </div>
          <QRButton />
          <SoundToggle />
          <LangToggle />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-3 sm:px-5 py-5 sm:py-7">
        {game.phase === 'setup' && <Setup game={game} dispatch={dispatch} />}
        {game.phase === 'board' && <Board game={game} dispatch={dispatch} />}
        {game.phase === 'final' && <FinalRound game={game} dispatch={dispatch} />}
        {game.phase === 'podium' && <Podium game={game} dispatch={dispatch} />}
        {game.phase === 'journeyMap' && <JourneyMap game={game} dispatch={dispatch} />}
        {game.phase === 'journeyLevel' && <JourneyLevel game={game} dispatch={dispatch} />}
        {game.phase === 'journeyPodium' && <JourneyPodium game={game} dispatch={dispatch} />}
      </main>
    </div>
  )
}

export type P = { game: TeamGame; dispatch: Dispatch<TeamAction> }

/* ───────────────────────────── Setup ───────────────────────────── */

function Setup({ game, dispatch }: P) {
  const { tx, lang } = useT()
  const started = Object.keys(game.played).length > 0 || game.teams.some((t) => t.score !== 0)
  const journeyOn = !!game.journey && game.journey.completed.length < 7 && (game.journey.completed.length > 0 || game.journey.levelId !== null)
  const namesOk = !game.teams.some((t) => !t.name.trim())
  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <section className="card !bg-cream text-ink p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <Users className="text-pumpkin" />
          <h1 className="text-2xl sm:text-3xl font-black">{tx(L.teams)}</h1>
        </div>
        <p className="mt-2 text-ink/80 leading-relaxed">{tx(L.intro)}</p>
        <ul className="mt-4 space-y-2.5">
          {game.teams.map((t) => (
            <li key={t.id} className="flex items-center gap-2 rounded-2xl border-2 p-2" style={{ borderColor: t.color + '66', background: t.color + '14' }}>
              <button
                className="w-12 h-12 shrink-0 rounded-xl grid place-items-center text-2xl border-2 cursor-pointer"
                style={{ borderColor: t.color, background: '#fff4df' }}
                onClick={() => dispatch({ type: 'cycleEmoji', id: t.id })}
                aria-label="emoji"
              >
                {t.emoji}
              </button>
              <input
                value={t.name}
                onChange={(e) => dispatch({ type: 'renameTeam', id: t.id, name: e.target.value })}
                className="flex-1 min-w-0 rounded-xl border-2 border-brown/20 bg-white/80 px-3 py-2.5 font-extrabold text-lg outline-none focus:border-pumpkin"
                aria-label={tx(L.teamName)}
                maxLength={22}
              />
              <button
                className="icon-btn shrink-0"
                disabled={game.teams.length <= 2}
                onClick={() => dispatch({ type: 'removeTeam', id: t.id })}
                aria-label="Remove"
              >
                <X size={18} />
              </button>
            </li>
          ))}
        </ul>
        {game.teams.length < MAX_TEAMS && (
          <button className="mt-3 btn btn-secondary" onClick={() => dispatch({ type: 'addTeam', name: DEFAULT_NAMES[lang][game.teams.length] ?? `Team ${game.teams.length + 1}` })}>
            <UserPlus size={18} /> {tx(L.addTeam)}
          </button>
        )}

        <div className="mt-6">
          <div className="font-extrabold">{tx(L.timer)}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {[0, 20, 30, 45, 60].map((s) => (
              <button
                key={s}
                className={`chip border-2 cursor-pointer ${game.timer === s ? 'bg-pumpkin text-cream border-pumpkin-dark' : 'bg-cream border-brown/25 hover:bg-gold/30'}`}
                onClick={() => dispatch({ type: 'setTimer', seconds: s })}
                aria-pressed={game.timer === s}
              >
                {s === 0 ? tx(L.off) : `${s} s`}
              </button>
            ))}
          </div>
          <label className="mt-4 flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="w-5 h-5 accent-[#d97732]" checked={game.penalty} onChange={(e) => dispatch({ type: 'setPenalty', on: e.target.checked })} />
            <span className="font-bold">{tx(L.penalty)}</span>
          </label>
        </div>

        <div className="mt-6 font-extrabold">{tx(L.chooseMode)}</div>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border-[3px] border-pumpkin bg-pumpkin/10 p-4 flex flex-col">
            <div className="text-lg font-black">🎯 {tx(L.modeBoard)}</div>
            <p className="mt-1 text-sm text-ink/75 leading-snug flex-1">{tx(L.modeBoardDesc)}</p>
            <button className="mt-3 btn btn-primary" onClick={() => dispatch({ type: 'start' })} disabled={!namesOk}>
              <Play size={18} fill="currentColor" /> {started ? tx(L.continueGame) : tx(L.startGame)}
            </button>
            {started && (
              <button className="mt-2 btn btn-ghost !py-1.5 text-sm" onClick={() => dispatch({ type: 'newTeams' })}>
                <RotateCcw size={16} /> {tx(L.resetBoard)}
              </button>
            )}
          </div>
          <div className="rounded-2xl border-[3px] border-forest bg-forest/10 p-4 flex flex-col">
            <div className="text-lg font-black">🗺️ {tx(L.modeJourney)}</div>
            <p className="mt-1 text-sm text-ink/75 leading-snug flex-1">{tx(L.modeJourneyDesc)}</p>
            <button className="mt-3 btn btn-green" onClick={() => dispatch({ type: 'jStart' })} disabled={!namesOk}>
              <MapIcon size={18} /> {journeyOn ? tx(L.continueJourney) : tx(L.startJourney)}
            </button>
            {journeyOn && (
              <button className="mt-2 btn btn-ghost !py-1.5 text-sm" onClick={() => dispatch({ type: 'jStart', fresh: true })}>
                <RotateCcw size={16} /> {tx(L.restartJourney)}
              </button>
            )}
          </div>
        </div>
      </section>

      <aside className="rounded-[28px] border-2 border-cream/15 bg-cream/5 p-5 sm:p-7">
        <h2 className="text-xl font-black text-gold">{tx(L.rules)}</h2>
        <ul className="mt-3 space-y-3 text-cream/90 leading-relaxed">
          {[L.ruleBasic, L.ruleCat, L.ruleAuction, L.ruleFinal].map((r) => (
            <li key={r.en}>{tx(r)}</li>
          ))}
        </ul>
        <div className="mt-6 grid grid-cols-3 gap-2 text-center text-sm">
          {BOARD.map((c) => (
            <div key={c.id} className="rounded-xl bg-cream/10 px-2 py-3">
              <div className="text-2xl">{c.emoji}</div>
              <div className="font-bold leading-tight mt-1">{tx(c.name)}</div>
            </div>
          ))}
        </div>
        <Turkey mood="cool" className="w-28 mt-6 mx-auto" />
      </aside>
    </div>
  )
}

/* ───────────────────────────── Scoreboard ───────────────────────────── */

const SCORE_COLS: Record<number, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
  7: 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-7',
  8: 'grid-cols-2 sm:grid-cols-4',
  9: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
  10: 'grid-cols-2 sm:grid-cols-5',
}

function Scoreboard({ game, dispatch, compact = false }: P & { compact?: boolean }) {
  const { tx } = useT()
  const top = Math.max(...game.teams.map((t) => t.score))
  const [adjusting, setAdjusting] = useState(false)
  return (
    <div>
      <div className={`grid gap-2 sm:gap-3 ${SCORE_COLS[game.teams.length] ?? 'grid-cols-2'}`}>
        {game.teams.map((t) => (
          <motion.div
            key={t.id}
            layout
            className={`relative rounded-2xl px-3 border-[3px] bg-cream text-ink ${game.teams.length > 6 ? 'py-1.5' : 'py-2.5 sm:py-3'}`}
            style={{ borderColor: t.color, boxShadow: `0 5px 0 ${t.color}` }}
          >
            {top > 0 && t.score === top && <Crown size={22} className="absolute -top-3 -right-2 text-gold fill-gold drop-shadow" />}
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-2xl">{t.emoji}</span>
              <span className="font-black truncate text-[15px] sm:text-base">{t.name}</span>
            </div>
            <AnimatedNumber value={t.score} className={`block font-black tabular-nums ${compact || game.teams.length > 6 ? 'text-2xl' : 'text-3xl sm:text-4xl'} ${t.score < 0 ? 'text-burgundy' : ''}`} />
            {adjusting && (
              <div className="mt-1 flex gap-1.5">
                <button className="icon-btn !w-9 !h-9" onClick={() => dispatch({ type: 'score', changes: { [t.id]: -100 } })} aria-label="−100">
                  <Minus size={16} />
                </button>
                <button className="icon-btn !w-9 !h-9" onClick={() => dispatch({ type: 'score', changes: { [t.id]: 100 } })} aria-label="+100">
                  <Plus size={16} />
                </button>
              </div>
            )}
          </motion.div>
        ))}
      </div>
      {!compact && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button className={`chip border-2 cursor-pointer ${adjusting ? 'bg-gold text-ink border-gold' : 'bg-transparent text-cream/80 border-cream/20 hover:bg-cream/10'}`} onClick={() => setAdjusting((a) => !a)}>
            ± {tx(L.adjust)}
          </button>
          <button className="chip border-2 border-cream/20 text-cream/80 hover:bg-cream/10 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" disabled={game.history.length === 0} onClick={() => dispatch({ type: 'undo' })}>
            <Undo2 size={14} /> {tx(L.undo)}
          </button>
        </div>
      )}
    </div>
  )
}

/* ───────────────────────────── Board ───────────────────────────── */

interface Open {
  cat: BoardCategory
  q: BoardQuestion
}

function Board({ game, dispatch }: P) {
  const { tx } = useT()
  const [open, setOpen] = useState<Open | null>(null)
  const playedCount = Object.keys(game.played).length
  const allDone = playedCount >= TOTAL_CELLS
  const teamById = (id: string | null) => game.teams.find((t) => t.id === id)

  const Cell = ({ cat, q }: Open) => {
    const id = cellId(cat.id, q.value)
    const res = game.played[id]
    const winner = res ? teamById(res.winner) : undefined
    return (
      <motion.button
        whileHover={!res ? { scale: 1.04 } : undefined}
        whileTap={!res ? { scale: 0.96 } : undefined}
        disabled={!!res}
        onClick={() => {
          sfx.pop()
          setOpen({ cat, q })
        }}
        className={`relative rounded-2xl font-black tabular-nums grid place-items-center min-h-[64px] sm:min-h-[84px] border-[3px] transition-colors ${
          res ? 'bg-cream/5 border-cream/10 text-cream/30 cursor-default' : 'bg-pumpkin text-cream border-pumpkin-dark hover:bg-[#e3823d] cursor-pointer text-2xl sm:text-4xl'
        }`}
        style={!res ? { boxShadow: '0 5px 0 #8a4818', textShadow: '0 2px 0 rgb(0 0 0 / .2)' } : undefined}
        aria-label={`${tx(cat.name)} ${q.value}${res ? ' ✓' : ''}`}
      >
        {res ? <span className="text-2xl sm:text-3xl" title={winner?.name}>{winner ? winner.emoji : '—'}</span> : q.value}
      </motion.button>
    )
  }

  return (
    <div className="space-y-5">
      <Scoreboard game={game} dispatch={dispatch} />

      <div className="flex flex-wrap items-center gap-3">
        <div className="font-bold text-cream/80">{tx(L.played, { n: playedCount, total: TOTAL_CELLS })}</div>
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="btn btn-ghost !text-cream/80 hover:!bg-cream/10 !py-2" onClick={() => dispatch({ type: 'newTeams' })}>
            <Users size={18} /> {tx(L.setup)}
          </button>
          <button className={`btn ${allDone ? 'btn-primary' : 'btn-secondary'} !py-2`} onClick={() => dispatch({ type: 'toFinal' })} title={allDone ? undefined : tx(L.boardNotDone)}>
            <Trophy size={18} /> {tx(L.toFinal)}
          </button>
        </div>
      </div>

      {/* Desktop: classic board, categories as columns */}
      <div className="hidden md:grid grid-cols-6 gap-2.5">
        {BOARD.map((cat) => (
          <div key={cat.id} className="rounded-2xl bg-burgundy border-[3px] border-burgundy-dark px-2 py-3 text-center grid place-items-center min-h-[92px]">
            <div>
              <div className="text-2xl">{cat.emoji}</div>
              <div className="font-black leading-tight text-[15px] lg:text-base">{tx(cat.name)}</div>
            </div>
          </div>
        ))}
        {[0, 1, 2, 3, 4].map((row) => BOARD.map((cat) => <Cell key={cat.id + row} cat={cat} q={cat.questions[row]} />))}
      </div>

      {/* Mobile: one row per category */}
      <div className="md:hidden space-y-3">
        {BOARD.map((cat) => (
          <div key={cat.id}>
            <div className="font-black mb-1.5">
              {cat.emoji} {tx(cat.name)}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {cat.questions.map((q) => (
                <Cell key={q.value} cat={cat} q={q} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <QuestionModal open={open} game={game} dispatch={dispatch} onClose={() => setOpen(null)} />
    </div>
  )
}

/* ───────────────────────────── Timer ───────────────────────────── */

function useCountdown(seconds: number, running: boolean) {
  const [left, setLeft] = useState(seconds)
  const [paused, setPaused] = useState(false)
  const leftRef = useRef(seconds)
  useEffect(() => {
    setLeft(seconds)
    leftRef.current = seconds
  }, [seconds])
  useEffect(() => {
    if (!running || paused || seconds <= 0) return
    const id = window.setInterval(() => {
      leftRef.current = Math.max(0, leftRef.current - 0.1)
      setLeft(leftRef.current)
      if (leftRef.current <= 0) {
        window.clearInterval(id)
        sfx.wrong()
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [running, paused, seconds])
  return { left, paused, setPaused }
}

function TimerBar({ seconds, running }: { seconds: number; running: boolean }) {
  const { tx } = useT()
  const { left, paused, setPaused } = useCountdown(seconds, running)
  if (seconds <= 0) return null
  const pct = (left / seconds) * 100
  return (
    <div className="flex items-center gap-3">
      <button className="icon-btn !w-10 !h-10 shrink-0" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play' : 'Pause'}>
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
      <div className="flex-1 h-3 rounded-full bg-cream/15 overflow-hidden">
        <div className={`h-full rounded-full transition-[width] duration-100 ease-linear ${pct > 30 ? 'bg-gold' : 'bg-cranberry'}`} style={{ width: `${pct}%` }} />
      </div>
      <div className={`w-20 text-right font-black tabular-nums ${left <= 0 ? 'text-cranberry' : ''}`}>{left <= 0 ? tx(L.timeUp) : `${Math.ceil(left)} s`}</div>
    </div>
  )
}

/* ───────────────────────────── Question ───────────────────────────── */

function QuestionModal({ open, game, dispatch, onClose }: P & { open: Open | null; onClose: () => void }) {
  const { tx } = useT()
  const [stage, setStage] = useState<'intro' | 'question'>('question')
  const [assigned, setAssigned] = useState<string | null>(null)
  const [stake, setStake] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [wrong, setWrong] = useState<string[]>([])
  const [winner, setWinner] = useState<string | null | undefined>(undefined)

  useEffect(() => {
    if (!open) return
    setStage(open.q.special ? 'intro' : 'question')
    setAssigned(null)
    setStake(open.q.value)
    setShowAnswer(false)
    setWrong([])
    setWinner(undefined)
  }, [open])

  if (!open) return <Modal open={false} onClose={onClose}>{null}</Modal>
  const { cat, q } = open
  const id = cellId(cat.id, q.value)
  const special = q.special
  const value = special === 'auction' ? stake : q.value
  const resolved = winner !== undefined
  const team = (tid: string) => game.teams.find((t) => t.id === tid)!
  const answering = assigned ? [team(assigned)] : game.teams.filter((t) => !wrong.includes(t.id))

  const markCorrect = (t: Team) => {
    sfx.correct()
    memeBus.emit({ trigger: 'correct' })
    dispatch({ type: 'score', changes: { [t.id]: value }, cell: id })
    dispatch({ type: 'closeCell', cell: id, winner: t.id })
    setWinner(t.id)
    setShowAnswer(true)
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.7 }, colors: [t.color, '#e8b85b', '#fff4df'], disableForReducedMotion: true })
  }
  const markWrong = (t: Team) => {
    sfx.wrong()
    memeBus.emit({ trigger: 'wrong' })
    if (game.penalty) dispatch({ type: 'score', changes: { [t.id]: -value }, cell: id })
    const nextWrong = [...wrong, t.id]
    setWrong(nextWrong)
    if (assigned || nextWrong.length >= game.teams.length) {
      dispatch({ type: 'closeCell', cell: id, winner: null })
      if (!game.penalty) dispatch({ type: 'score', changes: {}, cell: id })
      setWinner(null)
      setShowAnswer(true)
    }
  }
  const nobody = () => {
    dispatch({ type: 'score', changes: {}, cell: id })
    dispatch({ type: 'closeCell', cell: id, winner: null })
    setWinner(null)
    setShowAnswer(true)
  }

  const maxStake = assigned ? Math.max(team(assigned).score, q.value) : q.value

  return (
    <Modal open onClose={onClose} wide dismissable={resolved || stage === 'intro'}>
      <div className="pt-4 text-ink">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip bg-burgundy text-cream text-base">
            {cat.emoji} {tx(cat.name)}
          </span>
          <span className="chip bg-pumpkin text-cream text-base tabular-nums">{value}</span>
          {special === 'cat' && <span className="chip bg-ink text-cream">🐈 {tx(L.catTitle)}</span>}
          {special === 'auction' && <span className="chip bg-ink text-cream">🔨 {tx(L.aucTitle)}</span>}
          {assigned && (
            <span className="chip text-cream" style={{ background: team(assigned).color }}>
              {team(assigned).emoji} {team(assigned).name} — {tx(L.answersFor, { v: value })}
            </span>
          )}
        </div>

        {stage === 'intro' && special && (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-5 text-center">
            <div className="text-7xl">{special === 'cat' ? '🐈' : '🔨'}</div>
            <h2 className="mt-2 text-3xl sm:text-4xl font-black">{special === 'cat' ? tx(L.catTitle) : tx(L.aucTitle)}</h2>
            <p className="mt-2 text-lg text-ink/80">{special === 'cat' ? tx(L.catBody) : tx(L.aucBody, { v: q.value })}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {game.teams.map((t) => (
                <button
                  key={t.id}
                  className={`rounded-2xl border-[3px] px-4 py-3 font-black text-lg cursor-pointer ${assigned === t.id ? 'text-cream' : 'bg-cream'}`}
                  style={{ borderColor: t.color, background: assigned === t.id ? t.color : undefined }}
                  onClick={() => {
                    sfx.click()
                    setAssigned(t.id)
                    if (special === 'auction') setStake(Math.max(q.value, Math.min(stake, Math.max(t.score, q.value))))
                  }}
                >
                  {t.emoji} {t.name}
                </button>
              ))}
            </div>
            {special === 'auction' && assigned && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <label className="font-bold">
                  {tx(L.bid)}:{' '}
                  <input
                    type="number"
                    min={q.value}
                    max={maxStake}
                    step={50}
                    value={stake}
                    onChange={(e) => setStake(Math.max(q.value, Math.min(maxStake, Number(e.target.value) || q.value)))}
                    className="w-32 rounded-xl border-2 border-brown/30 bg-white px-3 py-2 font-black text-xl text-center outline-none focus:border-pumpkin"
                  />
                </label>
                <button className="chip bg-burgundy text-cream cursor-pointer" onClick={() => setStake(maxStake)}>
                  <Gavel size={14} /> {tx(L.allIn)} ({maxStake})
                </button>
              </div>
            )}
            <button className="mt-6 btn btn-primary text-lg" disabled={!assigned} onClick={() => setStage('question')}>
              <Eye size={20} /> {tx(L.showQuestion)}
            </button>
          </motion.div>
        )}

        {stage === 'question' && (
          <>
            <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5 text-2xl sm:text-4xl font-black leading-snug">
              {tx(q.q)}
            </motion.h2>
            {!resolved && (
              <div className="mt-5 rounded-2xl bg-ink text-cream px-4 py-3">
                <TimerBar seconds={game.timer} running={!resolved} />
              </div>
            )}

            <AnimatePresence>
              {showAnswer && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-5 rounded-2xl bg-forest text-cream p-5">
                  <div className="text-sm font-bold opacity-80">{tx(L.answer)}</div>
                  <div className="text-2xl sm:text-3xl font-black leading-snug">{tx(q.a)}</div>
                  {q.note && <p className="mt-2 opacity-90">{tx(q.note)}</p>}
                </motion.div>
              )}
            </AnimatePresence>

            {resolved ? (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {winner && (
                  <div className="text-xl font-black" style={{ color: team(winner).color }}>
                    {team(winner).emoji} {tx(L.correctBy, { team: team(winner).name, v: value })}
                  </div>
                )}
                <button className="btn btn-primary text-lg ml-auto" onClick={onClose} autoFocus>
                  {tx(L.backToBoard)}
                </button>
              </div>
            ) : (
              <div className="mt-5">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="font-extrabold">{tx(L.whoAnswered)}</div>
                  {!showAnswer && (
                    <button className="btn btn-secondary !py-2" onClick={() => setShowAnswer(true)}>
                      <Eye size={18} /> {tx(L.showAnswer)}
                    </button>
                  )}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {answering.map((t) => (
                    <div key={t.id} className="flex items-center gap-2 rounded-2xl border-[3px] bg-cream px-3 py-2" style={{ borderColor: t.color }}>
                      <span className="text-2xl">{t.emoji}</span>
                      <span className="flex-1 min-w-0 font-black truncate">{t.name}</span>
                      <button className="btn btn-green !px-3 !py-2" onClick={() => markCorrect(t)} aria-label={`${t.name} +${value}`}>
                        <Check size={18} strokeWidth={3} /> +{value}
                      </button>
                      <button
                        className="btn !px-3 !py-2 bg-burgundy text-cream"
                        style={{ boxShadow: '0 5px 0 #6a2f2f' }}
                        onClick={() => markWrong(t)}
                        aria-label={`${t.name} ${game.penalty ? -value : 0}`}
                      >
                        <X size={18} strokeWidth={3} /> {game.penalty ? `−${value}` : '0'}
                      </button>
                    </div>
                  ))}
                </div>
                {!assigned && (
                  <button className="mt-3 btn btn-ghost" onClick={nobody}>
                    {tx(L.nobody)}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  )
}

/* ───────────────────────────── Final ───────────────────────────── */

function FinalRound({ game, dispatch }: P) {
  const { tx } = useT()
  const { stage, bets, results } = game.final
  const allJudged = game.teams.every((t) => results[t.id] !== undefined && results[t.id] !== null)
  const maxBet = (t: Team) => Math.max(0, t.score)

  return (
    <div className="space-y-5">
      <Scoreboard game={game} dispatch={dispatch} compact />
      <section className="card !bg-cream text-ink p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip bg-burgundy text-cream text-base">
            {FINAL_ROUND.emoji} {tx(L.finalTitle)}
          </span>
          <span className="chip bg-gold/50 text-ink text-base">{tx(FINAL_ROUND.theme)}</span>
        </div>

        {stage === 'bets' && (
          <>
            <p className="mt-4 text-lg text-ink/80 leading-relaxed">{tx(L.finalBets)}</p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {game.teams.map((t) => (
                <div key={t.id} className="flex items-center gap-2 rounded-2xl border-[3px] bg-white/60 px-3 py-2" style={{ borderColor: t.color }}>
                  <span className="text-2xl">{t.emoji}</span>
                  <span className="flex-1 min-w-0 font-black truncate">{t.name}</span>
                  <input
                    type="number"
                    min={0}
                    max={maxBet(t)}
                    step={50}
                    value={bets[t.id] ?? 0}
                    disabled={maxBet(t) === 0}
                    onChange={(e) => dispatch({ type: 'setBet', id: t.id, bet: Math.max(0, Math.min(maxBet(t), Number(e.target.value) || 0)) })}
                    className="w-28 rounded-xl border-2 border-brown/30 bg-white px-2 py-2 font-black text-lg text-center outline-none focus:border-pumpkin disabled:opacity-50"
                    aria-label={`${t.name} ${tx(L.bid)}`}
                  />
                  <button className="chip bg-burgundy text-cream cursor-pointer disabled:opacity-40" disabled={maxBet(t) === 0} onClick={() => dispatch({ type: 'setBet', id: t.id, bet: maxBet(t) })}>
                    {tx(L.allIn)}
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button className="btn btn-ghost" onClick={() => dispatch({ type: 'backToBoard' })}>
                <ArrowLeft size={18} /> {tx(L.backToBoard)}
              </button>
              <button className="btn btn-primary text-lg ml-auto" onClick={() => dispatch({ type: 'finalStage', stage: 'question' })}>
                <Eye size={20} /> {tx(L.betsDone)}
              </button>
            </div>
          </>
        )}

        {stage !== 'bets' && (
          <>
            <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5 text-2xl sm:text-4xl font-black leading-snug">
              {tx(FINAL_ROUND.q)}
            </motion.h2>
            {stage === 'question' && (
              <>
                <div className="mt-5 rounded-2xl bg-ink text-cream px-4 py-3">
                  <TimerBar seconds={game.timer || 30} running />
                </div>
                <button className="mt-5 btn btn-primary text-lg" onClick={() => dispatch({ type: 'finalStage', stage: 'judge' })}>
                  <Eye size={20} /> {tx(L.showAnswer)}
                </button>
              </>
            )}
            {stage === 'judge' && (
              <>
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-5 rounded-2xl bg-forest text-cream p-5">
                  <div className="text-sm font-bold opacity-80">{tx(L.answer)}</div>
                  <div className="text-2xl sm:text-3xl font-black">{tx(FINAL_ROUND.a)}</div>
                  <p className="mt-2 opacity-90 leading-relaxed">{tx(FINAL_ROUND.note)}</p>
                </motion.div>
                <div className="mt-5 font-extrabold">{tx(L.judge)}</div>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  {game.teams.map((t) => {
                    const bet = Math.min(bets[t.id] ?? 0, maxBet(t))
                    const r = results[t.id]
                    return (
                      <div key={t.id} className="flex items-center gap-2 rounded-2xl border-[3px] bg-white/60 px-3 py-2" style={{ borderColor: t.color }}>
                        <span className="text-2xl">{t.emoji}</span>
                        <span className="flex-1 min-w-0 font-black truncate">
                          {t.name} <span className="text-brown font-bold">· {bet}</span>
                        </span>
                        <button className={`btn !px-3 !py-2 ${r === true ? 'btn-green' : 'btn-secondary'}`} onClick={() => dispatch({ type: 'finalJudge', id: t.id, correct: true })} aria-pressed={r === true}>
                          <Check size={18} strokeWidth={3} /> +{bet}
                        </button>
                        <button
                          className={`btn !px-3 !py-2 ${r === false ? 'bg-burgundy text-cream' : 'btn-secondary'}`}
                          style={r === false ? { boxShadow: '0 5px 0 #6a2f2f' } : undefined}
                          onClick={() => dispatch({ type: 'finalJudge', id: t.id, correct: false })}
                          aria-pressed={r === false}
                        >
                          <X size={18} strokeWidth={3} /> −{bet}
                        </button>
                      </div>
                    )
                  })}
                </div>
                <button className="mt-5 btn btn-primary text-lg" disabled={!allJudged} onClick={() => dispatch({ type: 'finishFinal' })}>
                  <Trophy size={20} /> {tx(L.results)}
                </button>
              </>
            )}
          </>
        )}
      </section>
    </div>
  )
}

/* ───────────────────────────── Podium ───────────────────────────── */

function Podium({ game, dispatch }: P) {
  const { tx } = useT()
  const ui = useUI()
  return (
    <PodiumView
      teams={game.teams}
      rematchLabel={tx(L.rematch)}
      onRematch={() => dispatch({ type: 'rematch' })}
      onNewTeams={() => dispatch({ type: 'newTeams' })}
      onMenu={() => ui.go('start')}
    />
  )
}

export function PodiumView({
  teams,
  rematchLabel,
  onRematch,
  onNewTeams,
  onMenu,
}: {
  teams: Team[]
  rematchLabel: string
  onRematch: () => void
  onNewTeams: () => void
  onMenu: () => void
}) {
  const { tx } = useT()
  const sorted = useMemo(() => [...teams].sort((a, b) => b.score - a.score), [teams])
  const podium = [sorted[1], sorted[0], sorted[2]].filter(Boolean) as Team[]
  const heights: Record<number, string> = { 0: 'h-40 sm:h-52', 1: 'h-28 sm:h-36', 2: 'h-20 sm:h-28' }

  useEffect(() => {
    sfx.fanfare()
    const colors = ['#d97732', '#e8b85b', '#873f3f', '#526b45', '#fff4df']
    const end = Date.now() + 1800
    const frame = () => {
      confetti({ particleCount: 7, angle: 60, spread: 60, origin: { x: 0, y: 0.75 }, colors, disableForReducedMotion: true })
      confetti({ particleCount: 7, angle: 120, spread: 60, origin: { x: 1, y: 0.75 }, colors, disableForReducedMotion: true })
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
  }, [])

  return (
    <div className="text-center">
      <h1 className="text-3xl sm:text-5xl font-black text-gold">{tx(L.podium)}</h1>
      <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, type: 'spring' }} className="mt-3 text-4xl sm:text-6xl font-black">
        {sorted[0].emoji} {sorted[0].name}
      </motion.div>
      <div className="mt-8 flex items-end justify-center gap-2 sm:gap-4">
        {podium.map((t) => {
          const place = sorted.indexOf(t)
          return (
            <motion.div key={t.id} initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 + (2 - place) * 0.2, type: 'spring' }} className="w-28 sm:w-44">
              <div className="text-4xl sm:text-5xl">{place === 0 ? '👑' : t.emoji}</div>
              <div className="font-black truncate mt-1">{t.name}</div>
              <div className="font-black text-gold tabular-nums text-xl">{t.score}</div>
              <div className={`mt-2 ${heights[place]} rounded-t-2xl border-[3px] border-b-0 grid place-items-start justify-center pt-3 text-4xl font-black`} style={{ background: t.color, borderColor: '#fff4df55' }}>
                {place + 1}
              </div>
            </motion.div>
          )
        })}
      </div>
      {sorted.length > 3 && (
        <ul className="mt-5 mx-auto max-w-md space-y-1.5 text-left">
          {sorted.slice(3).map((t, i) => (
            <li key={t.id} className="flex justify-between rounded-xl bg-cream/10 px-4 py-2 font-bold">
              <span>
                {i + 4}. {t.emoji} {t.name}
              </span>
              <span className="tabular-nums">{t.score}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
        <button className="btn btn-primary text-lg" onClick={onRematch}>
          <RotateCcw size={20} /> {rematchLabel}
        </button>
        <button className="btn btn-secondary" onClick={onNewTeams}>
          <Users size={18} /> {tx(L.newTeams)}
        </button>
        <button className="btn btn-ghost !text-cream/80 hover:!bg-cream/10" onClick={onMenu}>
          {tx(L.mainMenu)}
        </button>
      </div>
    </div>
  )
}
