import type { TurkeyMood } from '../../content/levels'

const INK = '#3b2414'

/** Cartoon eyes + brows for any character. (cx, cy) is the point between the eyes. */
export function Face({
  cx,
  cy,
  gap = 11,
  r = 8,
  mood,
  skin,
  mouth,
}: {
  cx: number
  cy: number
  gap?: number
  r?: number
  mood: TurkeyMood
  skin: string
  /** Optional mouth drawn below the eyes (pumpkin/pie). */
  mouth?: { y: number; w: number }
}) {
  const L = cx - gap
  const R = cx + gap
  const big = mood === 'shocked' || mood === 'panic'
  const er = big ? r * 1.25 : r

  const eye = (x: number, side: -1 | 1) => {
    if (mood === 'sleepy' || (mood === 'wink' && side === 1)) {
      return <path key={side} d={`M${x - r} ${cy + 1} q${r} ${r * 0.9} ${r * 2} 0`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    }
    if (mood === 'love') {
      const s = r * 0.95
      return (
        <path
          key={side}
          d={`M${x} ${cy + s * 0.9} C ${x - s * 1.6} ${cy - s * 0.2}, ${x - s * 0.7} ${cy - s * 1.4}, ${x} ${cy - s * 0.4} C ${x + s * 0.7} ${cy - s * 1.4}, ${x + s * 1.6} ${cy - s * 0.2}, ${x} ${cy + s * 0.9} Z`}
          fill="#c2453d"
          stroke={INK}
          strokeWidth={2}
        />
      )
    }
    const pr = big ? r * 0.32 : r * 0.55
    const py = mood === 'sad' ? cy + r * 0.35 : cy + (mood === 'smug' ? r * 0.25 : 0)
    const px = x + (mood === 'smug' ? r * 0.3 : side * 0)
    return (
      <g key={side}>
        <circle cx={x} cy={cy} r={er} fill="#fff" stroke={INK} strokeWidth={2.5} />
        <circle cx={px} cy={py} r={pr} fill={INK} />
        <circle cx={px - pr * 0.35} cy={py - pr * 0.4} r={pr * 0.35} fill="#fff" />
        {mood === 'smug' && (
          <path d={`M${x - er - 1} ${cy} A ${er + 1} ${er + 1} 0 0 1 ${x + er + 1} ${cy} Z`} fill={skin} stroke={INK} strokeWidth={2.5} />
        )}
      </g>
    )
  }

  const brows = () => {
    const y = cy - er - 5
    switch (mood) {
      case 'sad':
      case 'panic':
        return (
          <g stroke={INK} strokeWidth={3} strokeLinecap="round">
            <path d={`M${L - r} ${y + 2} L${L + r * 0.6} ${y - 3}`} />
            <path d={`M${R + r} ${y + 2} L${R - r * 0.6} ${y - 3}`} />
          </g>
        )
      case 'shocked':
        return (
          <g stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none">
            <path d={`M${L - r} ${y - 2} q${r} -6 ${r * 2} 0`} />
            <path d={`M${R - r} ${y - 2} q${r} -6 ${r * 2} 0`} />
          </g>
        )
      case 'smug':
        return (
          <g stroke={INK} strokeWidth={3} strokeLinecap="round">
            <path d={`M${L - r} ${y + 3} L${L + r} ${y + 1}`} />
            <path d={`M${R - r} ${y - 2} L${R + r} ${y + 1}`} />
          </g>
        )
      default:
        return null
    }
  }

  const glasses =
    mood === 'cool' ? (
      <g>
        <rect x={L - r * 1.5} y={cy - r} width={r * 3} height={r * 2} rx={r * 0.8} fill={INK} />
        <rect x={R - r * 1.5} y={cy - r} width={r * 3} height={r * 2} rx={r * 0.8} fill={INK} />
        <path d={`M${L + r * 1.5} ${cy - r * 0.4} L${R - r * 1.5} ${cy - r * 0.4}`} stroke={INK} strokeWidth={3} />
        <path d={`M${L - r * 0.8} ${cy - r * 0.4} l${r * 0.8} ${r * 0.9}`} stroke="#fff" strokeWidth={2} opacity={0.6} strokeLinecap="round" />
        <path d={`M${R - r * 0.8} ${cy - r * 0.4} l${r * 0.8} ${r * 0.9}`} stroke="#fff" strokeWidth={2} opacity={0.6} strokeLinecap="round" />
      </g>
    ) : null

  const extras = (
    <>
      {mood === 'sad' && <path d={`M${R + r * 0.6} ${cy + r * 1.2} q-3 6 0 9 q3 -3 0 -9 Z`} fill="#7fb3c8" stroke={INK} strokeWidth={1.5} />}
      {mood === 'panic' && (
        <g fill="#9cc9da" stroke={INK} strokeWidth={1.5}>
          <path d={`M${R + r * 2.2} ${cy - r * 1.6} q-4 7 0 10 q4 -3 0 -10 Z`} />
          <path d={`M${L - r * 2.4} ${cy - r * 0.6} q-3 6 0 8 q3 -2 0 -8 Z`} />
        </g>
      )}
      {(mood === 'happy' || mood === 'love' || mood === 'wink') && (
        <g fill="#e98a7a" opacity={0.55}>
          <ellipse cx={L - r * 0.6} cy={cy + r * 1.7} rx={r * 0.8} ry={r * 0.45} />
          <ellipse cx={R + r * 0.6} cy={cy + r * 1.7} rx={r * 0.8} ry={r * 0.45} />
        </g>
      )}
    </>
  )

  let mouthEl = null
  if (mouth) {
    const { y, w } = mouth
    if (mood === 'shocked' || mood === 'panic') mouthEl = <ellipse cx={cx} cy={y + 3} rx={w * 0.22} ry={w * 0.28} fill={INK} />
    else if (mood === 'sad') mouthEl = <path d={`M${cx - w / 2} ${y + 6} q${w / 2} -10 ${w} 0`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    else if (mood === 'sleepy') mouthEl = <ellipse cx={cx} cy={y + 2} rx={w * 0.15} ry={w * 0.1} fill={INK} />
    else if (mood === 'smug' || mood === 'cool') mouthEl = <path d={`M${cx - w / 2} ${y + 2} q${w * 0.6} 8 ${w} -4`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    else mouthEl = <path d={`M${cx - w / 2} ${y} q${w / 2} ${w * 0.55} ${w} 0 Z`} fill={INK} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
  }

  return (
    <g>
      {mood !== 'cool' && eye(L, -1)}
      {mood !== 'cool' && eye(R, 1)}
      {glasses}
      {brows()}
      {extras}
      {mouthEl}
    </g>
  )
}
