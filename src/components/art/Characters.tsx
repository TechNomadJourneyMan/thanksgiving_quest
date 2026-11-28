import type { SVGProps } from 'react'
import type { TurkeyMood } from '../../content/levels'
import { Face } from './Face'

const INK = '#3b2414'

type ArtProps = { className?: string; mood?: TurkeyMood }

export function Pumpkin({ className, mood = 'happy' }: ArtProps) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <path d="M100 52 C 96 34, 104 22, 116 18" stroke="#526b45" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M112 30 C 130 16, 150 26, 148 40 C 134 44, 120 40, 112 30 Z" fill="#8fa776" stroke={INK} strokeWidth={2.5} />
      <g stroke={INK} strokeWidth={3}>
        <ellipse cx={58} cy={118} rx={40} ry={62} fill="#c4621f" />
        <ellipse cx={142} cy={118} rx={40} ry={62} fill="#c4621f" />
        <ellipse cx={80} cy={116} rx={36} ry={66} fill="#d97732" />
        <ellipse cx={120} cy={116} rx={36} ry={66} fill="#d97732" />
        <ellipse cx={100} cy={116} rx={30} ry={68} fill="#e8893e" />
      </g>
      <ellipse cx={86} cy={84} rx={8} ry={16} fill="#fff" opacity={0.22} />
      <Face cx={100} cy={108} gap={20} r={11} mood={mood} skin="#e8893e" mouth={{ y: 140, w: 34 }} />
    </svg>
  )
}

export function Pie({ className, mood = 'happy' }: ArtProps) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <ellipse cx={100} cy={160} rx={86} ry={18} fill="#3b2414" opacity={0.15} />
      {/* tin + crust */}
      <path d="M20 112 L32 150 Q100 176 168 150 L180 112 Z" fill="#c9a46a" stroke={INK} strokeWidth={3} />
      <ellipse cx={100} cy={112} rx={82} ry={34} fill="#e8b85b" stroke={INK} strokeWidth={3} />
      <g fill="#f6d995" stroke={INK} strokeWidth={2}>
        {Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2
          return <circle key={i} cx={100 + Math.cos(a) * 76} cy={112 + Math.sin(a) * 30} r={7} />
        })}
      </g>
      <ellipse cx={100} cy={112} rx={66} ry={24} fill="#d97732" stroke={INK} strokeWidth={2.5} />
      <ellipse cx={80} cy={104} rx={18} ry={5} fill="#fff" opacity={0.25} />
      {/* whipped cream */}
      <path d="M86 92 C 82 80, 94 70, 100 76 C 104 66, 120 72, 114 84 C 122 88, 116 98, 106 96 C 100 102, 88 100, 86 92 Z" fill="#fff4df" stroke={INK} strokeWidth={2.5} />
      <g transform="translate(0 -6)">
        <Face cx={100} cy={118} gap={22} r={9} mood={mood} skin="#d97732" mouth={{ y: 128, w: 22 }} />
      </g>
    </svg>
  )
}

export function Chicken({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <g stroke={INK} strokeWidth={2.5}>
        <path d="M30 70 C 12 58, 16 40, 26 36 C 28 48, 34 54, 40 56 Z" fill="#fbecd0" />
        <ellipse cx={60} cy={74} rx={30} ry={26} fill="#fffaf0" />
        <circle cx={76} cy={44} r={16} fill="#fffaf0" />
        <path d="M68 30 C 66 20, 74 20, 74 26 C 76 18, 84 20, 82 28 C 88 26, 88 34, 82 34 Z" fill="#c2453d" />
        <path d="M90 44 L102 48 L90 52 Z" fill="#e8b85b" />
        <path d="M88 54 C 92 60, 86 64, 84 58 Z" fill="#c2453d" />
        <path d="M54 98 L52 110 M66 98 L68 110" stroke="#c98a2a" strokeWidth={4} strokeLinecap="round" />
      </g>
      <circle cx={80} cy={42} r={3.2} fill={INK} />
      <path d="M46 74 q10 8 20 0" stroke="#d9c3a0" strokeWidth={3} fill="none" />
    </svg>
  )
}

export function Duck({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <g stroke={INK} strokeWidth={2.5}>
        <path d="M22 72 C 18 60, 24 54, 32 60 Z" fill="#f6d995" />
        <ellipse cx={58} cy={78} rx={34} ry={22} fill="#f6d995" />
        <circle cx={78} cy={46} r={17} fill="#f6d995" />
        <path d="M92 46 C 104 44, 110 50, 108 54 C 100 56, 94 54, 90 52 Z" fill="#e8893e" />
        <path d="M50 98 l-6 12 h12 Z M68 98 l-4 12 h12 Z" fill="#e8893e" strokeWidth={2} />
      </g>
      <circle cx={82} cy={42} r={3.2} fill={INK} />
      <path d="M44 76 q12 10 26 0" stroke="#e8b85b" strokeWidth={3} fill="none" />
    </svg>
  )
}

