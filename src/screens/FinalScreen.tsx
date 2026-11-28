import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Map as MapIcon, RotateCcw, Share2, Trophy } from 'lucide-react'
import { useGame, totalScore } from '../game/store'
import { useT } from '../i18n/useT'
import { useUI } from '../app/uiContext'
import { computeResult } from '../game/scoring'
import { LEVELS, levelMaxScore } from '../content/levels'
import { AnimatedNumber, ProgressBar, Stars } from '../components/ui/bits'
import { Turkey } from '../components/art/Turkey'
import { Leaf } from '../components/art/Characters'
import { MemeCard } from '../components/MemeCard'
import { getMeme } from '../content/memes'
import { ACHIEVEMENTS } from '../content/achievements'
import { FallingLeaves } from '../components/Overlays'
import { sfx } from '../game/sound'

export function FinalScreen() {
  const { state, dispatch } = useGame()
  const { t, tx } = useT()
  const ui = useUI()
  const res = computeResult(state)
  const total = totalScore(state)
  const [copied, setCopied] = useState(false)
  const name = state.playerName || t('defaultName')

  useEffect(() => {
    sfx.fanfare()
    const colors = ['#d97732', '#e8b85b', '#873f3f', '#526b45', '#fff4df']
    const end = Date.now() + 1600
    const frame = () => {
      confetti({ particleCount: 6, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors, disableForReducedMotion: true })
      confetti({ particleCount: 6, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors, disableForReducedMotion: true })
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
    dispatch({ type: 'seeMeme', id: 'dishes' })
  }, [dispatch])

  const share = async () => {
    const text = t('shareText', { title: tx(res.title.name), score: total, rank: res.rank })
    try {
      if (navigator.share) {
        await navigator.share({ text, title: 'Thanksgiving Quest' })
        return
      }
    } catch {
      /* user cancelled share sheet — fall back to copy */
    }
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  const meme = getMeme('dishes')!

  return (
    <div className="relative min-h-dvh overflow-hidden bg-gradient-to-b from-[#fde7bf] via-cream to-gold-light">
      <FallingLeaves count={18} />
      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <div className="text-center">
          <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }}>
            <Turkey mood="love" gear="crown" className="w-36 sm:w-44 mx-auto drop-shadow-xl" />
          </motion.div>
          <motion.h1
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 12 }}
            className="mt-2 font-black leading-[0.95] text-pumpkin text-[clamp(36px,7vw,72px)]"
            style={{ WebkitTextStroke: '2.5px #3b2414', paintOrder: 'stroke fill', textShadow: '0 5px 0 #3b2414' }}
          >
            {t('finalHeadline')}
          </motion.h1>
          <p className="mt-4 max-w-2xl mx-auto text-[17px] leading-relaxed text-ink/85 font-semibold">
            <span className="hand text-2xl text-burgundy mr-1">{name},</span> {t('finalSub')}
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <motion.section initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="card p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-4">
              <div className="grid place-items-center w-24 h-24 rounded-3xl bg-burgundy text-cream border-[3px] border-ink shrink-0" style={{ boxShadow: '0 6px 0 #3b2414' }}>
                <div className="text-5xl font-black leading-none">{res.rank}</div>
                <div className="text-[10px] font-bold opacity-80">{t('finalRank')}</div>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-brown">{t('yourTitle')}</div>
                <div className="text-2xl sm:text-3xl font-black leading-tight">
                  {res.title.emoji} {tx(res.title.name)}
                </div>
                <div className="text-brown-dark mt-1">{tx(res.title.line)}</div>
                <div className="mt-1 text-sm font-bold text-burgundy">{tx(res.rankName)}</div>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3 flex-wrap">
              <div>
                <div className="text-sm font-bold text-brown">{t('finalScore')}</div>
                <AnimatedNumber value={total} className="text-5xl font-black text-pumpkin-dark tabular-nums" />
              </div>
              <div className="text-sm text-brown font-bold text-right">
                {t('bonusFromAchievements')}: +{state.bonusPoints}
                <br />
                <Trophy size={14} className="inline -mt-0.5" /> {state.achievements.length}/{ACHIEVEMENTS.length}
              </div>
            </div>

            <h2 className="mt-6 font-black text-lg">{t('perLevel')}</h2>
            <ul className="mt-2 space-y-2.5">
              {LEVELS.map((l) => {
                const score = state.levelBest[l.id] ?? 0
                return (
                  <li key={l.id} className="grid grid-cols-[1.6rem_1fr_auto] items-center gap-x-2">
                    <span className="text-xl">{l.item.emoji}</span>
                    <div className="min-w-0">
                      <div className="flex justify-between gap-2 text-sm font-bold">
                        <span className="truncate">{tx(l.name)}</span>
                        <span className="tabular-nums">{score}</span>
                      </div>
                      <ProgressBar value={score} max={levelMaxScore(l)} className="!h-2.5 mt-1" />
                    </div>
                    <Stars count={state.levelStars[l.id] ?? 0} size={14} />
                  </li>
                )
              })}
            </ul>
          </motion.section>

          <motion.section initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.55 }} className="flex flex-col gap-5">
            <MemeCard meme={meme} className="rotate-1" />
            {state.gratitudes.length > 0 && (
              <div className="card p-5">
                <h2 className="font-black text-lg">{t('yourGratitude')}</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {state.gratitudes.map((g, i) => (
                    <span key={g} className="inline-flex items-center gap-1 rounded-xl bg-gold/25 border-2 border-gold/50 px-2 py-1">
                      <Leaf color={['#d97732', '#e8b85b', '#873f3f', '#526b45'][i % 4]} className="w-5 h-5" />
                      <span className="hand text-xl leading-none">{g}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-col gap-3">
              <button className="btn btn-primary text-lg" onClick={share}>
                <Share2 size={20} /> {copied ? t('copied') : t('share')}
              </button>
              <button className="btn btn-secondary" onClick={() => ui.go('map')}>
                <MapIcon size={18} /> {t('backToMapBtn')}
              </button>
              <button className="btn btn-ghost" onClick={() => ui.setModal('restart')}>
                <RotateCcw size={18} /> {t('playAgain')}
              </button>
            </div>
          </motion.section>
        </div>
      </main>
    </div>
  )
}
