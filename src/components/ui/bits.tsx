import { useEffect, useRef, useState } from 'react'
import { animate, motion } from 'framer-motion'
import { Star } from 'lucide-react'

export function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const [display, setDisplay] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const controls = animate(from.current, value, {
      duration: 0.8,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.round(v)),
    })
    from.current = value
    return () => controls.stop()
  }, [value])
  return <span className={className}>{display.toLocaleString('en-US').replace(/,/g, ' ')}</span>
}

export function Stars({ count, size = 22, animated = false }: { count: number; size?: number; animated?: boolean }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${count} / 3`}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          initial={animated ? { scale: 0, rotate: -40 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: animated ? 0.35 + i * 0.25 : 0, type: 'spring', stiffness: 400, damping: 14 }}
          className="inline-flex"
        >
          <Star
            size={size}
            strokeWidth={2.5}
            className={i < count ? 'text-pumpkin-dark' : 'text-brown/25'}
            fill={i < count ? '#e8b85b' : 'transparent'}
          />
        </motion.span>
      ))}
    </span>
  )
}

export function ProgressBar({ value, max, className = '', color = 'bg-pumpkin' }: { value: number; max: number; className?: string; color?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className={`h-3 rounded-full bg-brown/15 overflow-hidden border border-brown/15 ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <motion.div className={`h-full rounded-full ${color}`} initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
    </div>
  )
}

/** Deterministic shuffle so option order is stable across renders/reloads. */
export function seededShuffle<T>(arr: T[], seedStr: string): T[] {
  let seed = 0
  for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function shuffle<T>(arr: T[]): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
