/// <reference types="vite/client" />

declare const __LAN_URL__: string

interface ImportMetaEnv {
  /** Public URL of the deployed game, used for the QR code (optional). */
  readonly VITE_PUBLIC_URL?: string
}
