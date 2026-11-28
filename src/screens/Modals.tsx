import { Lock } from 'lucide-react'
import { useGame } from '../game/store'
import { useT } from '../i18n/useT'
import { useUI } from '../app/uiContext'
import { Modal, ConfirmDialog } from '../components/ui/Modal'
import { ACHIEVEMENTS, SECRET_COUNT } from '../content/achievements'
import { COUNTRY_HOLIDAYS } from '../content/countries'
import { WorldAtlas } from '../components/WorldAtlas'
import { ShareQRContent } from '../components/ShareQR'

export function AppModals() {
  const { state, dispatch } = useGame()
  const { t, tx } = useT()
  const ui = useUI()
  const close = () => ui.setModal(null)

  const stats: [string, string | number][] = [
    [t('statCorrect'), state.stats.correct],
    [t('statWrong'), state.stats.wrong],
    [t('statBestStreak'), state.stats.bestStreak],
    [t('statMemes'), state.stats.memesSeen.length],
    [t('statCountries'), `${state.stats.countriesViewed.length}/${COUNTRY_HOLIDAYS.length}`],
    [t('secretsFound'), `${state.secrets.length}/${SECRET_COUNT}`],
  ]

  return (
    <>
      <Modal open={ui.modal === 'achievements'} onClose={close} wide title={`🏆 ${t('achievements')} · ${state.achievements.length}/${ACHIEVEMENTS.length}`}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-cream border-2 border-brown/15 px-3 py-2">
              <div className="text-xs font-bold text-brown">{label}</div>
              <div className="text-xl font-black tabular-nums">{value}</div>
            </div>
          ))}
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => {
            const got = state.achievements.includes(a.id)
            return (
              <div
                key={a.id}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${got ? 'bg-gold/25 border-gold' : 'bg-brown/5 border-brown/10'}`}
              >
                <div className={`w-12 h-12 shrink-0 grid place-items-center rounded-xl text-2xl ${got ? 'bg-cream border-2 border-gold' : 'bg-brown/10 grayscale opacity-50'}`}>
                  {got ? a.icon : <Lock size={18} className="text-brown" />}
                </div>
                <div className="min-w-0">
                  <div className={`font-black leading-tight ${got ? '' : 'text-brown-dark/70'}`}>{tx(a.name)}</div>
                  <div className="text-sm text-brown-dark/80 leading-snug">{tx(a.desc)}</div>
                  <div className={`text-xs font-extrabold mt-0.5 ${got ? 'text-forest' : 'text-brown/60'}`}>
                    {got ? '✓ ' : ''}
                    {t('points', { n: a.reward })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Modal>

      <Modal open={ui.modal === 'atlas'} onClose={close} wide title={`🌍 ${t('atlas')}`}>
        <WorldAtlas viewed={state.stats.countriesViewed} onView={(id) => dispatch({ type: 'viewCountry', id })} />
      </Modal>

      <Modal open={ui.modal === 'qr'} onClose={close} title={`📱 ${tx({ en: 'Play on your phone', ru: 'Играть с телефона' })}`}>
        <ShareQRContent />
      </Modal>

      <ConfirmDialog
        open={ui.modal === 'restart'}
        title={t('restartTitle')}
        body={t('restartBody')}
        confirmLabel={t('restartConfirm')}
        onCancel={close}
        onConfirm={() => {
          dispatch({ type: 'reset' })
          close()
          ui.go('start')
        }}
      />
    </>
  )
}
