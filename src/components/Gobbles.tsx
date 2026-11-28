import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { TurkeyGear, TurkeyMood } from '../content/levels'
import { Turkey } from './art/Turkey'

/** Gobbles with a speech bubble. */
export function Gobbles({
  mood = 'happy',
  gear = 'none',
  children,
  size = 'md',
  side = 'left',
}: {
  mood?: TurkeyMood
  gear?: TurkeyGear
  children?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  side?: 'left' | 'right'
}) {
  const effectiveMood: TurkeyMood = gear === 'sunglasses' && mood === 'happy' ? 'cool' : mood
  const w = size === 'sm' ? 'w-16 sm:w-20' : size === 'lg' ? 'w-36 sm:w-44' : 'w-24 sm:w-28'
  return (
    <div className={`flex items-end gap-2 sm:gap-3 ${side === 'right' ? 'flex-row-reverse' : ''}`}>
      <motion.div
        className={`${w} shrink-0`}
        key={effectiveMood}
        initial={{ scale: 0.9, rotate: -4 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 12 }}
      >
        <Turkey mood={effectiveMood} gear={gear} className="w-full h-auto drop-shadow-md" />
      </motion.div>
      {children && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`relative mb-6 flex-1 rounded-2xl bg-cream border-2 border-brown/25 px-4 py-3 text-ink leading-snug shadow-[0_6px_0_rgb(117_76_36/0.15)]`}
        >
          <span
            className={`absolute bottom-3 ${side === 'right' ? '-right-2.5 rotate-[225deg]' : '-left-2.5 rotate-45'} h-4 w-4 bg-cream border-l-2 border-b-2 border-brown/25`}
          />
          {children}
        </motion.div>
      )}
    </div>
  )
}
