import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, Map as MapIcon } from 'lucide-react'
import { useGame } from '../game/store'
import { useT } from '../i18n/useT'
import { useUI } from '../app/uiContext'
import { Turkey } from '../components/art/Turkey'
import { Pie, Pumpkin, Leaf } from '../components/art/Characters'
import type { Text } from '../i18n/types'
import { sfx } from '../game/sound'
import { LEVELS } from '../content/levels'

const PANELS: { title: Text; body: Text }[] = [
  {
    title: { en: 'Once upon a crisp November morning…', ru: 'Однажды ясным ноябрьским утром…' },
    body: {
      en: 'Autumn Town was getting ready for the best Thanksgiving ever. Pies were cooling on windowsills, leaves were perfectly crunchy, and everyone had something to be thankful for.',
      ru: 'Осенний городок готовился к лучшему Дню благодарения в истории. На подоконниках остывали пироги, листья хрустели идеально, и каждому было за что сказать «спасибо».',
    },
  },
  {
    title: { en: 'Then came the Great Gust.', ru: 'И тут налетел Великий Порыв.' },
    body: {
      en: 'Whoooosh! The wind scattered everything across seven corners of the land: the holiday spirit, the turkey, the feast, the true story, gratitude, laughter — and the celebration itself.',
      ru: 'У-у-ух! Ветер разметал всё по семи уголкам земли: праздничное настроение, индейку, ужин, настоящую историю, благодарность, смех — и сам праздник.',
    },
  },
  {
    title: { en: 'That’s where you come in.', ru: 'Тут-то и нужен ты.' },
    body: {
      en: 'Gobbles the turkey (yes, a turkey volunteering on Thanksgiving — very brave) will guide you. Restore every location, fill the feast basket and save the holiday.',
      ru: 'Тебя поведёт индюк Гобблс (да, индюк-волонтёр в День благодарения — очень смело). Восстанови каждую локацию, наполни праздничную корзину и спаси праздник.',
    },
  },
]

export function IntroStory() {
  const { state, dispatch } = useGame()
  const { t, tx } = useT()
  const ui = useUI()
  const [i, setI] = useState(0)
  const [name, setName] = useState(state.playerName)
  const last = i === PANELS.length - 1

  const finish = () => {
    sfx.click()
    dispatch({ type: 'setName', name: name.trim() })
    dispatch({ type: 'introSeen' })
    ui.go('map')
  }

  return (
    <div className="relative min-h-dvh flex flex-col items-center justify-center px-4 py-10 bg-gradient-to-b from-cream to-gold-light">
      <button className="absolute top-4 right-4 btn btn-ghost text-sm" onClick={finish}>
        {t('skipIntro')}
      </button>
      <div className="w-full max-w-2xl">
        <div className="flex justify-center gap-2 mb-5" aria-hidden>
          {PANELS.map((_, k) => (
            <span key={k} className={`h-2.5 rounded-full transition-all ${k === i ? 'w-10 bg-pumpkin' : 'w-2.5 bg-brown/25'}`} />
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.section
            key={i}
            initial={{ opacity: 0, x: 40, rotate: 1 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: -40, rotate: -1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="card overflow-hidden"
          >
            <div className="relative h-48 sm:h-60 overflow-hidden border-b-2 border-brown/15" style={{ background: i === 1 ? '#cfd9d2' : i === 2 ? '#f6d995' : '#fde7bf' }}>
              <PanelArt index={i} />
            </div>
            <div className="p-5 sm:p-7">
              <h2 className="text-2xl sm:text-3xl font-black leading-tight">{tx(PANELS[i].title)}</h2>
              <p className="mt-3 text-[17px] leading-relaxed text-ink/85">{tx(PANELS[i].body)}</p>
              {last && (
                <label className="block mt-5">
                  <span className="font-extrabold">{t('yourName')}</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={24}
                    placeholder={t('namePlaceholder')}
                    className="mt-2 w-full rounded-2xl border-2 border-brown/30 bg-white/70 px-4 py-3 text-lg font-bold outline-none focus:border-pumpkin"
                    onKeyDown={(e) => e.key === 'Enter' && finish()}
                  />
                </label>
              )}
              <div className="mt-6 flex justify-end">
                {last ? (
                  <button className="btn btn-primary text-lg" onClick={finish}>
                    <MapIcon size={20} /> {t('openMap')}
                  </button>
                ) : (
                  <button
                    className="btn btn-primary text-lg"
                    onClick={() => {
                      sfx.click()
                      setI(i + 1)
                    }}
                  >
                    {t('next')} <ChevronRight size={20} />
                  </button>
                )}
              </div>
            </div>
          </motion.section>
        </AnimatePresence>
      </div>
    </div>
  )
}

function LetsGo() {
  const { tx } = useT()
  return <div className="absolute top-6 left-1/2 ml-16 sm:ml-24 hand text-3xl text-burgundy -rotate-6">{tx({ en: 'Let’s go!', ru: 'Погнали!' })}</div>
}

function PanelArt({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="absolute inset-0 flex items-end justify-center gap-4 pb-2">
        <Pumpkin mood="happy" className="w-28 sm:w-36" />
        <Turkey mood="happy" gear="scarf" className="w-32 sm:w-40" />
        <Pie mood="love" className="w-28 sm:w-36" />
      </div>
    )
  }
  if (index === 1) {
    return (
      <div className="absolute inset-0">
        {LEVELS.map((l, k) => (
          <motion.span
            key={l.id}
            className="absolute text-4xl sm:text-5xl"
            initial={{ x: 40, y: 140, rotate: 0, opacity: 0 }}
            animate={{ x: 30 + k * 85, y: [140, 20 + (k % 3) * 40], rotate: 360 * (k % 2 ? 1 : -1), opacity: 1 }}
            transition={{ duration: 1.4, delay: k * 0.1, ease: 'easeOut' }}
          >
            {l.item.emoji}
          </motion.span>
        ))}
        {[0, 1, 2, 3, 4].map((k) => (
          <motion.div
            key={k}
            className="absolute w-8"
            style={{ top: 20 + k * 30 }}
            initial={{ x: -60 }}
            animate={{ x: 700, rotate: 720 }}
            transition={{ duration: 2.5, delay: k * 0.25, repeat: Infinity, repeatDelay: 1 }}
          >
            <Leaf color={['#d97732', '#e8b85b', '#873f3f'][k % 3]} className="w-full" />
          </motion.div>
        ))}
        <Turkey mood="panic" className="absolute bottom-1 right-4 w-28 sm:w-32" />
      </div>
    )
  }
  return (
    <div className="absolute inset-0 flex items-end justify-center pb-1">
      <Turkey mood="cool" gear="none" className="w-36 sm:w-44" />
      <LetsGo />
    </div>
  )
}
