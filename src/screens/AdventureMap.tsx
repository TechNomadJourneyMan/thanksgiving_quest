import { useMemo } from 'react'
import { motion } from 'framer-motion'
import type { LevelId } from '../game/types'
import { LEVELS } from '../content/levels'
import { Building, HayArt, PineArt, PumpkinArt, TreeArt } from '../components/art/Buildings'
import { Turkey } from '../components/art/Turkey'
import { useT } from '../i18n/useT'

export type MapLayout = 'wide' | 'tall'

type Pt = [number, number]

/** Approximate building heights, used to place the Gobbles marker above each location. */
const MARKER_TOPS = [112, 118, 134, 138, 148, 152, 184]

function splitLabel(s: string): string[] {
  if (s.length <= 14) return [s]
  const mid = s.length / 2
  let best = -1
  for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i
  return best < 0 ? [s] : [s.slice(0, best), s.slice(best + 1)]
}

export const LAYOUTS: Record<MapLayout, { w: number; h: number; nodes: Pt[]; lake: [number, number, number, number]; secret: Pt; compass: Pt }> = {
  wide: {
    w: 1600,
    h: 1000,
    nodes: [
      [190, 820],
      [450, 610],
      [300, 330],
      [660, 210],
      [860, 530],
      [1170, 770],
      [1380, 300],
    ],
    lake: [1050, 400, 95, 52],
    secret: [1520, 905],
    compass: [95, 110],
  },
  tall: {
    w: 1000,
    h: 1620,
    nodes: [
      [260, 1470],
      [720, 1300],
      [300, 1060],
      [720, 840],
      [290, 610],
      [700, 420],
      [400, 222],
    ],
    lake: [830, 1060, 80, 44],
    secret: [910, 1570],
    compass: [880, 90],
  },
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function controls(pts: Pt[], i: number): [Pt, Pt] {
  const p0 = pts[Math.max(0, i - 1)]
  const p1 = pts[i]
  const p2 = pts[i + 1]
  const p3 = pts[Math.min(pts.length - 1, i + 2)]
  const k = 1 / 5
  return [
    [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k],
    [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k],
  ]
}

function segmentPath(pts: Pt[], i: number) {
  const [c1, c2] = controls(pts, i)
  return `M${pts[i][0]} ${pts[i][1]} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${pts[i + 1][0]} ${pts[i + 1][1]}`
}

function samplePath(pts: Pt[]): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const [c1, c2] = controls(pts, i)
    const a = pts[i]
    const b = pts[i + 1]
    for (let s = 0; s <= 24; s++) {
      const t = s / 24
      const mt = 1 - t
      out.push([
        mt ** 3 * a[0] + 3 * mt ** 2 * t * c1[0] + 3 * mt * t ** 2 * c2[0] + t ** 3 * b[0],
        mt ** 3 * a[1] + 3 * mt ** 2 * t * c1[1] + 3 * mt * t ** 2 * c2[1] + t ** 3 * b[1],
      ])
    }
  }
  return out
}

type Deco = { kind: 'tree' | 'pine' | 'pumpkin' | 'hay'; x: number; y: number; s: number; color: string }

function makeDecor(layout: MapLayout): Deco[] {
  const L = LAYOUTS[layout]
  const rand = mulberry32(layout === 'wide' ? 1621 : 1863)
  const trail = samplePath(L.nodes)
  const items: Deco[] = []
  const colors = ['#d97732', '#e8b85b', '#873f3f', '#b25d22', '#e8b85b']
  let tries = 0
  const target = layout === 'wide' ? 46 : 42
  while (items.length < target && tries < 4000) {
    tries++
    const x = 40 + rand() * (L.w - 80)
    const y = 70 + rand() * (L.h - 110)
    if (L.nodes.some(([nx, ny]) => Math.hypot(nx - x, ny - y) < 135)) continue
    if (trail.some(([px, py]) => Math.hypot(px - x, py - y) < 52)) continue
    const [lx, ly, rx, ry] = L.lake
    if (((x - lx) / (rx + 40)) ** 2 + ((y - ly) / (ry + 40)) ** 2 < 1) continue
    if (Math.hypot(L.secret[0] - x, L.secret[1] - y) < 60) continue
    if (Math.hypot(L.compass[0] - x, L.compass[1] - y) < 90) continue
    if (items.some((d) => Math.hypot(d.x - x, d.y - y) < 46)) continue
    const r = rand()
    const kind: Deco['kind'] = r < 0.5 ? 'tree' : r < 0.72 ? 'pine' : r < 0.9 ? 'pumpkin' : 'hay'
    items.push({ kind, x, y, s: 0.75 + rand() * 0.55, color: colors[Math.floor(rand() * colors.length)] })
  }
  return items.sort((a, b) => a.y - b.y)
}

