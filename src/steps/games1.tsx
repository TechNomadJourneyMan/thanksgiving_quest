import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Play, Timer } from 'lucide-react'
import { useT } from '../i18n/useT'
import { useRun } from '../game/useRun'
import { GameFrame, CompletePanel, type GameProps } from './GameKit'
import { WorldAtlas } from '../components/WorldAtlas'
import { toastBus, memeBus } from '../game/bus'
import { POINTS } from '../game/scoring'
import { sfx } from '../game/sound'
import { Turkey } from '../components/art/Turkey'
import { Chicken, Duck, Goose, Peacock, Pigeon } from '../components/art/Characters'
import { shuffle } from '../components/ui/bits'
import type { Text } from '../i18n/types'
import { SECRETS } from '../content/achievements'

/* ───────────────────────── Atlas (Level 1) ───────────────────────── */

const ATLAS_GOAL = 3

export function AtlasGame({ level, step, onDone }: GameProps) {
  const { t, tx } = useT()
  const { state, dispatch, award } = useRun()
  const [seen, setSeen] = useState<string[]>([])

  useEffect(() => {
    if (!state.atlasUnlocked) {
      dispatch({ type: 'unlockAtlas' })
      toastBus.emit({ icon: '🌍', title: t('atlas'), body: t('atlasUnlockedToast') })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const done = seen.length >= ATLAS_GOAL
  return (
    <GameFrame
      step={step}
      title={tx({ en: 'Who else says thank you?', ru: 'Кто ещё говорит «спасибо»?' })}
      instructions={t('atlasIntro')}
      aside={
        <span className={`chip ${done ? 'bg-forest text-cream' : 'bg-gold/50 text-brown-dark'}`}>
          {Math.min(seen.length, ATLAS_GOAL)} / {ATLAS_GOAL}
        </span>
      }
    >
      <WorldAtlas
        viewed={state.stats.countriesViewed}
        showInformal={done}
        onView={(id) => {
          dispatch({ type: 'viewCountry', id })
          setSeen((s) => (s.includes(id) ? s : [...s, id]))
        }}
      />
      {!done && <p className="mt-3 text-sm font-bold text-brown">{t('atlasGoal', { n: ATLAS_GOAL })}</p>}
      {done && (
        <CompletePanel
          level={level}
          lines={[{ label: t('pop_game'), points: POINTS.game }]}
          message={tx({
            en: 'See? Gratitude is a world language. You can reopen the atlas anytime with the globe button.',
            ru: 'Видишь? Благодарность — международный язык. Атлас можно открыть в любой момент кнопкой с глобусом.',
          })}
          mood="love"
          onContinue={() => {
            award(POINTS.game, 'game')
            onDone()
          }}
        />
      )}
    </GameFrame>
  )
}

/* ───────────────────── Find the turkey (Level 2) ───────────────────── */

type BirdId = 'turkey' | 'chicken' | 'duck' | 'goose' | 'pigeon' | 'peacock'
const BIRD_NAMES: Record<BirdId, Text> = {
  turkey: { en: 'turkey', ru: 'индейка' },
  chicken: { en: 'chicken', ru: 'курица' },
  duck: { en: 'duck', ru: 'утка' },
  goose: { en: 'goose', ru: 'гусь' },
  pigeon: { en: 'pigeon', ru: 'голубь' },
  peacock: { en: 'peacock', ru: 'павлин' },
}
const BIRD_SOUNDS: Record<BirdId, Text> = {
  turkey: { en: 'Gobble!', ru: 'Голдыр-голдыр!' },
  chicken: { en: 'Cluck?!', ru: 'Ко-ко?!' },
  duck: { en: 'Quack. Rude.', ru: 'Кря. Обидно.' },
  goose: { en: 'HONK.', ru: 'Га-га-га!' },
  pigeon: { en: 'Coo… no.', ru: 'Гуль… нет.' },
  peacock: { en: 'Excuse me, I’m fabulous.', ru: 'Простите, я великолепен.' },
}

function Bird({ id, className }: { id: BirdId; className?: string }) {
  switch (id) {
    case 'turkey':
      return <Turkey plain mood="happy" className={className} />
    case 'chicken':
      return <Chicken className={className} />
    case 'duck':
      return <Duck className={className} />
    case 'goose':
      return <Goose className={className} />
    case 'pigeon':
      return <Pigeon className={className} />
    case 'peacock':
      return <Peacock className={className} />
  }
}

export function FindTurkeyGame({ level, step, onDone }: GameProps) {
  const { t, tx } = useT()
  const { award, mistake, flag } = useRun()
  const [round, setRound] = useState(0)
  const [misses, setMisses] = useState(0)
  const [finished, setFinished] = useState(false)

  const nextRound = () => {
    sfx.correct()
    if (round >= 2) setFinished(true)
    else setRound((r) => r + 1)
  }
  const miss = () => {
    mistake()
    setMisses((m) => m + 1)
  }

  const rounds: { title: Text; hint: Text }[] = [
    {
      title: { en: 'Round 1: the line-up', ru: 'Раунд 1: опознание' },
      hint: { en: 'Find the turkey. Clue: a fan-shaped tail and a red snood over the beak.', ru: 'Найди индейку. Подсказка: хвост веером и красная «сопля» над клювом.' },
    },
    {
      title: { en: 'Round 2: lights out', ru: 'Раунд 2: свет погас' },
      hint: { en: 'The barn went dark! Spot the turkey by its silhouette.', ru: 'В сарае погас свет! Узнай индейку по силуэту.' },
    },
    {
      title: { en: 'Round 3: the cloche shuffle', ru: 'Раунд 3: напёрстки с крышками' },
      hint: { en: 'Gobbles hides under a serving cloche. Watch closely — then pick the right one.', ru: 'Гобблс прячется под крышкой для блюд. Следи внимательно — и выбери нужную.' },
    },
  ]

  const perfect = misses === 0
  return (
    <GameFrame
      step={step}
      title={tx(rounds[Math.min(round, 2)].title)}
      instructions={tx(rounds[Math.min(round, 2)].hint)}
      aside={
        <span className="flex gap-1.5" aria-label={`${round + (finished ? 1 : 0)}/3`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`w-3 h-3 rounded-full ${i < round || finished ? 'bg-forest' : i === round ? 'bg-pumpkin' : 'bg-brown/20'}`} />
          ))}
        </span>
      }
    >
      {!finished && round < 2 && <BirdLineup key={round} silhouette={round === 1} onFound={nextRound} onMiss={miss} />}
      {!finished && round === 2 && <ClocheShuffle onFound={nextRound} onMiss={() => { miss(); window.setTimeout(nextRound, 1400) }} />}
      {finished && (
        <CompletePanel
          level={level}
          lines={[
            { label: t('pop_game'), points: POINTS.game },
            { label: t('pop_perfect'), points: perfect ? POINTS.perfect : 0 },
          ]}
          message={
            perfect
              ? tx({ en: 'You found me every single time. Are you… a turkey whisperer?', ru: 'Ты находил меня каждый раз. Ты что… заклинатель индеек?' })
              : tx({ en: 'Found! Mostly. The peacock is still offended, but he’ll live.', ru: 'Нашёлся! В основном. Павлин всё ещё обижен, но переживёт.' })
          }
          mood={perfect ? 'love' : 'happy'}
          onContinue={() => {
            award(POINTS.game, 'game')
            if (perfect) {
              award(POINTS.perfect, 'perfect')
              flag('turkeyPerfect')
            }
            onDone()
          }}
        />
      )}
    </GameFrame>
  )
}

