const SWAG = Array.from({ length: 12 }, (_, i) => {
  const t = i / 12
  return {
    x: Number((t * 132).toFixed(1)),
    y: Number((10 + Math.sin(t * Math.PI) * 26).toFixed(1)),
    ink: i % 2 ? 'var(--cream)' : 'var(--rani)',
  }
})

/** A repeating garland of flowers and mango leaves along the top edge. */
export function Toran() {
  return (
    <svg className="block h-16 w-full" aria-hidden="true">
      <defs>
        <pattern
          id="toran"
          width="132"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          {[-10, 0, 10].flatMap((tilt) =>
            [0, 132].map((x) => (
              <path
                key={`${tilt}-${x}`}
                d={`M${x} 8q9 22 0 46q-9 -24 0 -46`}
                transform={`rotate(${tilt * 1.6} ${x} 8)`}
                fill="var(--bottle)"
                stroke="var(--marigold)"
              />
            )),
          )}
          {[...SWAG, { x: 132, y: 10, ink: 'var(--rani)' }].map((flower) => (
            <circle
              key={flower.x}
              cx={flower.x}
              cy={flower.y}
              r="6.4"
              fill={flower.ink}
              stroke="var(--plum)"
              strokeWidth="1.2"
            />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="64" fill="url(#toran)" />
    </svg>
  )
}
