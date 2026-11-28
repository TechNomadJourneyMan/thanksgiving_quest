import { ChevronRight } from 'lucide-react'
import type { LevelDef, StoryStep as StoryStepT } from '../content/levels'
import { useT } from '../i18n/useT'
import { useGame } from '../game/store'
import { Turkey } from '../components/art/Turkey'
import { motion } from 'framer-motion'

export function StoryStep({ level, step, onDone }: { level: LevelDef; step: StoryStepT; onDone: () => void }) {
  const { t, tx } = useT()
  const { state } = useGame()
  const mood = level.gear === 'sunglasses' && (step.mood ?? 'happy') === 'happy' ? 'cool' : step.mood ?? 'happy'
  return (
    <div className="card overflow-hidden">
      <div className="grid sm:grid-cols-[220px_1fr]">
        <div className="relative grid place-items-end justify-center pt-6 sm:pt-10" style={{ background: `linear-gradient(160deg, ${level.theme.from}, ${level.theme.to})` }}>
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 16 }}>
            <Turkey mood={mood} gear={level.gear} className="w-40 sm:w-48 h-auto drop-shadow-lg" />
          </motion.div>
        </div>
        <div className="p-5 sm:p-8">
          <div className="hand text-2xl text-burgundy">{tx(level.name)}</div>
          <h2 className="text-2xl sm:text-3xl font-black leading-tight">{tx(step.title)}</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-ink/90">{tx(step.body)}</p>
          {step.showInventory && (
            <div className="mt-4 rounded-2xl bg-gold/20 border-2 border-gold/60 p-3">
              <div className="text-sm font-extrabold text-brown mb-2">{t('yourItems')}</div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['🍽️', t('powerFifty'), t('powerFiftyDesc'), state.inventory.fifty],
                    ['💡', t('powerHint'), t('powerHintDesc'), state.inventory.hint],
                    ['🛡️', t('powerShield'), t('powerShieldDesc'), state.inventory.shield],
                  ] as const
                ).map(([icon, name, desc, n]) => (
                  <div key={name} className="flex items-center gap-2 rounded-xl bg-cream px-3 py-2 border-2 border-brown/15">
                    <span className="text-2xl">{icon}</span>
                    <div className="leading-tight">
                      <div className="font-black">
                        {name} × {n}
                      </div>
                      <div className="text-xs text-brown">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mt-6 flex justify-end">
            <button className="btn btn-primary text-lg" onClick={onDone} autoFocus>
              {t('continue')} <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
