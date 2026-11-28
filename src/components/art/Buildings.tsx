import type { LevelId } from '../../game/types'

const INK = '#3b2414'
const S = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const }

/** Map illustrations. Each is drawn with its base at (0,0), about 170 wide and 150 tall. */
export function Building({ id }: { id: LevelId }) {
  switch (id) {
    case 1:
      return <AutumnTown />
    case 2:
      return <Farm />
    case 3:
      return <Kitchen />
    case 4:
      return <Museum />
    case 5:
      return <Garden />
    case 6:
      return <Factory />
    case 7:
      return <Castle />
  }
}

function Ground({ w = 90, color = '#8fa776' }: { w?: number; color?: string }) {
  return <ellipse cx={0} cy={0} rx={w} ry={16} fill={color} stroke={INK} strokeWidth={3} />
}

export function TreeArt({ x = 0, y = 0, s = 1, color = '#d97732' }: { x?: number; y?: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 0 L-3 -26 L3 -26 L4 0 Z" fill="#754c24" {...S} strokeWidth={2.5} />
      <circle cx={0} cy={-40} r={22} fill={color} {...S} strokeWidth={2.5} />
      <circle cx={-12} cy={-30} r={13} fill={color} {...S} strokeWidth={2.5} />
      <circle cx={13} cy={-31} r={12} fill={color} {...S} strokeWidth={2.5} />
      <circle cx={-6} cy={-48} r={6} fill="#fff" opacity={0.2} />
    </g>
  )
}

export function PineArt({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-3 0 L-3 -10 L3 -10 L3 0 Z" fill="#754c24" {...S} strokeWidth={2} />
      <path d="M0 -60 L18 -28 L10 -28 L22 -10 L-22 -10 L-10 -28 L-18 -28 Z" fill="#526b45" {...S} strokeWidth={2.5} />
    </g>
  )
}

export function PumpkinArt({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -18 q2 -8 6 -9" stroke="#526b45" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <ellipse cx={-6} cy={-8} rx={9} ry={9} fill="#c4621f" {...S} strokeWidth={2} />
      <ellipse cx={6} cy={-8} rx={9} ry={9} fill="#c4621f" {...S} strokeWidth={2} />
      <ellipse cx={0} cy={-8} rx={8} ry={10} fill="#d97732" {...S} strokeWidth={2} />
    </g>
  )
}

export function HayArt({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-18} y={-20} width={36} height={20} rx={4} fill="#e8b85b" {...S} strokeWidth={2.5} />
      <path d="M-18 -12 H18 M-10 -20 v20 M8 -20 v20" stroke="#b8862f" strokeWidth={2} />
    </g>
  )
}

function House({ x, y, w, h, wall, roof }: { x: number; y: number; w: number; h: number; wall: string; roof: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} fill={wall} {...S} />
      <path d={`M${-w / 2 - 8} ${-h} L0 ${-h - w * 0.55} L${w / 2 + 8} ${-h} Z`} fill={roof} {...S} />
      <rect x={-7} y={-22} width={14} height={22} rx={2} fill="#754c24" {...S} strokeWidth={2.5} />
      <rect x={-w / 2 + 6} y={-h + 10} width={12} height={12} rx={2} fill="#f6d995" {...S} strokeWidth={2} />
      <rect x={w / 2 - 18} y={-h + 10} width={12} height={12} rx={2} fill="#f6d995" {...S} strokeWidth={2} />
    </g>
  )
}

function AutumnTown() {
  return (
    <g>
      <Ground w={88} />
      <TreeArt x={-66} y={-2} s={0.8} color="#e8b85b" />
      <House x={-24} y={0} w={56} h={46} wall="#fff4df" roof="#873f3f" />
      <House x={36} y={2} w={48} h={40} wall="#f6d995" roof="#d97732" />
      <path d="M-30 -86 L-30 -100 L-22 -100 L-22 -80" fill="#754c24" {...S} strokeWidth={2.5} />
      <circle className="smoke-puff" cx={-26} cy={-108} r={6} fill="#fff4df" opacity={0.8} />
      <PumpkinArt x={8} y={4} s={0.8} />
      <PumpkinArt x={68} y={6} s={0.7} />
      <TreeArt x={74} y={0} s={0.55} color="#873f3f" />
    </g>
  )
}

