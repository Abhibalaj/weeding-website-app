export type Card = {
  bride: string
  groom: string
  /** YYYY-MM-DD */
  date: string
  /** HH:MM, 24 hour, always Indian time */
  time: string
  venue: string
  message: string
}

/** Short URL keys, so an invitation link stays readable in WhatsApp. */
export type CardSearch = {
  a?: string
  b?: string
  d?: string
  t?: string
  v?: string
  m?: string
}

/** The card at `/` until the owner fills in the form. Edit this to change it for everyone. */
export const DEFAULT_CARD: Card = {
  bride: 'Shivangi',
  groom: 'Aman',
  date: '2027-02-24',
  time: '19:00',
  venue: 'Gulmohar Haveli, Jaipur',
  message:
    'Dhol bajega, phool barsenge, aur hum dono saath mein nayi zindagi shuru karenge. Aap aaoge, tabhi yeh shaadi poori hogi.',
}

export const SITE_URL = 'https://interactive-wedding-0e94ee.netlify.app'

export const LIMITS = { name: 24, venue: 90, message: 240 }

/** The baraat leaves home this many days before the wedding. */
const JOURNEY_DAYS = 120
const DAY = 86_400
const CELEBRATION_SECONDS = 6 * 3600

const clean = (value: unknown, max: number) =>
  typeof value === 'string' || typeof value === 'number'
    ? String(value).replace(/\s+/g, ' ').trim().slice(0, max)
    : ''

export function isValidDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const parsed = new Date(`${date}T00:00:00Z`)
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  )
}

export const isValidTime = (time: string) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(time)

export function normaliseCard(input: Partial<Record<keyof Card, unknown>>) {
  const card: Card = {
    bride: clean(input.bride, LIMITS.name),
    groom: clean(input.groom, LIMITS.name),
    date: clean(input.date, 10),
    time: clean(input.time, 5),
    venue: clean(input.venue, LIMITS.venue),
    message: clean(input.message, LIMITS.message),
  }
  const usable =
    card.bride && card.groom && isValidDate(card.date) && isValidTime(card.time)
  return usable ? card : null
}

export function parseCardSearch(search: Record<string, unknown>): CardSearch {
  const result: CardSearch = {}
  const limits = {
    a: LIMITS.name,
    b: LIMITS.name,
    d: 10,
    t: 5,
    v: LIMITS.venue,
    m: LIMITS.message,
  }
  for (const key of ['a', 'b', 'd', 't', 'v', 'm'] as const) {
    const value = clean(search[key], limits[key])
    if (value) result[key] = value
  }
  return result
}

export const cardFromSearch = (search: CardSearch) =>
  normaliseCard({
    bride: search.a,
    groom: search.b,
    date: search.d,
    time: search.t,
    venue: search.v,
    message: search.m,
  })

export function cardLink(card: Card, origin: string) {
  const params = new URLSearchParams({
    a: card.bride,
    b: card.groom,
    d: card.date,
    t: card.time,
  })
  if (card.venue) params.set('v', card.venue)
  if (card.message) params.set('m', card.message)
  return `${origin}/?${params}`
}

/** Unix seconds. Weddings are in India, so every guest counts down to the same moment. */
export const weddingSeconds = (card: Card) =>
  Date.parse(`${card.date}T${card.time}:00+05:30`) / 1000

export type Countdown = {
  phase: 'coming' | 'arrived' | 'married'
  days: number
  hours: number
  minutes: number
  seconds: number
  /** 0 = the baraat is leaving home, 1 = it is at the mandap */
  progress: number
}

export function countdown(card: Card, now: number): Countdown {
  const left = weddingSeconds(card) - now
  const rest = Math.max(0, left)
  return {
    phase:
      left > 0 ? 'coming' : left > -CELEBRATION_SECONDS ? 'arrived' : 'married',
    days: Math.floor(rest / DAY),
    hours: Math.floor((rest % DAY) / 3600),
    minutes: Math.floor((rest % 3600) / 60),
    seconds: Math.floor(rest % 60),
    progress: Math.min(1, Math.max(0, 1 - rest / (JOURNEY_DAYS * DAY))),
  }
}

const WEEKDAYS = [
  'Ravivaar',
  'Somvaar',
  'Mangalvaar',
  'Budhvaar',
  'Guruvaar',
  'Shukravaar',
  'Shanivaar',
]
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function dateParts(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  return { day, month: MONTHS[month - 1], year, weekday: WEEKDAYS[weekday] }
}

export function timeLabel(time: string) {
  const [hour, minute] = time.split(':').map(Number)
  const part =
    hour < 4
      ? 'Raat'
      : hour < 12
        ? 'Subah'
        : hour < 16
          ? 'Dopahar'
          : hour < 20
            ? 'Shaam'
            : 'Raat'
  return `${part} ${hour % 12 || 12}:${String(minute).padStart(2, '0')} baje`
}

/** Splits into visible letters, keeping Hindi matras attached to their letter. */
export function letters(text: string) {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return Array.from(
      new Intl.Segmenter('hi', { granularity: 'grapheme' }).segment(text),
      (part) => part.segment,
    )
  }
  return Array.from(text)
}

const fold = (text: string) => text.normalize('NFC').toLowerCase().trim()

/** How many letters of `name` the guest has typed, or null once they go off it. */
export function matchName(name: string, typed: string) {
  const target = letters(fold(name))
  const input = letters(fold(typed))
  if (input.length > target.length) return null
  return input.every((letter, index) => letter === target[index])
    ? input.length
    : null
}

/** The first name alone is enough: "Shivangi" opens a card for "Shivangi Sharma". */
export function opensCard(name: string, typed: string) {
  const input = fold(typed)
  const full = fold(name)
  return input !== '' && (input === full || input === full.split(' ')[0])
}

const icsText = (text: string) => text.replace(/([\\;,])/g, '\\$1')
const icsTime = (seconds: number) =>
  new Date(seconds * 1000).toISOString().replace(/[-:]|\.\d{3}/g, '')

export function calendarFile(card: Card) {
  const start = weddingSeconds(card)
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Shaadi Card//HI',
    'BEGIN:VEVENT',
    `UID:${start}-shaadi-card`,
    `DTSTAMP:${icsTime(start)}`,
    `DTSTART:${icsTime(start)}`,
    `DTEND:${icsTime(start + 4 * 3600)}`,
    `SUMMARY:${icsText(`${card.bride} aur ${card.groom} ki shaadi`)}`,
    ...(card.venue ? [`LOCATION:${icsText(card.venue)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

/** Artwork in public/img, resized and converted by the Netlify Image CDN. */
export const art = (file: string, width: number) =>
  `/.netlify/images?url=/img/${file}&w=${width}&fm=webp`