function BirdLineup({ silhouette, onFound, onMiss }: { silhouette: boolean; onFound: () => void; onMiss: () => void }) {
  const { tx } = useT()
  const birds = useMemo<BirdId[]>(
    () => shuffle(silhouette ? (['turkey', 'peacock', 'chicken', 'goose', 'duck', 'pigeon'] as BirdId[]) : (['turkey', 'chicken', 'duck', 'goose', 'pigeon', 'peacock'] as BirdId[])),
    [silhouette],
  )
  const [wrong, setWrong] = useState<BirdId[]>([])
  const [found, setFound] = useState(false)
  const [say, setSay] = useState<{ id: BirdId; text: string } | null>(null)

  const tap = (id: BirdId) => {
    if (found || wrong.includes(id)) return
    if (id === 'turkey') {
      setFound(true)
      setSay({ id, text: tx(BIRD_SOUNDS.turkey) })
      sfx.gobble()
      window.setTimeout(onFound, 900)
    } else {
      sfx.wrong()
      setWrong((w) => [...w, id])
      setSay({ id, text: `${tx(BIRD_SOUNDS[id])} (${tx(BIRD_NAMES[id])})` })
      onMiss()
    }
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4 rounded-2xl p-3 sm:p-5" style={{ background: silhouette ? '#3b2414' : 'linear-gradient(#f6e3c0, #e3d29e)' }}>
      {birds.map((id) => {
        const isWrong = wrong.includes(id)
        const reveal = found && id === 'turkey'
        return (
          <motion.button
            key={id}
            onClick={() => tap(id)}
            className={`relative rounded-2xl p-2 sm:p-3 aspect-square grid place-items-center cursor-pointer border-[3px] ${
              reveal ? 'border-forest bg-forest/25' : isWrong ? 'border-burgundy/50 bg-burgundy/10' : silhouette ? 'border-cream/10 bg-cream/5 hover:bg-cream/10' : 'border-brown/15 bg-cream/60 hover:bg-cream'
            }`}
            animate={isWrong && say?.id === id ? { x: [0, -8, 8, -4, 0] } : reveal ? { scale: [1, 1.12, 1] } : {}}
            whileTap={{ scale: 0.94 }}
            aria-label={silhouette && !reveal && !isWrong ? '?' : tx(BIRD_NAMES[id])}
          >
            <div className="w-full h-full" style={{ filter: silhouette && !reveal && !isWrong ? 'brightness(0) invert(0.92) sepia(0.4)' : undefined, opacity: isWrong ? 0.5 : 1 }}>
              <Bird id={id} className="w-full h-full" />
            </div>
            <AnimatePresence>
              {say?.id === id && (
                <motion.span
                  initial={{ opacity: 0, y: 6, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap chip text-xs sm:text-sm ${id === 'turkey' ? 'bg-forest text-cream' : 'bg-cream text-burgundy border-2 border-burgundy/40'}`}
                >
                  {say.text}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        )
      })}
    </div>
  )
}

function ClocheShuffle({ onFound, onMiss }: { onFound: () => void; onMiss: () => void }) {
  const { tx } = useT()
  const [turkeyCup] = useState(() => Math.floor(Math.random() * 3))
  const [slots, setSlots] = useState([0, 1, 2]) // slots[cup] = position
  const [phase, setPhase] = useState<'ready' | 'peek' | 'shuffling' | 'pick' | 'done'>('ready')
  const [lifted, setLifted] = useState<number[]>([])
  const [result, setResult] = useState<'win' | 'lose' | null>(null)

  const start = () => {
    sfx.click()
    setPhase('peek')
    setLifted([turkeyCup])
    window.setTimeout(() => {
      setLifted([])
      setPhase('shuffling')
      let n = 0
      const total = 8
      const id = window.setInterval(() => {
        setSlots((s) => {
          const a = Math.floor(Math.random() * 3)
          let b = Math.floor(Math.random() * 3)
          if (b === a) b = (a + 1) % 3
          const next = [...s]
          const ca = next.indexOf(a)
          const cb = next.indexOf(b)
          next[ca] = b
          next[cb] = a
          return next
        })
        sfx.click()
        n++
        if (n >= total) {
          window.clearInterval(id)
          window.setTimeout(() => setPhase('pick'), 450)
        }
      }, 520)
    }, 1300)
  }

  const pick = (cup: number) => {
    if (phase !== 'pick') return
    setPhase('done')
    if (cup === turkeyCup) {
      setLifted([cup])
      setResult('win')
      sfx.gobble()
      window.setTimeout(onFound, 1200)
    } else {
      setLifted([cup, turkeyCup])
      setResult('lose')
      sfx.wrong()
      onMiss()
    }
  }

  return (
    <div className="rounded-2xl p-4 sm:p-6" style={{ background: 'linear-gradient(#754c24, #5c3a1b)' }}>
      <div className="relative h-48 sm:h-56">
        {[0, 1, 2].map((cup) => {
          const pos = slots[cup]
          const up = lifted.includes(cup)
          return (
            <motion.button
              key={cup}
              className="absolute bottom-0 w-[30%] h-full cursor-pointer disabled:cursor-default"
              animate={{ left: `${pos * 35}%` }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              onClick={() => pick(cup)}
              disabled={phase !== 'pick'}
              aria-label={tx({ en: `Cloche ${pos + 1}`, ru: `Крышка ${pos + 1}` })}
            >
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[92%] h-5 rounded-full bg-[#d9d4c7] border-[3px] border-ink" />
              {cup === turkeyCup && up && (
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-[62%]">
                  <Turkey mood={result === 'win' ? 'love' : 'smug'} className="w-full h-auto" />
                </div>
              )}
              <motion.svg
                viewBox="0 0 100 80"
                className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[96%]"
                animate={{ y: up ? -90 : 0, rotate: up ? -8 : 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 16 }}
              >
                <path d="M6 76 C 6 30, 94 30, 94 76 Z" fill="#c8ccd2" stroke="#3b2414" strokeWidth={3} />
                <path d="M20 58 C 24 42, 40 36, 52 36" stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
                <circle cx={50} cy={30} r={7} fill="#e8b85b" stroke="#3b2414" strokeWidth={3} />
                <rect x={2} y={72} width={96} height={7} rx={3} fill="#a9aeb6" stroke="#3b2414" strokeWidth={2.5} />
              </motion.svg>
            </motion.button>
          )
        })}
      </div>
      <div className="mt-4 text-center min-h-12">
        {phase === 'ready' && (
          <button className="btn btn-primary" onClick={start}>
            <Play size={18} fill="currentColor" /> {tx({ en: 'Hide the turkey!', ru: 'Прячь индейку!' })}
          </button>
        )}
        {(phase === 'peek' || phase === 'shuffling') && <p className="text-cream font-bold">{tx({ en: 'Keep your eyes on the turkey…', ru: 'Не своди глаз с индейки…' })}</p>}
        {phase === 'pick' && <p className="text-gold-light font-black text-lg">{tx({ en: 'Where is Gobbles? Tap a cloche!', ru: 'Где Гобблс? Нажми на крышку!' })}</p>}
        {result === 'win' && <p className="text-gold-light font-black text-lg">{tx({ en: 'Found him!', ru: 'Нашёлся!' })}</p>}
        {result === 'lose' && <p className="text-cream font-bold">{tx({ en: 'So close! He was over here.', ru: 'Почти! Он был вот тут.' })}</p>}
      </div>
    </div>
  )
}

/* ─────────────────── Runaway turkey (Level 7 bonus) ─────────────────── */

const RUN_SECONDS = 15
const RUN_TARGET = 8
const CATCH_POINTS = 20

export function RunawayTurkey({ level, step, onDone }: GameProps) {
  const { t, tx } = useT()
  const { award, secret } = useRun()
  const [phase, setPhase] = useState<'intro' | 'play' | 'over'>('intro')
  const [left, setLeft] = useState(RUN_SECONDS)
  const [catches, setCatches] = useState(0)
  const [pos, setPos] = useState({ x: 50, y: 50 })
  const [hit, setHit] = useState(0)
  const move = useRef<number | undefined>(undefined)
  const catchesRef = useRef(0)

  const jump = () => setPos({ x: 8 + Math.random() * 78, y: 10 + Math.random() * 68 })

  useEffect(() => {
    if (phase !== 'play') return
    const started = Date.now()
    const tick = window.setInterval(() => {
      const remaining = Math.max(0, RUN_SECONDS - (Date.now() - started) / 1000)
      setLeft(remaining)
      if (remaining <= 0) {
        window.clearInterval(tick)
        window.clearTimeout(move.current)
        setPhase('over')
      }
    }, 100)
    const loop = () => {
      jump()
      const speed = Math.max(520, 1000 - catchesRef.current * 55)
      move.current = window.setTimeout(loop, speed)
    }
    loop()
    return () => {
      window.clearInterval(tick)
      window.clearTimeout(move.current)
    }
  }, [phase])

  useEffect(() => {
    if (phase === 'over' && catches >= RUN_TARGET) {
      secret(SECRETS.runaway)
      memeBus.emit({ id: 'turkey-pardon' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const grab = () => {
    if (phase !== 'play') return
    sfx.gobble()
    catchesRef.current += 1
    setCatches(catchesRef.current)
    setHit((h) => h + 1)
    window.clearTimeout(move.current)
    jump()
    move.current = window.setTimeout(function loop() {
      jump()
      move.current = window.setTimeout(loop, Math.max(520, 1000 - catchesRef.current * 55))
    }, Math.max(520, 1000 - catchesRef.current * 55))
  }

  const won = catches >= RUN_TARGET
  return (
    <GameFrame
      step={step}
      title={tx({ en: 'The turkey escaped from the castle kitchen!', ru: 'Индейка сбежала с кухни замка!' })}
      instructions={tx({
        en: `Catch it ${RUN_TARGET} times in ${RUN_SECONDS} seconds. Each catch gives +${CATCH_POINTS}. Hit the target to unlock a secret.`,
        ru: `Поймай её ${RUN_TARGET} раз за ${RUN_SECONDS} секунд. Каждая поимка — +${CATCH_POINTS}. Наберёшь цель — откроешь секрет.`,
      })}
      aside={
        <span className="flex items-center gap-2">
          <span className="chip bg-ink text-cream">
            <Timer size={14} /> {left.toFixed(1)}s
          </span>
          <span className={`chip ${won ? 'bg-forest text-cream' : 'bg-gold/50 text-brown-dark'}`}>
            🦃 {catches}/{RUN_TARGET}
          </span>
        </span>
      }
    >
      <div
        className="relative h-[320px] sm:h-[380px] rounded-2xl overflow-hidden border-2 border-brown/20 select-none touch-manipulation"
        style={{ background: 'repeating-linear-gradient(45deg, #f6e3c0 0 22px, #f1dab3 22px 44px)' }}
      >
        {phase === 'intro' && (
          <div className="absolute inset-0 grid place-items-center">
            <button className="btn btn-primary text-lg" onClick={() => setPhase('play')}>
              <Play size={20} fill="currentColor" /> {tx({ en: 'Start the chase!', ru: 'Начать погоню!' })}
            </button>
          </div>
        )}
        {phase === 'play' && (
          <motion.button
            className="absolute w-20 h-20 sm:w-24 sm:h-24 -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            animate={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            onPointerDown={grab}
            aria-label={tx({ en: 'Catch the turkey', ru: 'Поймать индейку' })}
          >
            <motion.div key={hit} animate={{ rotate: [0, -15, 15, 0] }} transition={{ duration: 0.3 }}>
              <Turkey mood={hit % 2 ? 'panic' : 'shocked'} className="w-full h-auto" />
            </motion.div>
          </motion.button>
        )}
        {phase === 'over' && (
          <div className="absolute inset-0 grid place-items-center p-4">
            <div className="text-center">
              <Turkey mood={won ? 'sleepy' : 'smug'} className="w-28 mx-auto" />
              <div className="text-2xl font-black mt-1">
                {catches} × {CATCH_POINTS} = {catches * CATCH_POINTS}
              </div>
            </div>
          </div>
        )}
      </div>
      {phase === 'over' && (
        <CompletePanel
          level={level}
          lines={[{ label: t('pop_bonus'), points: catches * CATCH_POINTS }]}
          message={
            won
              ? tx({ en: 'Caught! Okay, okay, I surrender. Secret task complete!', ru: 'Попалась! Ладно-ладно, сдаюсь. Секретное задание выполнено!' })
              : tx({ en: 'Phew, it got away. Between us — I was cheering for the turkey.', ru: 'Фух, ушла. Между нами — я болел за индейку.' })
          }
          mood={won ? 'love' : 'wink'}
          onContinue={() => {
            if (catches > 0) award(catches * CATCH_POINTS, 'bonus')
            onDone()
          }}
        />
      )}
    </GameFrame>
  )
}
