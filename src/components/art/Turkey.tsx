import type { SVGProps } from 'react'
import type { TurkeyGear, TurkeyMood } from '../../content/levels'
import { Face } from './Face'

const INK = '#3b2414'
const FEATHERS = ['#873f3f', '#d97732', '#e8b85b', '#754c24', '#d97732', '#873f3f', '#e8b85b', '#754c24', '#d97732']
const TIPS = ['#6a2f2f', '#f2a15f', '#fff4df', '#4f3217', '#f2a15f', '#6a2f2f', '#fff4df', '#4f3217', '#f2a15f']

/** Gobbles — the original turkey mascot of the game. */
export function Turkey({
  mood = 'happy',
  gear = 'none',
  className,
  title,
  plain = false,
  ...rest
}: {
  mood?: TurkeyMood
  gear?: TurkeyGear
  className?: string
  title?: string
  /** Simpler bird without gear/blush (used in the find-the-turkey game). */
  plain?: boolean
} & Omit<SVGProps<SVGSVGElement>, 'children' | 'mood'>) {
  const head = '#e7c29a'
  const angles = [-72, -54, -36, -18, 0, 18, 36, 54, 72]
  return (
    <svg viewBox="0 0 200 220" className={className} {...rest} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {/* tail fan */}
      <g stroke={INK} strokeWidth={3}>
        {angles.map((a, i) => (
          <g key={a} transform={`rotate(${a} 100 132)`}>
            <path d="M100 132 C 76 112, 78 40, 100 26 C 122 40, 124 112, 100 132 Z" fill={FEATHERS[i]} />
            <path d="M100 30 C 90 38, 90 56, 100 62 C 110 56, 110 38, 100 30 Z" fill={TIPS[i]} strokeWidth={2} />
          </g>
        ))}
      </g>
      {/* legs */}
      <g stroke="#c98a2a" strokeWidth={6} strokeLinecap="round" fill="none">
        <path d="M86 182 L82 206" />
        <path d="M114 182 L118 206" />
        <path d="M82 206 l-9 5 M82 206 l1 8 M82 206 l9 4" strokeWidth={4.5} />
        <path d="M118 206 l-9 4 M118 206 l-1 8 M118 206 l9 5" strokeWidth={4.5} />
      </g>
      {/* body */}
      <ellipse cx={100} cy={142} rx={52} ry={48} fill="#8a5a33" stroke={INK} strokeWidth={3} />
      <ellipse cx={100} cy={154} rx={32} ry={30} fill="#a8744a" />
      <path d="M78 150 q8 6 16 0 M106 160 q8 6 16 0 M90 170 q8 6 16 0" stroke="#7a4d2a" strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* wings */}
      <path d="M50 130 C 34 150, 44 178, 70 176 C 62 160, 62 146, 50 130 Z" fill="#754c24" stroke={INK} strokeWidth={3} />
      <path d="M150 130 C 166 150, 156 178, 130 176 C 138 160, 138 146, 150 130 Z" fill="#754c24" stroke={INK} strokeWidth={3} />
      {/* scarf */}
      {gear === 'scarf' && !plain && (
        <g stroke={INK} strokeWidth={2.5}>
          <path d="M72 112 Q100 128 128 112 L130 124 Q100 140 70 124 Z" fill="#873f3f" />
          <path d="M84 118 l-4 10 M98 122 l-2 11 M112 120 l2 10" stroke="#e8b85b" strokeWidth={3} />
          <path d="M116 124 L124 158 L110 156 L106 126 Z" fill="#873f3f" />
        </g>
      )}
      {/* neck + head */}
      <path d="M86 118 C 84 100, 84 92, 88 82 L112 82 C 116 92, 116 100, 114 118 Z" fill={head} stroke={INK} strokeWidth={3} />
      <circle cx={100} cy={78} r={28} fill={head} stroke={INK} strokeWidth={3} />
      <Face cx={100} cy={74} gap={11} r={8} mood={mood} skin={head} />
      {/* beak */}
      <path d="M93 88 L107 88 L100 100 Z" fill="#e8b85b" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      {(mood === 'shocked' || mood === 'panic') && <path d="M95 96 L105 96 L100 103 Z" fill="#6a2f2f" />}
      {/* snood + wattle */}
      <path d="M101 86 C 92 86, 86 96, 88 108 C 90 114, 95 112, 94 106 C 93 98, 96 92, 101 90 Z" fill="#c2453d" stroke={INK} strokeWidth={2} />
      <path d="M104 98 C 112 102, 114 114, 108 120 C 102 122, 100 112, 102 104 Z" fill="#c2453d" stroke={INK} strokeWidth={2} />

      {!plain && <Gear gear={gear} />}
      {mood === 'sleepy' && (
        <g fill={INK} fontFamily="Nunito Variable, sans-serif" fontWeight={900}>
          <text x={136} y={52} fontSize={18}>z</text>
          <text x={150} y={36} fontSize={24}>z</text>
          <text x={168} y={18} fontSize={30}>Z</text>
        </g>
      )}
    </svg>
  )
}

function Gear({ gear }: { gear: TurkeyGear }) {
  switch (gear) {
    case 'chef':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <rect x={80} y={44} width={40} height={12} rx={3} fill="#fff" />
          <path d="M80 46 C 64 40, 68 16, 86 20 C 88 6, 112 6, 114 20 C 132 16, 136 40, 120 46 Z" fill="#fff" />
        </g>
      )
    case 'crown':
      return (
        <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
          <path d="M76 54 L80 26 L92 42 L100 20 L108 42 L120 26 L124 54 Z" fill="#e8b85b" />
          <circle cx={100} cy={46} r={4} fill="#873f3f" />
          <circle cx={86} cy={48} r={3} fill="#526b45" />
          <circle cx={114} cy={48} r={3} fill="#526b45" />
        </g>
      )
    case 'detective':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <ellipse cx={100} cy={52} rx={38} ry={8} fill="#754c24" />
          <path d="M78 52 C 78 28, 122 28, 122 52 Z" fill="#8a5a33" />
          <path d="M79 46 L121 46" stroke="#3b2414" strokeWidth={5} />
          <g transform="translate(150 150) rotate(-30)">
            <circle cx={0} cy={0} r={14} fill="#cfe0e4" fillOpacity={0.7} strokeWidth={4} />
            <path d="M0 14 L0 36" strokeWidth={6} strokeLinecap="round" />
          </g>
        </g>
      )
    case 'party':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <path d="M84 52 L100 10 L116 52 Z" fill="#526b45" />
          <path d="M90 38 L110 38 M94 26 L106 26" stroke="#e8b85b" strokeWidth={4} />
          <circle cx={100} cy={10} r={5} fill="#d97732" />
        </g>
      )
    case 'farmer':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <ellipse cx={100} cy={52} rx={46} ry={9} fill="#e8b85b" />
          <path d="M76 52 C 76 30, 124 30, 124 52 Z" fill="#f6d995" />
          <path d="M77 46 L123 46" stroke="#873f3f" strokeWidth={5} />
        </g>
      )
    default:
      return null
  }
}
