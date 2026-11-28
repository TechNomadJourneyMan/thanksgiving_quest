import type { Meme, MemeArt } from '../content/memes'
import { useT } from '../i18n/useT'
import { Turkey } from './art/Turkey'
import { Pie, Pumpkin } from './art/Characters'

const STICKER_SPOTS = [
  { left: '8%', top: '14%', rotate: -14 },
  { right: '8%', top: '18%', rotate: 12 },
  { left: '12%', bottom: '10%', rotate: 8 },
  { right: '10%', bottom: '12%', rotate: -10 },
]

function ArtPanel({ art, compact = false }: { art: MemeArt; compact?: boolean }) {
  const cls = compact ? 'h-24' : 'h-36'
  return (
    <div className="relative w-full overflow-hidden" style={{ background: art.bg }}>
      <div
        className="absolute inset-0 opacity-30"
        style={{ backgroundImage: 'radial-gradient(circle at 50% 120%, rgba(255,255,255,.8), transparent 60%)' }}
      />
      <div className={`relative flex justify-center ${compact ? 'pt-2' : 'pt-3'}`}>
        {art.char === 'turkey' && <Turkey mood={art.mood} gear={art.gear} className={cls} />}
        {art.char === 'pumpkin' && <Pumpkin mood={art.mood} className={cls} />}
        {art.char === 'pie' && <Pie mood={art.mood} className={cls} />}
      </div>
      {art.stickers?.map((s, i) => {
        const spot = STICKER_SPOTS[i % STICKER_SPOTS.length]
        const { rotate, ...pos } = spot
        return (
          <span key={i} className={`absolute ${compact ? 'text-xl' : 'text-3xl'} drop-shadow`} style={{ ...pos, transform: `rotate(${rotate}deg)` }}>
            {s}
          </span>
        )
      })}
    </div>
  )
}

export function MemeCard({ meme, className = '' }: { meme: Meme; className?: string }) {
  const { tx } = useT()
  if (meme.format === 'duo' && meme.art2) {
    return (
      <figure className={`overflow-hidden rounded-2xl border-[3px] border-ink bg-ink ${className}`} style={{ boxShadow: '0 14px 30px -12px rgb(59 36 20 / .6)' }}>
        <div className="grid grid-cols-[1fr_1fr] gap-[3px]">
          <div className="bg-cream flex flex-col">
            <div className="px-2 py-2 text-[13px] font-extrabold leading-tight text-ink min-h-[3.2em]">{meme.top && tx(meme.top)}</div>
            <ArtPanel art={meme.art} compact />
          </div>
          <div className="bg-cream flex flex-col">
            <div className="px-2 py-2 text-[13px] font-extrabold leading-tight text-ink min-h-[3.2em]">{meme.top2 && tx(meme.top2)}</div>
            <ArtPanel art={meme.art2} compact />
          </div>
        </div>
        <figcaption className="sr-only">
          {meme.top && tx(meme.top)} {meme.top2 && tx(meme.top2)}
        </figcaption>
      </figure>
    )
  }
  return (
    <figure
      className={`relative overflow-hidden rounded-2xl border-[3px] border-ink ${className}`}
      style={{ boxShadow: '0 14px 30px -12px rgb(59 36 20 / .6)', background: meme.art.bg }}
    >
      {meme.top && <div className="meme-text relative z-10 text-center px-3 pt-3 text-[19px]">{tx(meme.top)}</div>}
      <ArtPanel art={meme.art} />
      {meme.bottom && <div className="meme-text relative z-10 text-center px-3 pb-3 -mt-1 text-[19px]">{tx(meme.bottom)}</div>}
      <figcaption className="sr-only">
        {meme.top && tx(meme.top)} — {meme.bottom && tx(meme.bottom)}
      </figcaption>
    </figure>
  )
}
