import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { saveCard } from '@/lib/browser-state'
import {
  cardLink,
  isValidDate,
  isValidTime,
  LIMITS,
  normaliseCard,
  type Card,
} from '@/lib/card'

type Errors = Partial<Record<keyof Card, string>>

const FIELDS: {
  name: Exclude<keyof Card, 'message'>
  label: string
  type?: string
  max?: number
  wide?: boolean
}[] = [
  { name: 'bride', label: 'Dulhan ka naam', max: LIMITS.name },
  { name: 'groom', label: 'Dulhe ka naam', max: LIMITS.name },
  { name: 'date', label: 'Shaadi ki tareekh', type: 'date' },
  { name: 'time', label: 'Baraat ka time (India)', type: 'time' },
  { name: 'venue', label: 'Jagah aur sheher', max: LIMITS.venue, wide: true },
]

function validate(card: Card): Errors {
  const errors: Errors = {}
  if (!card.bride.trim()) errors.bride = 'Dulhan ka naam likho.'
  if (!card.groom.trim()) errors.groom = 'Dulhe ka naam likho.'
  if (!isValidDate(card.date)) errors.date = 'Tareekh chuno.'
  if (!isValidTime(card.time)) errors.time = 'Time chuno.'
  return errors
}

export function CardEditor({
  card,
  onReplay,
}: {
  card: Card
  onReplay: () => void
}) {
  const [draft, setDraft] = useState(card)
  const [errors, setErrors] = useState<Errors>({})
  const [link, setLink] = useState('')

  const edit = (name: keyof Card, value: string) => {
    setDraft((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    // The old link carries the old details, so take it away until they save again.
    setLink('')
  }

  const save = (event: React.FormEvent) => {
    event.preventDefault()
    const problems = validate(draft)
    setErrors(problems)
    const ready = normaliseCard(draft)
    const firstProblem = Object.keys(problems)[0]
    if (firstProblem || !ready) {
      document.getElementById(`card-${firstProblem}`)?.focus()
      return
    }
    saveCard(ready)
    setDraft(ready)
    setLink(cardLink(ready, window.location.origin))
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      toast.success('Link copy ho gaya')
    } catch {
      toast.error('Copy nahi hua. Link ko select karke copy karo.')
    }
  }

  const invite = `${draft.bride} aur ${draft.groom} ki shaadi mein aapka swagat hai. Naam type karo, darwaza khulega: ${link}`

  return (
    <section
      id="apna-card"
      className="bg-secondary px-5 py-20 text-secondary-foreground sm:px-10 sm:py-28"
    >
      <div className="mx-auto grid max-w-content gap-12 md:grid-cols-[1fr_1.4fr] md:gap-20">
        <div>
          <h2 className="font-display text-4xl leading-tight text-balance text-marigold sm:text-6xl">
            Apna card banao
          </h2>
          <p className="mt-5 max-w-[34ch] text-xl leading-relaxed">
            Naam, tareekh aur jagah bharo. Aapko ek link milega jo mehmaanon ko
            bhej sakte ho. Unhe yeh form nahi dikhega.
          </p>
        </div>

        <form noValidate onSubmit={save} className="editor-form">
          <div className="grid gap-5 sm:grid-cols-2">
            {FIELDS.map(({ name, label, type = 'text', max, wide }) => (
              <div key={name} className={wide ? 'sm:col-span-2' : undefined}>
                <Label htmlFor={`card-${name}`} className="text-base">
                  {label}
                </Label>
                <Input
                  id={`card-${name}`}
                  type={type}
                  maxLength={max}
                  value={draft[name]}
                  onChange={(event) => edit(name, event.target.value)}
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={errors[name] ? `error-${name}` : undefined}
                  className="mt-2 h-12 text-lg md:text-lg"
                />
                {errors[name] && (
                  <p id={`error-${name}`} className="mt-1 text-destructive">
                    {errors[name]}
                  </p>
                )}
              </div>
            ))}
            <div className="sm:col-span-2">
              <Label htmlFor="card-message" className="text-base">
                Mehmaanon ke liye do line
              </Label>
              <Textarea
                id="card-message"
                rows={3}
                maxLength={LIMITS.message}
                value={draft.message}
                onChange={(event) => edit('message', event.target.value)}
                className="mt-2 text-lg md:text-lg"
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto">
            Card save karo
          </Button>

          <div role="status">
            {link && (
              <div className="mt-6 border-t border-dashed border-primary pt-6">
                <Label htmlFor="card-link" className="text-base">
                  Card taiyaar hai. Yeh link bhejo:
                </Label>
                <Input
                  id="card-link"
                  readOnly
                  value={link}
                  onFocus={(event) => event.target.select()}
                  className="mt-2 h-12"
                />
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button type="button" onClick={copy}>
                    Link copy karo
                  </Button>
                  <Button type="button" variant="outline" asChild>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(invite)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp par bhejo
                    </a>
                  </Button>
                  <Button type="button" variant="outline" onClick={onReplay}>
                    Card khol kar dekho
                  </Button>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}