function Farm() {
  return (
    <g>
      <Ground w={92} color="#a7b46a" />
      {/* silo */}
      <rect x={34} y={-92} width={30} height={92} fill="#d9c3a0" {...S} />
      <path d="M34 -92 Q49 -116 64 -92 Z" fill="#873f3f" {...S} />
      <path d="M34 -60 H64 M34 -30 H64" stroke={INK} strokeWidth={2} />
      {/* barn */}
      <path d="M-60 0 L-60 -56 L-30 -84 L0 -56 L0 0 Z" fill="#a8383c" {...S} />
      <path d="M-66 -54 L-30 -90 L6 -54" fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
      <rect x={-44} y={-34} width={28} height={34} fill="#fff4df" {...S} strokeWidth={2.5} />
      <path d="M-44 -34 L-16 0 M-16 -34 L-44 0" stroke={INK} strokeWidth={2.5} />
      <rect x={-38} y={-66} width={16} height={12} fill="#f6d995" {...S} strokeWidth={2} />
      {/* fence */}
      <g stroke={INK} strokeWidth={2.5} fill="#fff4df">
        <rect x={-92} y={-20} width={6} height={22} />
        <rect x={-78} y={-20} width={6} height={22} />
        <path d="M-94 -14 H-70 M-94 -6 H-70" />
      </g>
      <HayArt x={76} y={6} s={0.75} />
    </g>
  )
}

function Kitchen() {
  return (
    <g>
      <Ground w={86} color="#c9b27a" />
      <rect x={-58} y={-64} width={116} height={64} fill="#fff4df" {...S} />
      <path d="M-70 -64 L0 -112 L70 -64 Z" fill="#754c24" {...S} />
      <rect x={28} y={-112} width={18} height={34} fill="#873f3f" {...S} />
      <circle className="smoke-puff" cx={37} cy={-122} r={8} fill="#fff4df" opacity={0.85} />
      <circle className="smoke-puff" cx={42} cy={-130} r={6} fill="#fff4df" opacity={0.7} style={{ animationDelay: '1.2s' }} />
      <rect x={-46} y={-50} width={30} height={26} rx={3} fill="#f6d995" {...S} strokeWidth={2.5} />
      <path d="M-31 -50 V-24 M-46 -37 H-16" stroke={INK} strokeWidth={2} />
      <rect x={4} y={-40} width={22} height={40} rx={2} fill="#754c24" {...S} strokeWidth={2.5} />
      {/* pie sign */}
      <g transform="translate(-2 -88)">
        <ellipse cx={0} cy={0} rx={22} ry={9} fill="#e8b85b" {...S} strokeWidth={2.5} />
        <ellipse cx={0} cy={0} rx={15} ry={5.5} fill="#d97732" stroke={INK} strokeWidth={2} />
      </g>
    </g>
  )
}

function Museum() {
  return (
    <g>
      <Ground w={92} color="#b7b09a" />
      <rect x={-72} y={-14} width={144} height={14} fill="#e7dcc6" {...S} />
      <rect x={-64} y={-26} width={128} height={12} fill="#e7dcc6" {...S} />
      {[-48, -20, 8, 36].map((x) => (
        <g key={x}>
          <rect x={x} y={-86} width={14} height={60} fill="#fff4df" {...S} strokeWidth={2.5} />
          <path d={`M${x + 5} -82 V-30 M${x + 9} -82 V-30`} stroke="#d9c3a0" strokeWidth={1.5} />
        </g>
      ))}
      <rect x={-68} y={-96} width={136} height={12} fill="#e7dcc6" {...S} />
      <path d="M-74 -96 L0 -136 L74 -96 Z" fill="#e7dcc6" {...S} />
      {/* clock */}
      <circle cx={0} cy={-110} r={13} fill="#fff4df" {...S} strokeWidth={2.5} />
      <path d="M0 -110 V-119 M0 -110 L6 -106" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  )
}

