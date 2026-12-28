import { CalendarPlus, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { calendarFile, dateParts, timeLabel, type Card } from '@/lib/card'

function downloadCalendar(card: Card) {
  const url = URL.createObjectURL(
    new Blob([calendarFile(card)], { type: 'text/calendar;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = 'shaadi.ics'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Invitation({ card }: { card: Card }) {
  const date = dateParts(card.date)
  return (
    <section className="scallop relative bg-background px-5 py-20 sm:px-10 sm:py-28">
      <div className="mx-auto grid max-w-content gap-14 md:grid-cols-[1.25fr_1fr] md:gap-20">
        <div>
          <h2 className="font-display text-4xl leading-tight text-balance text-primary sm:text-6xl">
            Aapko aana hi padega
          </h2>
          {card.message && (
            <p className="mt-6 max-w-reading text-xl leading-relaxed text-pretty break-words sm:text-2xl sm:leading-relaxed">
              {card.message}
            </p>
          )}
          <p className="mt-8 font-display text-2xl break-words text-secondary">
            {card.bride} aur {card.groom}
          </p>
        </div>

        <div className="border-l-4 border-double border-primary pl-6 sm:pl-10">
          <p className="flex items-center gap-4">
            <span className="font-display text-8xl leading-none text-primary">
              {date.day}
            </span>
            <span className="text-xl leading-snug font-semibold">
              {date.month} {date.year}
              <br />
              {date.weekday}
            </span>
          </p>
          <p className="mt-6 text-xl">
            <span className="font-semibold">Baraat:</span>{' '}
            {timeLabel(card.time)}
          </p>
          {card.venue && (
            <p className="mt-1 text-xl break-words">
              <span className="font-semibold">Jagah:</span> {card.venue}
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => downloadCalendar(card)}>
              <CalendarPlus aria-hidden="true" />
              Calendar mein daalo
            </Button>
            {card.venue && (
              <Button size="lg" variant="outline" asChild>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(card.venue)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin aria-hidden="true" />
                  Raasta dekho
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
