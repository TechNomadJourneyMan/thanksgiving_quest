import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Globe, House, Languages, Menu, RotateCcw, Trophy, Users, Volume2, VolumeX } from 'lucide-react'
import { QRButton } from './ShareQR'
import { useGame, totalScore } from '../game/store'
import { useT } from '../i18n/useT'
import { useUI } from '../app/uiContext'
import { AnimatedNumber } from './ui/bits'
import { LEVELS } from '../content/levels'
import { ACHIEVEMENTS } from '../content/achievements'
import { sfx } from '../game/sound'
import { LANGS } from '../i18n/types'

export function SoundToggle() {
  const { state, dispatch } = useGame()
  const { t } = useT()
  return (
    <button
      className="icon-btn"
      onClick={() => {
        dispatch({ type: 'toggleMute' })
        if (state.muted) window.setTimeout(() => sfx.click(), 30)
      }}
      aria-label={state.muted ? t('soundOff') : t('soundOn')}
      title={state.muted ? t('soundOff') : t('soundOn')}
      aria-pressed={!state.muted}
    >
      {state.muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
    </button>
  )
}

export function LangToggle() {
  const { state, dispatch } = useGame()
  const { t } = useT()
  const nextLang = LANGS[(LANGS.findIndex((l) => l.code === state.lang) + 1) % LANGS.length]
  return (
    <button
      className="icon-btn !w-auto px-3 gap-1.5 font-black text-sm"
      onClick={() => {
        sfx.click()
        dispatch({ type: 'setLang', lang: nextLang.code })
      }}
      aria-label={`${t('language')}: ${nextLang.label}`}
      title={`${t('language')}: ${nextLang.label}`}
    >
      <Languages size={18} />
      {LANGS.find((l) => l.code === state.lang)?.flag}
    </button>
  )
}

export function FeastBasket({ compact = false }: { compact?: boolean }) {
  const { state } = useGame()
  const { t, tx } = useT()
  return (
    <div className="flex items-center gap-1" aria-label={`${t('feastBasket')}: ${state.completed.length}/7`}>
      {LEVELS.map((l) => {
        const done = state.completed.includes(l.id)
        return (
          <motion.span
            key={l.id}
            title={`${tx(l.item.name)}${done ? ' ✓' : ''}`}
            className={`grid place-items-center rounded-lg border-2 ${compact ? 'w-7 h-7 text-sm' : 'w-8 h-8 sm:w-9 sm:h-9 text-base sm:text-lg'} ${
              done ? 'bg-gold/50 border-gold' : 'bg-brown/10 border-dashed border-brown/25'
            }`}
            initial={false}
            animate={done ? { scale: [1.3, 1] } : { scale: 1 }}
          >
            <span className={done ? '' : 'grayscale opacity-30'}>{l.item.emoji}</span>
          </motion.span>
        )
      })}
    </div>
  )
}

export function HUD() {
  const { state } = useGame()
  const { t } = useT()
  const ui = useUI()
  const [menu, setMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const unlocked = state.achievements.length

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false)
    }
    window.addEventListener('mousedown', close)
    return () => window.removeEventListener('mousedown', close)
  }, [menu])

  return (
    <header className="relative z-30 px-3 sm:px-5 pt-3 pb-2">
      <div className="mx-auto max-w-7xl flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-2 mr-auto min-w-0">
          <span className="text-2xl sm:text-3xl" aria-hidden>
            🦃
          </span>
          <div className="min-w-0 leading-none">
            <div className="font-black text-base sm:text-xl tracking-tight truncate">{t('gameTitle')}</div>
            <div className="hand text-brown text-sm sm:text-lg -mt-0.5 truncate">{t('gameSubtitle')}</div>
          </div>
        </div>

        <div className="order-3 sm:order-none w-full sm:w-auto flex items-center justify-between gap-3">
          <div className="hidden md:block text-xs font-bold text-brown">{t('feastBasket')}</div>
          <FeastBasket />
          <div className="sm:hidden flex items-baseline gap-1.5 rounded-xl bg-ink text-cream px-3 py-1.5">
            <span className="text-[11px] font-bold opacity-70">{t('score')}</span>
            <AnimatedNumber value={totalScore(state)} className="font-black text-lg tabular-nums" />
          </div>
        </div>

        <div className="hidden sm:flex items-baseline gap-2 rounded-2xl bg-ink text-cream px-4 py-2">
          <span className="text-xs font-bold opacity-70">{t('score')}</span>
          <AnimatedNumber value={totalScore(state)} className="font-black text-2xl tabular-nums" />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            className="icon-btn"
            onClick={() => ui.setModal('atlas')}
            disabled={!state.atlasUnlocked}
            aria-label={state.atlasUnlocked ? t('atlas') : t('atlasLocked')}
            title={state.atlasUnlocked ? t('atlas') : t('atlasLocked')}
          >
            <Globe size={20} />
          </button>
          <button className="icon-btn" onClick={() => ui.setModal('achievements')} aria-label={t('achievements')} title={t('achievements')}>
            <Trophy size={20} />
            <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 rounded-full bg-pumpkin text-cream text-[11px] font-black grid place-items-center border-2 border-cream">
              {unlocked}/{ACHIEVEMENTS.length}
            </span>
          </button>
          <QRButton />
          <SoundToggle />
          <LangToggle />
          <div className="relative" ref={menuRef}>
            <button className="icon-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="menu" aria-label="Menu">
              <Menu size={20} />
            </button>
            <AnimatePresence>
              {menu && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute right-0 mt-2 w-60 card !rounded-2xl p-2 z-40"
                >
                  <button
                    role="menuitem"
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 font-bold hover:bg-brown/10 text-left"
                    onClick={() => {
                      setMenu(false)
                      ui.go('start')
                    }}
                  >
                    <House size={18} /> {t('home')}
                  </button>
                  <button
                    role="menuitem"
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 font-bold hover:bg-brown/10 text-left"
                    onClick={() => {
                      setMenu(false)
                      ui.go('team')
                    }}
                  >
                    <Users size={18} /> {t('teamMode')}
                  </button>
                  <button
                    role="menuitem"
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 font-bold text-burgundy hover:bg-burgundy/10 text-left"
                    onClick={() => {
                      setMenu(false)
                      ui.setModal('restart')
                    }}
                  >
                    <RotateCcw size={18} /> {t('restart')}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}
