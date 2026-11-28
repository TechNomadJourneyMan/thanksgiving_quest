import { useState } from 'react'
import { motion } from 'framer-motion'
import { Map as MapIcon, Play, RotateCcw, Users } from 'lucide-react'
import { useGame } from '../game/store'
import { useT } from '../i18n/useT'
import { useUI } from '../app/uiContext'
import { Turkey } from '../components/art/Turkey'
import { LangToggle, SoundToggle } from '../components/HUD'
import { QRButton } from '../components/ShareQR'
import { sfx } from '../game/sound'
import { SECRETS, SECRET_POINTS } from '../content/achievements'
import { memeBus, popBus } from '../game/bus'
import type { TurkeyMood } from '../content/levels'
import { PumpkinArt, TreeArt } from '../components/art/Buildings'

export function StartScreen() {
  const { state, dispatch } = useGame()
  const { t } = useT()
  const ui = useUI()
  const [taps, setTaps] = useState(0)
  const [mood, setMood] = useState<TurkeyMood>('happy')

  const tickle = () => {
    sfx.gobble()
    const n = taps + 1
    setTaps(n)
    setMood(n >= 5 ? 'love' : n % 2 ? 'shocked' : 'wink')
    if (n === 5 && !state.secrets.includes(SECRETS.startTurkey)) {
      dispatch({ type: 'secret', id: SECRETS.startTurkey, points: SECRET_POINTS })
      popBus.emit({ points: SECRET_POINTS, label: 'secret' })
      sfx.achievement()
      memeBus.emit({ id: 'turkey-pardon' })
    }
  }

  const begin = () => {
    sfx.click()
    if (!state.started) dispatch({ type: 'start' })
    ui.go(state.introSeen ? 'map' : 'intro')
  }

  return (
    <div className="relative min-h-dvh overflow-hidden flex flex-col">
      {/* sky + hills */}
      <div aria-hidden className="absolute inset-0 -z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#fde7bf] via-cream to-[#f6d995]" />
        <div className="absolute left-1/2 top-[12%] -translate-x-1/2 w-[70vmin] h-[70vmin] rounded-full bg-gold/40 blur-2xl" />
        <svg className="absolute bottom-0 left-0 w-full h-[38vh] min-h-[220px]" viewBox="0 0 1440 400" preserveAspectRatio="none">
          <path d="M0 220 C 240 140, 420 260, 720 190 C 1000 120, 1200 230, 1440 170 L1440 400 L0 400 Z" fill="#c9a46a" />
          <path d="M0 290 C 300 230, 520 330, 820 270 C 1080 220, 1260 300, 1440 260 L1440 400 L0 400 Z" fill="#8fa776" />
          <path d="M0 350 C 260 320, 600 380, 900 340 C 1150 310, 1300 360, 1440 340 L1440 400 L0 400 Z" fill="#526b45" />
        </svg>
        <svg className="absolute bottom-[6vh] left-[3%] w-28 sm:w-40" viewBox="-60 -110 120 120" aria-hidden>
          <TreeArt s={1.6} color="#873f3f" />
        </svg>
        <svg className="absolute bottom-[10vh] right-[4%] w-24 sm:w-36" viewBox="-60 -110 120 120" aria-hidden>
          <TreeArt s={1.5} color="#e8b85b" />
        </svg>
        <svg className="absolute bottom-[3vh] right-[22%] w-14 sm:w-20" viewBox="-20 -30 40 34" aria-hidden>
          <PumpkinArt s={1.2} />
        </svg>
        <svg className="absolute bottom-[2vh] left-[24%] w-10 sm:w-16" viewBox="-20 -30 40 34" aria-hidden>
          <PumpkinArt s={1.1} />
        </svg>
      </div>

      <div className="relative z-10 flex justify-end gap-2 p-3 sm:p-5">
        <QRButton />
        <SoundToggle />
        <LangToggle />
      </div>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 pb-16 text-center">
        <motion.button
          onClick={tickle}
          className="w-40 sm:w-52 cursor-pointer select-none focus-visible:outline-none"
          aria-label="Gobbles"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          whileTap={{ scale: 0.92, rotate: -6 }}
        >
          <Turkey mood={mood} gear={taps >= 5 ? 'party' : 'scarf'} className="w-full h-auto drop-shadow-xl" />
        </motion.button>
        {taps >= 2 && taps < 5 && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hand text-xl text-brown -mt-1">
            {t('tapTurkey')}
          </motion.p>
        )}

        <motion.h1
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.1 }}
          className="mt-2 relative"
        >
          <span
            className="block font-black leading-[0.9] tracking-tight text-pumpkin text-[clamp(44px,11vw,120px)]"
            style={{ WebkitTextStroke: '3px #3b2414', paintOrder: 'stroke fill', textShadow: '0 7px 0 #3b2414' }}
          >
            Thanksgiving
          </span>
          <span className="relative inline-block mt-3 -rotate-2">
            <span
              className="block bg-burgundy text-cream font-black px-10 py-1.5 text-[clamp(22px,5vw,44px)] tracking-[0.2em] border-y-[3px] border-ink"
              style={{ clipPath: 'polygon(0 0, 100% 0, 94% 50%, 100% 100%, 0 100%, 6% 50%)' }}
            >
              QUEST
            </span>
          </span>
        </motion.h1>
        <p className="hand text-[clamp(24px,4vw,36px)] text-brown-dark mt-2">{t('gameSubtitle')}</p>
        <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-ink/85 font-semibold">{t('startPitch')}</p>

        <div className="mt-7 flex flex-col sm:flex-row items-center gap-3">
          <motion.button
            className="btn btn-primary text-xl px-8 py-4"
            onClick={begin}
            whileHover={{ scale: 1.03 }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {state.started ? <MapIcon size={22} /> : <Play size={22} fill="currentColor" />}
            {state.started ? t('continueAdventure') : t('startAdventure')}
          </motion.button>
          {state.started && (
            <button className="btn btn-secondary" onClick={() => ui.setModal('restart')}>
              <RotateCcw size={18} /> {t('newGame')}
            </button>
          )}
        </div>
        <button className="mt-3 btn btn-green" onClick={() => ui.go('team')}>
          <Users size={20} /> {t('teamMode')}
        </button>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {[t('levelsCount'), t('questionsCount'), t('memesCount')].map((s) => (
            <span key={s} className="chip bg-cream/80 border-2 border-brown/20 text-brown-dark">
              {s}
            </span>
          ))}
        </div>
      </main>
    </div>
  )
}
