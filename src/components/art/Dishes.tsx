import type { SVGProps } from 'react'
const INK = '#3b2414'

export type DishId = 'turkey' | 'mashed' | 'cranberry' | 'stuffing' | 'greenbean' | 'pie' | 'pizza' | 'sushi' | 'taco'

function Plate() {
  return <ellipse cx={50} cy={70} rx={44} ry={16} fill="#fffaf0" stroke={INK} strokeWidth={2.5} />
}

export function Dish({ id, className, ...rest }: { id: DishId; className?: string } & Omit<SVGProps<SVGSVGElement>, 'id' | 'children'>) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden {...rest}>
      {renderDish(id)}
    </svg>
  )
}

function renderDish(id: DishId) {
  switch (id) {
    case 'turkey':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <Plate />
          <path d="M18 64 C 14 38, 40 24, 56 30 C 74 34, 86 50, 82 64 Z" fill="#b8742f" />
          <path d="M30 44 C 38 36, 52 34, 60 38" stroke="#e8b85b" strokeWidth={3} fill="none" opacity={0.7} />
          <path d="M74 44 L88 30" stroke="#b8742f" strokeWidth={9} strokeLinecap="round" />
          <path d="M20 46 L8 34" stroke="#b8742f" strokeWidth={9} strokeLinecap="round" />
          <circle cx={89} cy={28} r={5} fill="#fffaf0" />
          <circle cx={7} cy={32} r={5} fill="#fffaf0" />
          <circle cx={30} cy={66} r={3} fill="#526b45" />
          <circle cx={70} cy={66} r={3} fill="#526b45" />
        </g>
      )
    case 'mashed':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <path d="M14 56 Q50 92 86 56 Z" fill="#d9c3a0" />
          <path d="M18 56 C 18 36, 32 30, 50 30 C 68 30, 82 36, 82 56 Z" fill="#fff4df" />
          <path d="M36 40 q14 -10 28 0" fill="none" stroke="#e8d7b4" strokeWidth={3} />
          <rect x={42} y={24} width={16} height={11} rx={2} fill="#f6d995" transform="rotate(-8 50 30)" />
          <path d="M44 46 q6 6 0 12" stroke="#b8742f" strokeWidth={3} fill="none" />
        </g>
      )
    case 'cranberry':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <Plate />
          <rect x={28} y={26} width={44} height={42} rx={8} fill="#a3293a" />
          <ellipse cx={50} cy={27} rx={22} ry={6} fill="#c2453d" />
          <path d="M28 38 H72 M28 48 H72 M28 58 H72" stroke="#7f1f2c" strokeWidth={2} />
          <ellipse cx={40} cy={44} rx={4} ry={9} fill="#fff" opacity={0.25} stroke="none" />
        </g>
      )
    case 'stuffing':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <path d="M12 54 Q50 94 88 54 Z" fill="#754c24" />
          <path d="M16 54 C 18 36, 34 30, 50 30 C 66 30, 82 36, 84 54 Z" fill="#c9a46a" />
          <g strokeWidth={1.5}>
            <rect x={30} y={38} width={10} height={9} rx={2} fill="#e8b85b" transform="rotate(12 35 42)" />
            <rect x={48} y={34} width={10} height={9} rx={2} fill="#d9a54a" transform="rotate(-10 53 38)" />
            <rect x={60} y={42} width={10} height={9} rx={2} fill="#e8b85b" transform="rotate(20 65 46)" />
            <rect x={40} y={46} width={9} height={8} rx={2} fill="#b8742f" />
          </g>
          <circle cx={28} cy={50} r={2.5} fill="#526b45" stroke="none" />
          <circle cx={58} cy={52} r={2.5} fill="#526b45" stroke="none" />
          <circle cx={72} cy={52} r={2.5} fill="#526b45" stroke="none" />
        </g>
      )
    case 'greenbean':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <rect x={10} y={40} width={80} height={34} rx={10} fill="#fffaf0" />
          <rect x={16} y={36} width={68} height={26} rx={8} fill="#7f9a5a" />
          <g stroke="#3c5132" strokeWidth={3} strokeLinecap="round">
            <path d="M22 50 L40 44 M34 56 L54 48 M50 54 L70 46 M62 58 L78 50" />
          </g>
          <g fill="#e8b85b" strokeWidth={1.5}>
            <ellipse cx={30} cy={42} rx={6} ry={3} />
            <ellipse cx={48} cy={40} rx={6} ry={3} />
            <ellipse cx={66} cy={42} rx={6} ry={3} />
            <ellipse cx={58} cy={54} rx={5} ry={2.5} />
          </g>
        </g>
      )
    case 'pie':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <path d="M10 58 L16 72 Q50 84 84 72 L90 58 Z" fill="#c9a46a" />
          <ellipse cx={50} cy={58} rx={40} ry={16} fill="#e8b85b" />
          <ellipse cx={50} cy={58} rx={32} ry={11} fill="#d97732" />
          <path d="M44 50 C 42 42, 50 38, 52 44 C 58 40, 62 48, 56 52 C 52 56, 46 54, 44 50 Z" fill="#fff4df" strokeWidth={2} />
        </g>
      )
    case 'pizza':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <path d="M16 26 Q50 12 84 26 L50 90 Z" fill="#f6d995" />
          <path d="M16 26 Q50 12 84 26 L80 34 Q50 22 20 34 Z" fill="#c9a46a" />
          <circle cx={42} cy={44} r={6} fill="#c2453d" />
          <circle cx={58} cy={52} r={6} fill="#c2453d" />
          <circle cx={50} cy={68} r={5} fill="#c2453d" />
        </g>
      )
    case 'sushi':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <Plate />
          <rect x={18} y={36} width={28} height={28} rx={6} fill="#2c3a2c" />
          <circle cx={32} cy={50} r={10} fill="#fffaf0" />
          <circle cx={32} cy={50} r={5} fill="#e8893e" />
          <path d="M54 58 C 54 44, 86 44, 86 58 Z" fill="#fffaf0" />
          <path d="M52 50 C 60 40, 82 40, 88 50 C 80 46, 60 46, 52 50 Z" fill="#f2a15f" />
          <path d="M60 46 l4 4 M70 44 l4 4 M80 46 l3 3" stroke="#fff" strokeWidth={2} />
        </g>
      )
    case 'taco':
      return (
        <g stroke={INK} strokeWidth={2.5}>
          <path d="M12 72 C 12 30, 88 30, 88 72 Z" fill="#e8b85b" />
          <path d="M20 66 C 24 46, 40 40, 50 40 C 60 40, 76 46, 80 66" fill="none" stroke="#7f9a5a" strokeWidth={7} />
          <circle cx={36} cy={52} r={4} fill="#c2453d" />
          <circle cx={62} cy={50} r={4} fill="#c2453d" />
          <path d="M30 60 h40" stroke="#754c24" strokeWidth={5} />
        </g>
      )
  }
}
