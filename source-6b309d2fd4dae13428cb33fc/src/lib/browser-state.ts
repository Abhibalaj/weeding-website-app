import { useMemo, useSyncExternalStore } from 'react'
import { normaliseCard, type Card } from '@/lib/card'

const subscribeToClock = (notify: () => void) => {
  const timer = window.setInterval(notify, 1000)
  return () => window.clearInterval(timer)
}

/** Current Unix second, or null while rendering on the server. */
export const useNow = () =>
  useSyncExternalStore<number | null>(
    subscribeToClock,
    () => Math.floor(Date.now() / 1000),
    () => null,
  )

const KEY = 'shaadi-card'
const listeners = new Set<() => void>()
let saved: string | null | undefined

const readSaved = () => {
  if (saved === undefined) {
    try {
      saved = window.localStorage.getItem(KEY)
    } catch {
      saved = null
    }
  }
  return saved
}

export function saveCard(card: Card) {
  saved = JSON.stringify(card)
  try {
    window.localStorage.setItem(KEY, saved)
  } catch {
    // Storage is blocked: the card still works until this tab closes.
  }
  listeners.forEach((notify) => notify())
}

/** The card this browser last saved, or null. */
export function useSavedCard() {
  const raw = useSyncExternalStore<string | null>(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    readSaved,
    () => null,
  )
  return useMemo(() => {
    if (!raw) return null
    try {
      return normaliseCard(JSON.parse(raw))
    } catch {
      return null
    }
  }, [raw])
}
