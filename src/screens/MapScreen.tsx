import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Circle, Lock, Play, RotateCcw, Trophy } from 'lucide-react'
import { useGame } from '../game/store'
import { useT } from '../i18n/useT'
import { useUI } from '../app/uiContext'
import { HUD } from '../components/HUD'
import { AdventureMap, LAYOUTS, type MapLayout } from './AdventureMap'
import { Modal } from '../components/ui/Modal'
import { ProgressBar, Stars } from '../components/ui/bits'
import { LEVELS, getLevel } from '../content/levels'
import type { LevelId } from '../game/types'
import { SECRETS, SECRET_POINTS } from '../content/achievements'
import { memeBus, popBus } from '../game/bus'
import { sfx } from '../game/sound'
import { Gobbles } from '../components/Gobbles'

const POWER_LABEL = { fifty: 'powerFifty', hint: 'powerHint', shield: 'powerShield' } as const
const POWER_ICON = { fifty: '🍽️', hint: '💡', shield: '🛡️' } as const

export function useMapLayout(): MapLayout {
  const get = (): MapLayout => (window.innerWidth / window.innerHeight >= 0.95 && window.innerWidth >= 700 ? 'wide' : 'tall')
  const [layout, setLayout] = useState<MapLayout>(get)
  useEffect(() => {
    const on = () => setLayout(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return layout
}

export function MapScreen() {
  const { state, dispatch } = useGame()
  const { t } = useT()
  const ui = useUI()
  const layout = useMapLayout()
  const [selected, setSelected] = useState<LevelId | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)

  const completed = state.completed
  const current = (LEVELS.find((l) => !completed.includes(l.id) && (l.id === 1 || completed.includes((l.id - 1) as LevelId)))?.id ?? null) as LevelId | null

  // Fit the map into the available space for the wide layout.
  useLayoutEffect(() => {
    const measure = () => {
      if (!frame.current) return
      const L = LAYOUTS[layout]
      const availW = frame.current.clientWidth
      if (layout === 'tall') {
        setSize({ w: availW, h: (availW * L.h) / L.w })
        return
      }
      const top = frame.current.getBoundingClientRect().top + window.scrollY
      const availH = Math.max(420, window.innerHeight - top - 16)
      const w = Math.min(availW, (availH * L.w) / L.h)
      setSize({ w, h: (w * L.h) / L.w })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [layout])

  // Coming back from a level: open the next location's card.
  const initialFocus = useRef(ui.focusLevel)
  useEffect(() => {
    const id = initialFocus.current
    if (!id) return
    ui.setFocusLevel(null)
    const timer = window.setTimeout(() => setSelected(id), 450)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSecret = () => {
    if (state.secrets.includes(SECRETS.mapPumpkin)) return
    dispatch({ type: 'secret', id: SECRETS.mapPumpkin, points: SECRET_POINTS })
    popBus.emit({ points: SECRET_POINTS, label: 'secret' })
    sfx.achievement()
    memeBus.emit({ id: 'squirrel' })
  }

  const name = state.playerName || t('defaultName')

  return (
    <div className="min-h-dvh flex flex-col">
      <HUD />
      <div className="px-3 sm:px-5">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 pb-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="font-extrabold text-brown-dark whitespace-nowrap">{t('locationsDone', { n: completed.length })}</div>
            <ProgressBar value={completed.length} max={7} className="w-32 sm:w-48" />
          </div>
          <div className="text-sm text-brown sm:ml-auto">
            <span className="hand text-xl text-burgundy mr-1">{name},</span> {t('mapHint').toLowerCase()}
          </div>
          {state.finished && (
            <button className="btn btn-green !py-2 text-sm" onClick={() => ui.go('final')}>
              <Trophy size={18} /> {t('seeResults')}
            </button>
          )}
        </div>
      </div>

      <div ref={frame} className="relative flex-1 px-2 sm:px-5 pb-4">
        <motion.div
          className="mx-auto rounded-[28px] overflow-hidden border-[3px] border-brown/40"
          style={{ width: size?.w, height: size?.h, boxShadow: 'var(--shadow-warm-lg)' }}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          {size && (
            <AdventureMap
              layout={layout}
              completed={completed}
              current={current}
              stars={state.levelStars}
              onSelect={(id) => {
                sfx.click()
                setSelected(id)
              }}
              onSecret={onSecret}
              secretFound={state.secrets.includes(SECRETS.mapPumpkin)}
            />
          )}
        </motion.div>
      </div>

      <LocationCard id={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

function LocationCard({ id, onClose }: { id: LevelId | null; onClose: () => void }) {
  const { state } = useGame()
  const { t, tx } = useT()
  const ui = useUI()
  const [lastId, setLastId] = useState<LevelId | null>(id)
  useEffect(() => {
    if (id) setLastId(id)
  }, [id])
  const shownId = id ?? lastId
  if (!shownId) return <Modal open={false} onClose={onClose}>{null}</Modal>
  const level = getLevel(shownId)
  const done = state.completed.includes(level.id)
  const unlocked = level.id === 1 || state.completed.includes((level.id - 1) as LevelId)
  const run = state.activeRun?.levelId === level.id ? state.activeRun : null
  const best = state.levelBest[level.id]
  const prev = level.id > 1 ? getLevel(level.id - 1) : null

  const status = done ? t('completed') : run ? t('inProgress') : unlocked ? t('available') : t('locked')
  const statusColor = done ? 'bg-forest text-cream' : run ? 'bg-gold text-ink' : unlocked ? 'bg-pumpkin text-cream' : 'bg-brown/20 text-brown-dark'

  return (
    <Modal
      open={id !== null}
      onClose={onClose}
      labelledBy="loc-title"
      title={
        <span className="flex items-center gap-2">
          <span className="grid place-items-center w-9 h-9 rounded-full bg-pumpkin text-cream text-lg font-black border-2 border-ink">{level.id}</span>
          <span>{tx(level.name)}</span>
        </span>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className={`chip ${statusColor}`}>
          {done ? <CheckCircle2 size={16} /> : !unlocked ? <Lock size={14} /> : <Circle size={14} />} {status}
        </span>
        {done && <Stars count={state.levelStars[level.id] ?? 0} size={20} />}
      </div>
      <h3 className="mt-3 text-lg font-black text-burgundy leading-tight">{tx(level.title)}</h3>
      <p className="mt-1 text-[15px] leading-relaxed text-ink/85">{tx(level.description)}</p>

      <div className="mt-4 rounded-2xl bg-cream border-2 border-brown/15 p-4">
        <div className="font-extrabold mb-2">{t('whatAwaits')}</div>
        <ul className="space-y-1.5">
          {level.tasks.map((task, i) => (
            <li key={i} className="flex items-start gap-2 text-[15px]">
              <span className="mt-0.5 text-pumpkin" aria-hidden>
                ◆
              </span>
              {tx(task)}
            </li>
          ))}
        </ul>
        <div className="mt-3 pt-3 border-t-2 border-dashed border-brown/15 grid grid-cols-2 gap-3 text-sm">
          <div>
            <div className="text-brown font-bold">{t('rewardItem')}</div>
            <div className="font-extrabold">
              {level.item.emoji} {tx(level.item.name)}
            </div>
          </div>
          {level.id !== 7 && (
            <div>
              <div className="text-brown font-bold">{t('powerUp')}</div>
              <div className="font-extrabold">
                {POWER_ICON[level.reward]} {t(POWER_LABEL[level.reward])}
              </div>
            </div>
          )}
          {best !== undefined && (
            <div>
              <div className="text-brown font-bold">{t('bestScore')}</div>
              <div className="font-extrabold">{best}</div>
            </div>
          )}
        </div>
      </div>

      {!unlocked ? (
        <div className="mt-5">
          <Gobbles mood="sad" size="sm">
            <span className="font-bold">{t('lockedHint', { name: prev ? tx(prev.name) : '' })}</span>
          </Gobbles>
        </div>
      ) : (
        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          {run ? (
            <>
              <button
                className="btn btn-primary flex-1 text-lg"
                onClick={() => {
                  onClose()
                  ui.playLevel(level.id)
                }}
              >
                <Play size={20} fill="currentColor" /> {t('resume', { n: run.stepIndex + 1 })}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  onClose()
                  ui.playLevel(level.id, true)
                }}
              >
                <RotateCcw size={18} /> {t('restartLevel')}
              </button>
            </>
          ) : (
            <button
              className={`btn ${done ? 'btn-green' : 'btn-primary'} flex-1 text-lg`}
              onClick={() => {
                onClose()
                ui.playLevel(level.id, true)
              }}
            >
              {done ? <RotateCcw size={20} /> : <Play size={20} fill="currentColor" />} {done ? t('replay') : t('play')}
            </button>
          )}
        </div>
      )}
    </Modal>
  )
}
