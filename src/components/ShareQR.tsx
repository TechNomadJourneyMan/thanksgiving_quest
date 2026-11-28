import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Copy, Download, Share2, Smartphone } from 'lucide-react'
import { useT } from '../i18n/useT'
import { useUI } from '../app/uiContext'

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]', '::1']

/** The address other people should open: public URL > LAN URL in dev > current page. */
export function gameUrl(): string {
  const u = new URL(window.location.href)
  u.search = ''
  u.hash = ''
  const configured = import.meta.env.VITE_PUBLIC_URL
  if (configured) return configured
  if (LOCAL_HOSTS.includes(window.location.hostname) && __LAN_URL__) return __LAN_URL__ + u.pathname
  return u.toString()
}

export function isLocalOnly(url: string): boolean {
  try {
    return LOCAL_HOSTS.includes(new URL(url).hostname)
  } catch {
    return false
  }
}

export function QRButton() {
  const { tx } = useT()
  const ui = useUI()
  const label = tx({ en: 'QR code to play on a phone', ru: 'QR-код, чтобы играть с телефона' })
  return (
    <button className="icon-btn" onClick={() => ui.setModal('qr')} aria-label={label} title={label}>
      <QrIcon />
    </button>
  )
}

function QrIcon() {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3M20 17v.01" />
    </svg>
  )
}

export function ShareQRContent() {
  const { tx, t } = useT()
  const [url] = useState(gameUrl)
  const [svg, setSvg] = useState('')
  const [png, setPng] = useState('')
  const [copied, setCopied] = useState(false)
  const local = isLocalOnly(url)

  useEffect(() => {
    const color = { dark: '#3b2414', light: '#fff4df' }
    void QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color }).then(setSvg)
    void QRCode.toDataURL(url, { margin: 2, width: 900, errorCorrectionLevel: 'M', color }).then(setPng)
  }, [url])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="text-center">
      <p className="text-ink/80 leading-relaxed">
        {tx({
          en: 'Scan with a phone camera to open the game. Great for parties: put it on the TV and let everyone join.',
          ru: 'Наведите камеру телефона, чтобы открыть игру. Отлично для вечеринки: выведите QR на телевизор — и все подключатся.',
        })}
      </p>
      <div className="mt-4 mx-auto w-64 sm:w-72 aspect-square rounded-3xl border-[3px] border-ink bg-cream p-3" style={{ boxShadow: '0 8px 0 #3b2414' }}>
        {svg ? <div className="w-full h-full [&>svg]:w-full [&>svg]:h-full" dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="w-full h-full animate-pulse rounded-2xl bg-brown/10" />}
      </div>
      <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-xl bg-cream border-2 border-brown/20 px-3 py-2 font-bold text-sm break-all">
        <Smartphone size={16} className="shrink-0" /> {url}
      </div>
      {local && (
        <p className="mt-3 text-sm text-burgundy font-bold leading-snug text-left rounded-xl bg-burgundy/10 p-3">
          {tx({
            en: 'This is a local address — other devices can’t open it. Publish the game (for example, on GitHub Pages) or start it with “npm run dev:lan” so phones on the same Wi-Fi can connect.',
            ru: 'Это локальный адрес — с других устройств он не откроется. Опубликуйте игру (например, на GitHub Pages) или запустите её командой «npm run dev:lan», чтобы подключились телефоны в той же Wi-Fi-сети.',
          })}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button className="btn btn-secondary !py-2" onClick={copy}>
          <Copy size={18} /> {copied ? t('copied') : tx({ en: 'Copy link', ru: 'Скопировать ссылку' })}
        </button>
        {png && (
          <a className="btn btn-secondary !py-2" href={png} download="thanksgiving-quest-qr.png">
            <Download size={18} /> {tx({ en: 'Download QR (PNG)', ru: 'Скачать QR (PNG)' })}
          </a>
        )}
        {typeof navigator !== 'undefined' && 'share' in navigator && (
          <button
            className="btn btn-primary !py-2"
            onClick={() => navigator.share({ title: 'Thanksgiving Quest', url }).catch(() => undefined)}
          >
            <Share2 size={18} /> {tx({ en: 'Share link', ru: 'Поделиться ссылкой' })}
          </button>
        )}
      </div>
    </div>
  )
}
