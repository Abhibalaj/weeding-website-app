import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Drum, Flower2 } from 'lucide-react'
import { Baraat } from '@/components/card/baraat'
import { CardEditor } from '@/components/card/card-editor'
import { CountdownClock } from '@/components/card/countdown-clock'
import { Cover, nameScale } from '@/components/card/cover'
import { Invitation } from '@/components/card/invitation'
import { usePetals } from '@/components/card/petals'
import { Toran } from '@/components/card/toran'
import { Button } from '@/components/ui/button'
import { useNow, useSavedCard } from '@/lib/browser-state'
import {
  cardFromSearch,
  countdown,
  dateParts,
  DEFAULT_CARD,
  parseCardSearch,
  timeLabel,
} from '@/lib/card'
import { startDhol } from '@/lib/dhol'

export const Route = createFileRoute('/')({
  validateSearch: parseCardSearch,
  head: ({ match }) => {
    const card = cardFromSearch(match.search) ?? DEFAULT_CARD
    const date = dateParts(card.date)
    const title = `${card.bride} aur ${card.groom} ki shaadi`
    const description = `${date.day} ${date.month} ${date.year}, ${timeLabel(card.time)}. Naam type karo aur darwaza kholo.`
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
      ],
    }
  },
  component: WeddingCard,
})

function WeddingCard() {
  const invited = cardFromSearch(Route.useSearch())
  const saved = useSavedCard()
  const card = invited ?? saved ?? DEFAULT_CARD
  const now = useNow()
  const left = now === null ? null : countdown(card, now)

  const [door, setDoor] = useState<'shut' | 'opening' | 'gone'>('shut')
  const [dhol, setDhol] = useState(false)
  const stopDhol = useRef<(() => void) | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const { canvasRef, shower } = usePetals()

  useEffect(() => () => stopDhol.current?.(), [])

  const phase = left?.phase
  useEffect(() => {
    if (door === 'gone' && phase === 'arrived') shower(260)
  }, [door, phase, shower])

  const silence = () => {
    stopDhol.current?.()
    stopDhol.current = null
    setDhol(false)
  }

  const toggleDhol = () => {
    if (stopDhol.current) return silence()
    stopDhol.current = startDhol()
    setDhol(true)
    shower(40)
  }

  const replay = () => {
    silence()
    window.scrollTo({ top: 0, behavior: 'instant' })
    setDoor('shut')
  }

  return (
    <>
      <main
        inert={door === 'shut'}
        className={door === 'gone' ? undefined : 'h-svh overflow-hidden'}
      >
        <section className="flex min-h-svh flex-col overflow-hidden bg-marigold">
          <Toran />
          <div className="mx-auto grid w-full max-w-content flex-1 content-center gap-x-16 gap-y-8 px-5 py-6 sm:px-10 md:grid-cols-[1.2fr_1fr] md:items-center">
            <h1
              ref={heading}
              tabIndex={-1}
              className="hero-names"
              style={{ '--name-scale': nameScale(card) } as React.CSSProperties}
            >
              <span className="block">{card.bride}</span>{' '}
              <span className="hero-sang" lang="hi">
                संग
              </span>{' '}
              <span className="hero-groom">{card.groom}</span>
            </h1>
            <CountdownClock left={left} />
          </div>

          <div className="mx-auto flex w-full max-w-content flex-wrap items-center gap-3 px-5 pb-2 sm:px-10">
            <Button size="lg" onClick={toggleDhol} aria-pressed={dhol}>
              <Drum aria-hidden="true" />
              {dhol ? 'Dhol roko' : 'Dhol bajao'}
            </Button>
            <Button size="lg" variant="secondary" onClick={() => shower(160)}>
              <Flower2 aria-hidden="true" />
              Phool barsao
            </Button>
            {!invited && (
              <a href="#apna-card" className="text-link px-1 py-2 text-lg">
                Apna card banao
              </a>
            )}
          </div>

          <Baraat
            progress={left?.progress ?? 0}
            walking={door !== 'shut' && left !== null}
            dhol={dhol}
            onTap={() => shower(50)}
          />
          <p className="bg-primary px-5 pt-1 pb-10 text-center text-lg font-medium text-primary-foreground">
            {!left
              ? 'Baraat nikal rahi hai'
              : left.phase === 'coming'
                ? `Baraat ne ${Math.floor(left.progress * 100)}% raasta tay kar liya hai`
                : 'Baraat mandap par pahunch gayi hai'}
          </p>
        </section>

        <Invitation card={card} />
        {!invited && (
          <CardEditor
            // Remount once after hydration, when the saved card becomes readable.
            key={now === null ? 'server' : 'browser'}
            card={card}
            onReplay={replay}
          />
        )}
      </main>

      {door !== 'gone' && (
        <Cover
          card={card}
          onOpen={() => {
            setDoor('opening')
            shower(220)
          }}
          onGone={() => {
            setDoor('gone')
            heading.current?.focus({ preventScroll: true })
          }}
        />
      )}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-40 size-full"
        aria-hidden="true"
      />
    </>
  )
}
