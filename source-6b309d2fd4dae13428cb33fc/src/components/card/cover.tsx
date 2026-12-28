import { useEffect, useRef, useState } from 'react'
import { art, letters, matchName, opensCard, type Card } from '@/lib/card'

type Stage = 'closed' | 'matched' | 'opening'

const DOOR = art('darwaza.jpg', 1344)

/** Long names need smaller type to stay on one line of the plaque. */
export const nameScale = (card: Card) => {
  const longest = Math.max(
    letters(card.bride).length,
    letters(card.groom).length,
  )
  return Math.min(1, 7 / longest)
}

function InkName({ name, inked }: { name: string; inked: number }) {
  return (
    <span className="block whitespace-nowrap">
      <span className="sr-only">{name}</span>
      <span aria-hidden="true">
        {letters(name).map((letter, index) => (
          <span
            key={index}
            className="ink-letter"
            data-inked={index < inked || undefined}
          >
            {letter}
          </span>
        ))}
      </span>
    </span>
  )
}

/** The palace doors. Typing either name inks it in and swings them open. */
export function Cover({
  card,
  onOpen,
  onGone,
}: {
  card: Card
  onOpen: () => void
  onGone: () => void
}) {
  const [typed, setTyped] = useState('')
  const [stage, setStage] = useState<Stage>('closed')
  const inputRef = useRef<HTMLInputElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const pending = timers.current
    // Phones would throw up the keyboard over the artwork, so only focus with a mouse.
    if (window.matchMedia('(pointer: fine)').matches) {
      inputRef.current?.focus({ preventScroll: true })
    }
    return () => pending.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const open = () => {
    if (stage !== 'closed') return
    setStage('matched')
    timers.current.push(
      window.setTimeout(() => {
        setStage('opening')
        onOpen()
      }, 750),
      window.setTimeout(onGone, 2900),
    )
  }

  const change = (value: string) => {
    if (stage !== 'closed') return
    setTyped(value)
    if (opensCard(card.bride, value) || opensCard(card.groom, value)) open()
  }

  const done = stage !== 'closed'
  const bride = done ? Infinity : (matchName(card.bride, typed) ?? 0)
  const groom = done ? Infinity : (matchName(card.groom, typed) ?? 0)
  const wrong = !done && typed.trim() !== '' && !bride && !groom
  const first = (name: string) => name.split(' ')[0]

  return (
    <div className="cover" data-stage={stage}>
      <div className="cover-leaf cover-leaf-left" aria-hidden="true">
        <img src={DOOR} alt="" fetchPriority="high" />
      </div>
      <div className="cover-leaf cover-leaf-right" aria-hidden="true">
        <img src={DOOR} alt="" />
      </div>

      <form
        className="plaque"
        onSubmit={(event) => {
          event.preventDefault()
          change(typed)
        }}
      >
        <p className="font-display text-xl text-secondary" lang="hi">
          शुभ विवाह
        </p>
        <p
          className="plaque-names"
          style={{ '--name-scale': nameScale(card) } as React.CSSProperties}
        >
          <InkName name={card.bride} inked={bride} />
          <span className="plaque-sang" lang="hi">
            संग
          </span>
          <InkName name={card.groom} inked={groom} />
        </p>

        <label
          htmlFor="cover-name"
          className="mt-5 block text-lg leading-snug font-medium"
        >
          Dulhan ya dulhe ka naam type karo, darwaza khul jaayega
        </label>
        <input
          ref={inputRef}
          id="cover-name"
          className="cover-input"
          data-wrong={wrong || undefined}
          value={typed}
          onChange={(event) => change(event.target.value)}
          readOnly={done}
          placeholder={`${first(card.bride)} ya ${first(card.groom)}`}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="go"
          aria-describedby="cover-hint"
          aria-invalid={wrong}
        />
        <p id="cover-hint" role="status" className="mt-2 min-h-6 text-base">
          {done
            ? 'Swagat hai!'
            : wrong
              ? `Yeh naam card par nahi hai. ${first(card.bride)} ya ${first(card.groom)} likho.`
              : ''}
        </p>
        <button
          type="button"
          className="text-link mt-1"
          onClick={open}
          disabled={done}
        >
          Bina type kiye kholo
        </button>
      </form>
    </div>
  )
}
