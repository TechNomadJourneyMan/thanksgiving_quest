import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronRight, Lightbulb, Shield, Timer, X } from 'lucide-react'
import type { LevelDef, McqStep, TfStep } from '../content/levels'
import { useT } from '../i18n/useT'
import { useRun } from '../game/useRun'
import { seededShuffle } from '../components/ui/bits'
import { SPEED_SECONDS } from '../game/scoring'
import { sfx } from '../game/sound'
import { pickMeme } from '../game/memePicker'
import { MemeCard } from '../components/MemeCard'
import type { Meme } from '../content/memes'
import { Gobbles } from '../components/Gobbles'
import { QUIPS_CORRECT, QUIPS_WRONG, randomOf } from '../content/quips'
import type { PowerUp } from '../game/types'

interface Props {
  level: LevelDef
  step: McqStep | TfStep
  onDone: () => void
  number: number
  total: number
}

export function QuizStep({ level, step, onDone, number, total }: Props) {
  const { t, tx } = useT()
  const { answer, state, dispatch, isTeam } = useRun()
  const isTf = step.kind === 'tf'

  // Options: for TF the two buttons are Myth (false) and Truth (true).
  const options = useMemo(() => {
    if (step.kind === 'tf') return [{ idx: 0, label: t('myth') }, { idx: 1, label: t('truth') }]
    const order = seededShuffle(
      step.options.map((_, i) => i),
      step.id,
    )
    return order.map((i) => ({ idx: i, label: tx(step.options[i]) }))
  }, [step, t, tx])

  const correctIdx = step.kind === 'tf' ? (step.answer ? 1 : 0) : step.answer
  const [picked, setPicked] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [eliminated, setEliminated] = useState<number[]>([])
  const [shield, setShield] = useState(false)
  const [shieldMsg, setShieldMsg] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  const [quip, setQuip] = useState('')
  const [meme, setMeme] = useState<Meme | null>(null)
  const startedAt = useRef(Date.now())
  const nextBtn = useRef<HTMLButtonElement>(null)
  const timed = step.kind === 'mcq' && !!step.timed
  const [speedLeft, setSpeedLeft] = useState(1)
  const powerUps = level.id === 7 && !isTeam

  useEffect(() => {
    if (!timed || revealed) return
    const id = window.setInterval(() => {
      const left = Math.max(0, 1 - (Date.now() - startedAt.current) / (SPEED_SECONDS * 1000))
      setSpeedLeft(left)
      if (left <= 0) window.clearInterval(id)
    }, 100)
    return () => window.clearInterval(id)
  }, [timed, revealed])

  const isCorrect = (i: number) => (step.kind === 'mcq' && step.allCorrect) || i === correctIdx

  const pick = (i: number) => {
    if (revealed || eliminated.includes(i)) return
    const ok = isCorrect(i)
    if (!ok && shield) {
      sfx.wrong()
      setShield(false)
      setShieldMsg(true)
      setEliminated((e) => [...e, i])
      return
    }
    const speed = timed && Date.now() - startedAt.current <= SPEED_SECONDS * 1000
    setPicked(i)
    setRevealed(true)
    answer(ok, { speed, stepId: step.id })
    // Every answer gets a meme.
    const m = pickMeme(ok ? 'correct' : 'wrong', state.stats.memesSeen)
    setMeme(m)
    dispatch({ type: 'seeMeme', id: m.id })
    if (ok) {
      sfx.correct()
      setQuip(tx(randomOf(QUIPS_CORRECT)))
    } else {
      sfx.wrong()
      setQuip(tx(randomOf(QUIPS_WRONG)))
    }
    window.setTimeout(() => nextBtn.current?.focus(), 80)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      const n = Number(e.key)
      if (!revealed && n >= 1 && n <= options.length) pick(options[n - 1].idx)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const usePower = (p: PowerUp) => {
    if (revealed || state.inventory[p] <= 0) return
    sfx.pop()
    if (p === 'fifty') {
      if (isTf) return
      const wrong = options.filter((o) => !isCorrect(o.idx) && !eliminated.includes(o.idx)).map((o) => o.idx)
      const remove = seededShuffle(wrong, step.id + 'x').slice(0, Math.max(0, wrong.length - 1))
      if (remove.length === 0) return
      setEliminated((e) => [...e, ...remove.slice(0, 2)])
    } else if (p === 'hint') {
      if (hint) return
      setHint(step.hint ? tx(step.hint) : tx({ en: 'Trust your first instinct — and read every option to the end.', ru: 'Доверься первому порыву — и дочитай каждый вариант до конца.' }))
    } else if (p === 'shield') {
      if (shield) return
      setShield(true)
    }
    dispatch({ type: 'useItem', item: p })
  }

  const allCorrect = step.kind === 'mcq' && step.allCorrect
  const gotIt = picked !== null && isCorrect(picked)

  return (
    <div className="space-y-4">
      <div className="card p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <span className={`chip ${allCorrect ? 'bg-burgundy text-cream' : 'bg-gold/50 text-brown-dark'}`}>{tx(step.section)}</span>
          <span className="text-sm font-bold text-brown">{t('questionOf', { n: number, total })}</span>
        </div>

        {timed && !revealed && (
          <div className="mt-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-brown mb-1">
              <Timer size={14} /> {t('speedBonusHint')}
            </div>
            <div className="h-2.5 rounded-full bg-brown/15 overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-100 ease-linear ${speedLeft > 0.35 ? 'bg-forest' : speedLeft > 0 ? 'bg-pumpkin' : 'bg-brown/30'}`}
                style={{ width: `${speedLeft * 100}%` }}
              />
            </div>
          </div>
        )}

        {step.kind === 'mcq' && step.visual && (
          <div className="mt-5 text-center text-3xl sm:text-4xl tracking-wide" aria-hidden>
            {step.visual}
          </div>
        )}

        <h2 className="mt-4 text-xl sm:text-2xl font-black leading-snug text-ink">
          {step.kind === 'tf' ? (
            <>
              <span className="block text-base font-extrabold text-burgundy mb-1">{t('mythOrTruth')}</span>
              {tx(step.statement)}
            </>
          ) : (
            tx(step.q)
          )}
        </h2>

        {powerUps && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-brown mr-1">{t('yourItems')}:</span>
            {(
              [
                ['fifty', '🍽️', t('powerFifty'), t('powerFiftyDesc')],
                ['hint', '💡', t('powerHint'), t('powerHintDesc')],
                ['shield', '🛡️', t('powerShield'), t('powerShieldDesc')],
              ] as const
            ).map(([p, icon, label, desc]) => {
              const count = state.inventory[p]
              const disabled = revealed || count <= 0 || (p === 'fifty' && isTf) || (p === 'hint' && !!hint) || (p === 'shield' && shield)
              return (
                <button
                  key={p}
                  className="chip bg-cream border-2 border-brown/25 hover:bg-gold/30 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  onClick={() => usePower(p)}
                  disabled={disabled}
                  title={desc}
                  aria-label={`${label}: ${desc} (${count})`}
                >
                  <span aria-hidden>{icon}</span> {label}
                  <span className="ml-0.5 rounded-full bg-ink text-cream text-[11px] px-1.5">{count}</span>
                </button>
              )
            })}
          </div>
        )}

        <AnimatePresence>
          {shield && !revealed && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-3 flex items-center gap-2 text-sm font-bold text-forest">
              <Shield size={16} /> {t('shieldArmed')}
            </motion.div>
          )}
          {shieldMsg && !revealed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 flex items-center gap-2 text-sm font-bold text-burgundy">
              <Shield size={16} /> {t('shieldUsed')}
            </motion.div>
          )}
          {hint && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-xl bg-gold/30 border-2 border-gold px-3 py-2 text-sm">
              <Lightbulb size={16} className="inline -mt-0.5 mr-1" />
              <b>{t('hintPrefix')}</b> {hint}
            </motion.div>
          )}
        </AnimatePresence>

        <div className={`mt-5 grid gap-3 ${isTf ? 'grid-cols-2' : 'sm:grid-cols-2'}`}>
          {options.map((o, k) => {
            const out = eliminated.includes(o.idx)
            const isPicked = picked === o.idx
            const showCorrect = revealed && isCorrect(o.idx)
            const showWrong = revealed && isPicked && !isCorrect(o.idx)
            let cls = 'bg-cream border-brown/25 hover:border-pumpkin hover:bg-white'
            if (showCorrect) cls = 'bg-forest text-cream border-forest-dark'
            else if (showWrong) cls = 'bg-burgundy text-cream border-burgundy-dark'
            else if (revealed) cls = 'bg-cream/60 border-brown/15 opacity-60'
            if (out) cls = 'bg-brown/10 border-brown/10 opacity-35 line-through'
            return (
              <motion.button
                key={o.idx}
                className={`relative text-left rounded-2xl border-[3px] px-4 py-3.5 font-bold text-[16px] leading-snug transition-colors ${cls} ${
                  isTf ? 'text-center text-xl py-5 font-black' : ''
                } ${!revealed && !out ? 'cursor-pointer' : 'cursor-default'}`}
                style={{ boxShadow: revealed || out ? 'none' : '0 4px 0 rgb(117 76 36 / .25)' }}
                onClick={() => pick(o.idx)}
                disabled={revealed || out}
                animate={showWrong ? { x: [0, -8, 7, -5, 3, 0] } : showCorrect && isPicked ? { scale: [1, 1.04, 1] } : {}}
                transition={{ duration: 0.45 }}
                whileTap={!revealed && !out ? { y: 3 } : undefined}
              >
                {!isTf && (
                  <span className={`inline-grid place-items-center w-7 h-7 mr-2.5 rounded-lg text-sm font-black align-middle ${showCorrect || showWrong ? 'bg-cream/25' : 'bg-gold/50'}`}>
                    {showCorrect ? <Check size={16} strokeWidth={3} /> : showWrong ? <X size={16} strokeWidth={3} /> : k + 1}
                  </span>
                )}
                <span className="align-middle">{o.label}</span>
              </motion.button>
            )
          })}
        </div>
      </div>

      <AnimatePresence>
        {revealed && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-5 sm:p-6">
            <div className={`flex items-center gap-2 text-xl font-black ${gotIt ? 'text-forest' : 'text-burgundy'}`}>
              {gotIt ? <Check strokeWidth={3} /> : <X strokeWidth={3} />}
              {allCorrect ? t('everyoneWins') : gotIt ? t('correct') : t('wrong')}
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-[1fr_250px] items-start">
              <div>
                <Gobbles mood={gotIt ? (allCorrect ? 'love' : 'happy') : 'sad'} gear={level.gear} size="sm">
                  <span className="hand text-xl leading-tight">{quip}</span>
                </Gobbles>
                <div className="mt-2 rounded-2xl bg-gold/20 border-2 border-gold/50 p-4">
                  <div className="text-sm font-extrabold text-brown mb-1">{t('didYouKnow')}</div>
                  <p className="text-[16px] leading-relaxed">{tx(step.explain)}</p>
                </div>
              </div>
              {meme && (
                <motion.div initial={{ opacity: 0, rotate: 6, scale: 0.85 }} animate={{ opacity: 1, rotate: -1.5, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.15 }} className="w-full max-w-[300px] mx-auto">
                  <MemeCard meme={meme} />
                </motion.div>
              )}
            </div>
            <div className="mt-4 flex justify-end">
              <button ref={nextBtn} className="btn btn-primary text-lg" onClick={onDone}>
                {t('next')} <ChevronRight size={20} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
