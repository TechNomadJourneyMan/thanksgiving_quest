import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight, Sparkles } from 'lucide-react'
import type { GameStep, LevelDef } from '../content/levels'
import { useT } from '../i18n/useT'
import { Gobbles } from '../components/Gobbles'
import type { TurkeyMood } from '../content/levels'

export interface GameProps {
  level: LevelDef
  step: GameStep
  onDone: () => void
}

export function GameFrame({
  step,
  title,
  instructions,
  children,
  aside,
}: {
  step: GameStep
  title: string
  instructions?: ReactNode
  children: ReactNode
  aside?: ReactNode
}) {
  const { tx } = useT()
  return (
    <div className="card p-4 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="chip bg-forest text-cream">
          <Sparkles size={14} /> {tx(step.section)}
        </span>
        {aside}
      </div>
      <h2 className="mt-3 text-xl sm:text-2xl font-black leading-tight">{title}</h2>
      {instructions && <div className="mt-1.5 text-[15px] sm:text-base text-ink/80 leading-relaxed">{instructions}</div>}
      <div className="mt-4">{children}</div>
    </div>
  )
}

export function CompletePanel({
  level,
  lines,
  message,
  mood = 'happy',
  onContinue,
  children,
}: {
  level: LevelDef
  lines: { label: string; points: number }[]
  message: string
  mood?: TurkeyMood
  onContinue: () => void
  children?: ReactNode
}) {
  const { t } = useT()
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-5 rounded-2xl bg-gold/20 border-2 border-gold/60 p-4 sm:p-5">
      <Gobbles mood={mood} gear={level.gear} size="sm">
        <span className="hand text-xl leading-tight">{message}</span>
      </Gobbles>
      {children}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {lines
            .filter((l) => l.points > 0)
            .map((l) => (
              <span key={l.label} className="chip bg-forest text-cream">
                +{l.points} {l.label}
              </span>
            ))}
        </div>
        <button className="btn btn-primary text-lg ml-auto" onClick={onContinue} autoFocus>
          {t('continue')} <ChevronRight size={20} />
        </button>
      </div>
    </motion.div>
  )
}
