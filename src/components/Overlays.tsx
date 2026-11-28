import { useCallback, useMemo, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Leaf } from './art/Characters'
import { memeBus, popBus, toastBus, useBus, type Toast } from '../game/bus'
import { useT } from '../i18n/useT'
import { UI, type UIKey } from '../i18n/ui'
import { useGame } from '../game/store'
import { getMeme, type Meme } from '../content/memes'
import { pickMeme } from '../game/memePicker'
import { MemeCard } from './MemeCard'
import { sfx } from '../game/sound'

const LEAF_COLORS = ['#d97732', '#e8b85b', '#873f3f', '#754c24', '#b25d22']

export function FallingLeaves({ count = 12 }: { count?: number }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        left: Math.random() * 100,
        size: 18 + Math.random() * 22,
        duration: 11 + Math.random() * 12,
        delay: -Math.random() * 20,
        sway: 3 + Math.random() * 3,
        drift: (Math.random() - 0.5) * 160,
        spin: 300 + Math.random() * 500,
        color: LEAF_COLORS[i % LEAF_COLORS.length],
        opacity: 0.55 + Math.random() * 0.35,
      })),
    [count],
  )
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden z-20">
      {leaves.map((l, i) => (
        <div
          key={i}
          className="leaf"
          style={
            {
              left: `${l.left}%`,
              width: l.size,
              height: l.size,
              opacity: l.opacity,
              animationDuration: `${l.duration}s, ${l.sway}s`,
              animationDelay: `${l.delay}s, 0s`,
              '--drift': `${l.drift}px`,
              '--spin': `${l.spin}deg`,
            } as CSSProperties
          }
        >
          <Leaf color={l.color} className="w-full h-full" />
        </div>
      ))}
    </div>
  )
}

interface PopItem {
  id: number
  points: number
  text: string
}

export function ScorePops() {
  const { t } = useT()
  const [pops, setPops] = useState<PopItem[]>([])
  const nextId = useRef(0)
  useBus(popBus, ({ points, label }) => {
    const id = ++nextId.current
    let text: string
    if (label.startsWith('streak:')) text = t('pop_streak', { n: label.split(':')[1] })
    else {
      const key = `pop_${label}`
      text = key in UI ? t(key as UIKey) : label
    }
    setPops((p) => [...p.slice(-4), { id, points, text }])
    window.setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 1600)
  })
  return (
    <div aria-live="polite" className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-1">
      <AnimatePresence>
        {pops.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 20, scale: 0.6 }}
            animate={{ opacity: 1, y: -i * 4, scale: 1 }}
            exit={{ opacity: 0, y: -40, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            className="chip bg-forest text-cream text-base shadow-lg border-2 border-forest-dark"
          >
            <span className="font-black">+{p.points}</span>
            <span className="opacity-90">{p.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

interface ToastItem extends Toast {
  id: number
}

export function Toasts() {
  const { tx, t } = useT()
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(0)
  useBus(toastBus, (toast) => {
    const id = ++nextId.current
    setItems((p) => [...p.slice(-2), { ...toast, id }])
    window.setTimeout(() => setItems((p) => p.filter((x) => x.id !== id)), 4200)
  })
  return (
    <div className="fixed z-[70] top-3 right-3 left-3 sm:left-auto sm:w-96 flex flex-col gap-2 pointer-events-none" aria-live="polite">
      <AnimatePresence>
        {items.map((it) => (
          <motion.div
            key={it.id}
            layout
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60 }}
            className="pointer-events-auto card !rounded-2xl flex items-center gap-3 p-3 pr-4 bg-cream"
            onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))}
          >
            <div className="text-3xl w-12 h-12 shrink-0 grid place-items-center rounded-xl bg-gold/40 border-2 border-gold">{it.icon}</div>
            <div className="min-w-0">
              {it.points !== undefined && <div className="text-xs font-extrabold text-forest">{t('achievementUnlocked')} · +{it.points}</div>}
              <div className="font-black leading-tight">{tx(it.title)}</div>
              {it.body && <div className="text-sm text-brown-dark/80 leading-snug">{tx(it.body)}</div>}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/** Picks memes for triggers, avoids repeats, records what was seen. */
export function MemeLayer() {
  const { state, dispatch } = useGame()
  const { t } = useT()
  const [current, setCurrent] = useState<Meme | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const close = useCallback(() => {
    setCurrent(null)
    window.clearTimeout(timer.current)
  }, [])

  useBus(memeBus, ({ trigger, id }) => {
    let meme: Meme | undefined
    if (id) meme = getMeme(id)
    else if (trigger) meme = pickMeme(trigger, state.stats.memesSeen)
    if (!meme) return
    dispatch({ type: 'seeMeme', id: meme.id })
    sfx.pop()
    setCurrent(meme)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCurrent(null), 6500)
  })

  return (
    <div className="fixed z-[65] bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:w-[340px] pointer-events-none">
      <AnimatePresence>
        {current && (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 80, rotate: 4, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, rotate: -1.5, scale: 1 }}
            exit={{ opacity: 0, y: 60, rotate: 6 }}
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            className="pointer-events-auto relative"
          >
            <button
              className="absolute -top-3 -right-2 z-10 chip bg-ink text-cream text-xs border-2 border-cream cursor-pointer"
              onClick={close}
              aria-label={t('close')}
            >
              ✕ {t('close')}
            </button>
            <MemeCard meme={current} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