export function Goose({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <g stroke={INK} strokeWidth={2.5}>
        <ellipse cx={52} cy={84} rx={34} ry={20} fill="#d9d4c7" />
        <path d="M70 76 C 74 56, 70 40, 76 26 C 80 16, 94 16, 96 26 C 98 34, 88 36, 86 44 C 84 56, 86 66, 82 80 Z" fill="#ecE7dc" />
        <path d="M95 24 L110 28 L96 32 Z" fill="#e8893e" />
        <path d="M44 102 l-5 10 h11 Z M60 102 l-3 10 h11 Z" fill="#e8893e" strokeWidth={2} />
      </g>
      <circle cx={88} cy={24} r={3} fill={INK} />
      <path d="M32 82 q14 10 30 0" stroke="#a9a397" strokeWidth={3} fill="none" />
    </svg>
  )
}

export function Pigeon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <g stroke={INK} strokeWidth={2.5}>
        <path d="M24 80 L8 88 L26 92 Z" fill="#8c95a0" />
        <ellipse cx={56} cy={80} rx={32} ry={22} fill="#a9b2bd" />
        <circle cx={78} cy={52} r={15} fill="#9aa3ae" />
        <path d="M70 64 C 74 74, 86 72, 88 62" fill="#7f9a8f" />
        <path d="M92 52 L102 55 L92 58 Z" fill="#3b2414" />
        <path d="M52 100 L50 110 M64 100 L66 110" stroke="#c2453d" strokeWidth={4} strokeLinecap="round" />
      </g>
      <circle cx={81} cy={49} r={3.5} fill="#e8893e" stroke={INK} strokeWidth={1.5} />
      <path d="M40 78 q12 8 24 0" stroke="#7d8692" strokeWidth={3} fill="none" />
    </svg>
  )
}

export function Peacock({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <g stroke={INK} strokeWidth={2}>
        {[-40, -20, 0, 20, 40].map((a) => (
          <g key={a} transform={`rotate(${a - 90} 50 84)`}>
            <path d="M50 84 C 30 80, 18 80, 6 84 C 18 88, 30 88, 50 84 Z" fill="#3e7c6a" />
            <ellipse cx={14} cy={84} rx={7} ry={5} fill="#e8b85b" />
            <ellipse cx={14} cy={84} rx={3} ry={2.4} fill="#2c4f7a" />
          </g>
        ))}
        <ellipse cx={56} cy={86} rx={20} ry={18} fill="#2f6f8f" />
        <path d="M64 76 C 66 60, 64 50, 70 40 C 76 34, 84 38, 82 46 C 80 54, 74 60, 72 76 Z" fill="#2f6f8f" />
        <path d="M82 42 L92 45 L82 48 Z" fill="#e8b85b" />
        <path d="M72 36 L68 24 M76 34 L76 22 M80 36 L84 25" stroke={INK} strokeWidth={1.5} />
        <circle cx={68} cy={23} r={2.5} fill="#2f6f8f" />
        <circle cx={76} cy={21} r={2.5} fill="#2f6f8f" />
        <circle cx={85} cy={24} r={2.5} fill="#2f6f8f" />
        <path d="M52 102 L50 112 M62 102 L64 112" stroke="#8a7a66" strokeWidth={3.5} strokeLinecap="round" />
      </g>
      <circle cx={76} cy={42} r={2.6} fill={INK} />
    </svg>
  )
}

export function Squirrel({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <g stroke={INK} strokeWidth={2.5}>
        <path d="M30 80 C 6 76, 4 40, 22 26 C 34 18, 44 30, 36 40 C 26 50, 32 64, 40 70 Z" fill="#b25d22" />
        <ellipse cx={54} cy={70} rx={18} ry={20} fill="#c4621f" />
        <circle cx={62} cy={44} r={14} fill="#c4621f" />
        <path d="M54 34 L52 22 L62 30 Z M66 32 L72 22 L74 34 Z" fill="#c4621f" />
        <ellipse cx={58} cy={76} rx={9} ry={11} fill="#f6d995" />
        <ellipse cx={66} cy={62} rx={7} ry={6} fill="#754c24" />
      </g>
      <circle cx={67} cy={42} r={3} fill={INK} />
      <circle cx={76} cy={46} r={2} fill={INK} />
    </svg>
  )
}

export function Leaf({ color = '#d97732', className, ...rest }: { color?: string; className?: string } & Omit<SVGProps<SVGSVGElement>, 'color' | 'children'>) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden {...rest}>
      <path
        d="M20 2 L23 10 L30 7 L28 15 L37 16 L30 22 L34 28 L25 27 L22 36 L20 30 L18 36 L15 27 L6 28 L10 22 L3 16 L12 15 L10 7 L17 10 Z"
        fill={color}
        stroke="#3b2414"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <path d="M20 12 L20 38" stroke="#3b2414" strokeWidth={1.5} />
    </svg>
  )
}
