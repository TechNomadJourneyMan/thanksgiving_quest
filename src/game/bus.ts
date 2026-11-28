import { useEffect, useRef } from 'react'
import type { Text } from '../i18n/types'
import type { MemeTrigger } from '../content/memes'

type Handler<T> = (payload: T) => void

function createBus<T>() {
  const handlers = new Set<Handler<T>>()
  return {
    emit(payload: T) {
      handlers.forEach((h) => h(payload))
    },
    subscribe(h: Handler<T>) {
      handlers.add(h)
      return () => {
        handlers.delete(h)
      }
    },
  }
}

export function useBus<T>(bus: ReturnType<typeof createBus<T>>, handler: Handler<T>) {
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => bus.subscribe((p) => ref.current(p)), [bus])
}

/** Floating "+100" pops near the score display. */
export interface ScorePop {
  points: number
  label: string
}
export const popBus = createBus<ScorePop>()

/** Small toasts (achievements, info). */
export interface Toast {
  icon: string
  title: Text | string
  body?: Text | string
  points?: number
}
export const toastBus = createBus<Toast>()

/** Meme cards. Either a trigger (random meme from pool) or a specific meme id. */
export interface MemeRequest {
  trigger?: MemeTrigger
  id?: string
}
export const memeBus = createBus<MemeRequest>()
