import { art } from '@/lib/card'

/** Position of each figure in the original artwork, in pixels. */
const ORIGIN = { x: 50, width: 1393, floor: 568, height: 497 }
const FIGURES = [
  { file: 'mahila.png', x: 50, y: 236, w: 346, h: 330, move: 'sway' },
  { file: 'chhatri.png', x: 375, y: 71, w: 243, h: 495, move: 'walk' },
  { file: 'dulha.png', x: 492, y: 153, w: 364, h: 413, move: 'trot' },
  { file: 'trumpet.png', x: 849, y: 248, w: 167, h: 318, move: 'walk' },
  { file: 'dhol.png', x: 988, y: 253, w: 158, h: 315, move: 'sway' },
  { file: 'nartak1.png', x: 1134, y: 231, w: 171, h: 336, move: 'jump' },
  { file: 'nartak2.png', x: 1276, y: 228, w: 167, h: 338, move: 'jump' },
]

const percent = (part: number, whole: number) =>
  `${((part / whole) * 100).toFixed(2)}%`

/** The procession walks from the left edge to the mandap as the date gets closer. */
export function Baraat({
  progress,
  walking,
  dhol,
  onTap,
}: {
  progress: number
  walking: boolean
  dhol: boolean
  onTap: () => void
}) {
  return (
    <div className="scene" data-dhol={dhol || undefined} onClick={onTap}>
      <img
        className="scene-mandap"
        src={art('mandap.png', 800)}
        width={800}
        height={824}
        alt="Phoolon se saja mandap, jismein dulhan jaimala lekar intezaar kar rahi hai"
      />
      <div
        className="scene-baraat"
        role="img"
        aria-label="Baraat: ghodi par dulha, dholwala, trumpet aur naachte hue rishtedaar"
        style={{ '--p': walking ? progress : -1.6 } as React.CSSProperties}
      >
        {FIGURES.map((figure, index) => (
          <img
            key={figure.file}
            src={art(figure.file, figure.w)}
            alt=""
            className={`figure figure-${figure.move}`}
            style={{
              left: percent(figure.x - ORIGIN.x, ORIGIN.width),
              bottom: percent(
                Math.max(0, ORIGIN.floor - figure.y - figure.h),
                ORIGIN.height,
              ),
              width: percent(figure.w, ORIGIN.width),
              animationDelay: `${-index * 0.17}s`,
            }}
          />
        ))}
      </div>
      <div className="scene-road" aria-hidden="true" />
    </div>
  )
}
