import type { Countdown } from '@/lib/card'

const pad = (value: number) => String(value).padStart(2, '0')

function Digits({ value }: { value: string }) {
  return (
    <span className="digits">
      <span key={value} className="digit-drop">
        {value}
      </span>
    </span>
  )
}

export function CountdownClock({ left }: { left: Countdown | null }) {
  if (left && left.phase !== 'coming') {
    const arrived = left.phase === 'arrived'
    return (
      <div>
        <p className="font-display text-6xl leading-none text-balance sm:text-8xl">
          {arrived ? 'Baraat aa gayi!' : 'Shaadi ho gayi!'}
        </p>
        <p className="mt-4 text-xl">
          {arrived
            ? 'Dhol ki awaaz suno aur jaldi mandap mein aa jao.'
            : 'Aapke pyaar aur aashirvaad ke liye dil se shukriya.'}
        </p>
      </div>
    )
  }

  return (
    <div role="timer" aria-live="off">
      <p className="text-xl font-semibold">Baraat aane mein baaki</p>
      <p className="mt-1 flex items-end gap-3">
        <span className="font-display text-[clamp(5.5rem,15vw,12rem)] leading-[0.82]">
          <Digits value={left ? String(left.days) : '--'} />
        </span>
        <span className="pb-1 text-2xl font-semibold sm:text-3xl">din</span>
      </p>
      <dl className="mt-4 flex gap-6 sm:gap-8">
        {[
          ['ghante', left?.hours],
          ['minute', left?.minutes],
          ['second', left?.seconds],
        ].map(([unit, value]) => (
          <div key={unit} className="flex flex-col-reverse">
            <dt className="text-base font-medium">{unit}</dt>
            <dd className="font-display text-4xl leading-none sm:text-6xl">
              <Digits value={typeof value === 'number' ? pad(value) : '--'} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