export function AdventureMap({
  layout,
  completed,
  current,
  stars,
  onSelect,
  onSecret,
  secretFound,
}: {
  layout: MapLayout
  completed: LevelId[]
  current: LevelId | null
  stars: Partial<Record<LevelId, number>>
  onSelect: (id: LevelId) => void
  onSecret: () => void
  secretFound: boolean
}) {
  const { tx, t } = useT()
  const L = LAYOUTS[layout]
  const decor = useMemo(() => makeDecor(layout), [layout])
  const isUnlocked = (id: LevelId) => id === 1 || completed.includes((id - 1) as LevelId)

  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} className="block w-full h-full select-none" role="group" aria-label={t('mapTitle')}>
      <defs>
        <radialGradient id="mapGlow" cx="50%" cy="45%" r="75%">
          <stop offset="0%" stopColor="#fff6e2" />
          <stop offset="100%" stopColor="#f1d9a8" />
        </radialGradient>
        <filter id="locked" x="-10%" y="-10%" width="120%" height="120%">
          <feColorMatrix type="saturate" values="0.12" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.78" />
          </feComponentTransfer>
        </filter>
        <filter id="paperNoise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.15  0 0 0 0.07 0" />
        </filter>
      </defs>

      {/* paper */}
      <rect width={L.w} height={L.h} fill="url(#mapGlow)" />
      <rect width={L.w} height={L.h} filter="url(#paperNoise)" />

      {/* hills */}
      {layout === 'wide' ? (
        <g opacity={0.9}>
          <path d="M0 1000 L0 700 C 160 640, 330 720, 520 690 C 720 660, 820 780, 1000 760 L1000 1000 Z" fill="#e3d29e" />
          <path d="M600 1000 C 800 880, 1000 900, 1200 860 C 1400 820, 1500 880, 1600 850 L1600 1000 Z" fill="#cfd3a0" />
          <path d="M0 0 L0 220 C 120 260, 260 160, 420 150 C 560 140, 620 60, 760 0 Z" fill="#ecdcb0" />
          <path d="M1600 0 L1600 420 C 1520 380, 1480 260, 1400 200 C 1320 150, 1240 80, 1200 0 Z" fill="#e3d29e" />
        </g>
      ) : (
        <g opacity={0.9}>
          <path d="M0 1620 L0 1300 C 160 1260, 300 1360, 520 1330 C 700 1300, 820 1400, 1000 1380 L1000 1620 Z" fill="#e3d29e" />
          <path d="M0 0 L0 260 C 120 300, 200 200, 340 160 C 480 120, 560 60, 640 0 Z" fill="#ecdcb0" />
          <path d="M1000 600 C 920 620, 860 720, 900 820 C 940 920, 1000 900, 1000 900 Z" fill="#cfd3a0" />
          <path d="M0 700 C 80 720, 120 820, 80 920 C 40 980, 0 980, 0 980 Z" fill="#cfd3a0" />
        </g>
      )}

      {/* lake */}
      <g>
        <ellipse cx={L.lake[0]} cy={L.lake[1]} rx={L.lake[2] + 10} ry={L.lake[3] + 8} fill="#c9b27a" opacity={0.5} />
        <ellipse cx={L.lake[0]} cy={L.lake[1]} rx={L.lake[2]} ry={L.lake[3]} fill="#9db5a8" stroke="#3b2414" strokeWidth={3} />
        <path
          d={`M${L.lake[0] - 40} ${L.lake[1] - 6} q12 -8 24 0 M${L.lake[0] + 8} ${L.lake[1] + 12} q12 -8 24 0`}
          stroke="#e6efe9"
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      </g>

      {/* compass */}
      <g transform={`translate(${L.compass[0]} ${L.compass[1]})`} opacity={0.85}>
        <circle r={44} fill="#fff4df" stroke="#3b2414" strokeWidth={3} />
        <path d="M0 -38 L9 0 L0 38 L-9 0 Z" fill="#873f3f" stroke="#3b2414" strokeWidth={2} />
        <path d="M-38 0 L0 -8 L38 0 L0 8 Z" fill="#e8b85b" stroke="#3b2414" strokeWidth={2} />
        <text y={-48} textAnchor="middle" fontSize={20} fontWeight={900} fill="#3b2414" fontFamily="Nunito Variable, sans-serif">
          N
        </text>
      </g>

      {/* decorations behind nodes */}
      {decor.map((d, i) => {
        if (d.kind === 'tree') return <TreeArt key={i} x={d.x} y={d.y} s={d.s} color={d.color} />
        if (d.kind === 'pine') return <PineArt key={i} x={d.x} y={d.y} s={d.s} />
        if (d.kind === 'pumpkin') return <PumpkinArt key={i} x={d.x} y={d.y} s={d.s * 1.3} />
        return <HayArt key={i} x={d.x} y={d.y} s={d.s} />
      })}

      {/* secret pumpkin */}
      {!secretFound && (
        <g
          transform={`translate(${L.secret[0]} ${L.secret[1]})`}
          onClick={onSecret}
          className="cursor-pointer"
          role="button"
          aria-label="?"
        >
          <circle r={34} fill="transparent" />
          <PumpkinArt s={1.9} />
          <motion.text
            x={22}
            y={-34}
            fontSize={22}
            animate={{ opacity: [0, 1, 0], scale: [0.6, 1.1, 0.6] }}
            transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 3 }}
          >
            ✨
          </motion.text>
        </g>
      )}

      {/* trail */}
      {L.nodes.slice(0, -1).map((_, i) => {
        const walked = completed.includes((i + 1) as LevelId)
        const d = segmentPath(L.nodes, i)
        return (
          <g key={i}>
            <path d={d} stroke="#c9a46a" strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.55} />
            <path d={d} stroke="#f6e3c0" strokeWidth={20} fill="none" strokeLinecap="round" />
            <path
              d={d}
              stroke={walked ? '#d97732' : '#754c24'}
              strokeWidth={walked ? 7 : 5}
              strokeDasharray={walked ? '0' : '2 16'}
              strokeLinecap="round"
              fill="none"
              opacity={walked ? 0.9 : 0.7}
              className={!walked && completed.includes(i as LevelId) ? 'trail-active' : undefined}
            />
          </g>
        )
      })}

      {/* nodes */}
      {LEVELS.map((level, idx) => {
        const [x, y] = L.nodes[idx]
        const id = level.id
        const done = completed.includes(id)
        const unlocked = isUnlocked(id)
        const isCurrent = current === id
        const scale = layout === 'wide' ? 0.95 : 1.05
        const label = tx(level.name)
        const lines = splitLabel(label)
        const lw = Math.max(...lines.map((l) => l.length)) * (lines.length === 1 ? 12.4 : 11.4) + 68
        const lh = lines.length === 1 ? 42 : 62
        const markerY = -(MARKER_TOPS[idx] * scale) - 104
        const status = done ? t('completed') : unlocked ? t('available') : t('locked')
        return (
          <g
            key={id}
            transform={`translate(${x} ${y})`}
            className="cursor-pointer outline-none"
            role="button"
            tabIndex={0}
            aria-label={`${t('level', { n: id })}: ${label} — ${status}`}
            onClick={() => onSelect(id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect(id)
              }
            }}
          >
            <ellipse cx={0} cy={6} rx={100} ry={22} fill="#3b2414" opacity={0.12} />
            {isCurrent && (
              <ellipse cx={0} cy={2} rx={104} ry={26} fill="none" stroke="#d97732" strokeWidth={6} className="animate-[pulse-ring_1.8s_ease-out_infinite]" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
            )}
            <motion.g
              whileHover={{ scale: unlocked ? 1.06 : 1.02 }}
              whileTap={{ scale: 0.97 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            >
              <g transform={`scale(${scale})`} filter={unlocked ? undefined : 'url(#locked)'}>
                <Building id={id} />
              </g>
            </motion.g>

            {/* label */}
            <g transform="translate(0 46)">
              <rect x={-lw / 2} y={-lh / 2} width={lw} height={lh} rx={21} fill={done ? '#526b45' : unlocked ? '#fff4df' : '#e9dcc3'} stroke="#3b2414" strokeWidth={3} />
              <circle cx={-lw / 2 + 23} cy={0} r={15} fill={done ? '#e8b85b' : unlocked ? '#d97732' : '#b9a27f'} stroke="#3b2414" strokeWidth={2.5} />
              <text x={-lw / 2 + 23} y={6} textAnchor="middle" fontSize={17} fontWeight={900} fill="#3b2414" fontFamily="Nunito Variable, sans-serif">
                {id}
              </text>
              {lines.map((line, li) => (
                <text
                  key={li}
                  x={-lw / 2 + 46}
                  y={lines.length === 1 ? 7 : li === 0 ? -5 : 17}
                  fontSize={lines.length === 1 ? 20 : 18}
                  fontWeight={900}
                  fill={done ? '#fff4df' : '#3b2414'}
                  fontFamily="Nunito Variable, sans-serif"
                >
                  {line}
                </text>
              ))}
            </g>

            {done && (
              <g transform={`translate(0 ${46 + lh / 2 + 24})`}>
                {[0, 1, 2].map((s) => (
                  <text key={s} x={(s - 1) * 28} y={0} textAnchor="middle" fontSize={24} opacity={s < (stars[id] ?? 0) ? 1 : 0.25}>
                    ⭐
                  </text>
                ))}
              </g>
            )}

            {done && (
              <g transform="translate(82 -112)">
                <circle r={22} fill="#526b45" stroke="#3b2414" strokeWidth={3} />
                <path d="M-10 0 L-3 8 L11 -8" stroke="#fff4df" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
            {!unlocked && (
              <g transform="translate(0 -62)">
                <circle r={28} fill="#fff4df" stroke="#3b2414" strokeWidth={3} />
                <rect x={-12} y={-4} width={24} height={20} rx={4} fill="#754c24" stroke="#3b2414" strokeWidth={2.5} />
                <path d="M-7 -4 V-11 A7 7 0 0 1 7 -11 V-4" stroke="#3b2414" strokeWidth={4} fill="none" />
              </g>
            )}
            {isCurrent && (
              <motion.g animate={{ y: [0, -14, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}>
                <Turkey x={-44} y={markerY} width={88} height={97} mood="happy" gear={level.gear === 'sunglasses' ? 'none' : level.gear} />
              </motion.g>
            )}
          </g>
        )
      })}
    </svg>
  )
}