function Garden() {
  return (
    <g>
      <Ground w={90} color="#8fa776" />
      <path d="M-10 0 C -6 -30, -14 -50, -6 -70 L 8 -70 C 14 -50, 8 -30, 12 0 Z" fill="#754c24" {...S} />
      <path d="M0 -60 C -20 -70, -30 -78, -40 -74 M4 -64 C 24 -76, 34 -80, 44 -76" stroke="#754c24" strokeWidth={6} fill="none" strokeLinecap="round" />
      {[
        [-50, -96, 26, '#e8b85b'],
        [-20, -118, 30, '#d97732'],
        [20, -116, 30, '#e8b85b'],
        [50, -94, 24, '#873f3f'],
        [0, -92, 28, '#d97732'],
      ].map(([x, y, r, c], i) => (
        <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={c as string} {...S} strokeWidth={2.5} />
      ))}
      <path d="M-14 -126 q6 -6 12 0" stroke="#fff" strokeWidth={3} fill="none" opacity={0.4} />
      {/* bench */}
      <g transform="translate(-60 0)">
        <rect x={-18} y={-16} width={36} height={6} fill="#a8744a" {...S} strokeWidth={2} />
        <path d="M-14 -10 V0 M14 -10 V0" stroke={INK} strokeWidth={3} />
      </g>
      <g fill="#c2453d" stroke={INK} strokeWidth={1.5}>
        <circle cx={46} cy={-6} r={4} />
        <circle cx={58} cy={-4} r={4} />
        <circle cx={70} cy={-8} r={4} />
      </g>
    </g>
  )
}

function Factory() {
  return (
    <g>
      <Ground w={92} color="#c9a46a" />
      <rect x={-70} y={-58} width={120} height={58} fill="#d9c3a0" {...S} />
      <path d="M-70 -58 L-70 -80 L-40 -58 L-40 -80 L-10 -58 L-10 -80 L20 -58 L20 -80 L50 -58" fill="#873f3f" {...S} />
      <rect x={48} y={-118} width={20} height={118} fill="#754c24" {...S} />
      <path d="M48 -100 H68 M48 -84 H68" stroke="#e8b85b" strokeWidth={3} />
      <text x={58} y={-128} textAnchor="middle" fontSize={22} className="smoke-puff">😂</text>
      <text x={70} y={-142} textAnchor="middle" fontSize={16} className="smoke-puff" style={{ animationDelay: '1.3s' }}>🦃</text>
      {[-58, -28, 2].map((x) => (
        <rect key={x} x={x} y={-44} width={20} height={16} rx={2} fill="#f6d995" {...S} strokeWidth={2} />
      ))}
      <rect x={-20} y={-24} width={30} height={24} fill="#754c24" {...S} strokeWidth={2.5} />
      <path d="M-20 -16 H10 M-20 -8 H10" stroke="#a8744a" strokeWidth={2} />
    </g>
  )
}

function Castle() {
  return (
    <g>
      <Ground w={96} color="#9db58a" />
      <rect x={-58} y={-80} width={116} height={80} fill="#e7dcc6" {...S} />
      <path d="M-58 -80 v-10 h14 v10 h14 v-10 h14 v10 h14 v-10 h14 v10 h14 v-10 h14 v10 h14 v-10 h0" fill="#e7dcc6" {...S} />
      {[-70, 70].map((x) => (
        <g key={x}>
          <rect x={x - 16} y={-122} width={32} height={122} fill="#f6e3c0" {...S} />
          <path d={`M${x - 22} -122 L${x} -160 L${x + 22} -122 Z`} fill="#873f3f" {...S} />
          <path d={`M${x} -160 V-178`} stroke={INK} strokeWidth={2.5} />
          <path d={`M${x} -178 L${x + 16} -172 L${x} -166 Z`} fill="#d97732" stroke={INK} strokeWidth={2} />
          <rect x={x - 5} y={-104} width={10} height={16} rx={5} fill="#754c24" {...S} strokeWidth={2} />
        </g>
      ))}
      <rect x={-20} y={-130} width={40} height={50} fill="#f6e3c0" {...S} />
      <path d="M-26 -130 L0 -162 L26 -130 Z" fill="#d97732" {...S} />
      <path d="M0 -162 V-182" stroke={INK} strokeWidth={2.5} />
      <path d="M0 -182 L18 -176 L0 -170 Z" fill="#e8b85b" stroke={INK} strokeWidth={2} />
      <path d="M-16 0 V-26 Q0 -44 16 -26 V0 Z" fill="#754c24" {...S} />
      <circle cx={0} cy={-108} r={8} fill="#e8b85b" {...S} strokeWidth={2} />
    </g>
  )
}
