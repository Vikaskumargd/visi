import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BriefcaseBusiness,
  Circle,
  Ellipsis,
  Mic,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import {
  ACTIVITY_NAMES,
  FEELING_NAMES,
  Visi,
  type FeelingName,
} from 'visi-react'
import { Figures } from './Figures.tsx'
import { Header } from './Header.tsx'
import { Library } from './Library.tsx'
import { Advanced } from './controls.tsx'
import { Slider } from './fields.tsx'
import { defaults } from './setup.ts'
import { usePlayground, type Playground } from './usePlayground.ts'

const icons = {
  idle: Circle,
  listening: Mic,
  thinking: Ellipsis,
  speaking: AudioLines,
  working: BriefcaseBusiness,
}
const webgl = Boolean(document.createElement('canvas').getContext('webgl'))

// The README sprite has six portraits in its first row and five in its second.
function Portrait({ name }: { name: FeelingName }) {
  const i = FEELING_NAMES.indexOf(name)
  const x = i < 6 ? 180 + i * 280 : 320 + (i - 6) * 280
  return (
    <span
      className="portrait"
      style={{ backgroundPosition: `${(x - 140) / 14.8}% ${i < 6 ? 0 : 90}%` }}
    />
  )
}

export function App() {
  const playground = usePlayground()
  const [advanced, setAdvanced] = useState(false)
  const [library, setLibrary] = useState<'save' | 'load' | null>(null)
  return (
    <>
      <Header open={setLibrary} />
      <main>
        <Stage
          playground={playground}
          advanced={advanced}
          toggle={() => setAdvanced(!advanced)}
        />
        <Feelings {...playground} />
        <aside
          key={String(advanced)}
          aria-label={advanced ? 'Advanced' : 'Quick controls'}
        >
          {advanced ? (
            <Advanced {...playground} />
          ) : (
            <QuickControls {...playground} />
          )}
        </aside>
      </main>
      {library && (
        <Library
          mode={library}
          setup={playground.setup}
          load={playground.load}
          close={() => setLibrary(null)}
        />
      )}
    </>
  )
}

function Stage({
  playground,
  advanced,
  toggle,
}: {
  playground: Playground
  advanced: boolean
  toggle: () => void
}) {
  const { character, expression, state, load, setup } = playground
  return (
    <section className="stage" aria-label="Live preview">
      <div className="toolbar">
        <div>
          <h2>
            <i /> Live preview
          </h2>
          <div className="status" aria-live="polite">
            {character} / {expression} / {state.activity}
          </div>
        </div>
        <button type="button" aria-label="Reset" onClick={() => load(defaults)}>
          <RotateCcw />
          <span>Reset</span>
        </button>
        <button type="button" aria-pressed={advanced} onClick={toggle}>
          {advanced ? <X /> : <SlidersHorizontal />}
          {advanced ? 'Quick controls' : 'Advanced'}
        </button>
      </div>
      <Preview {...playground} />
      <div className="caption">
        <span>
          {state.head} + {state.body} · {state.form}
        </span>
        <span>Scale {setup.size}%</span>
      </div>
    </section>
  )
}

function Preview({
  setup,
  visi,
  character,
  expression,
  state,
  change,
}: Playground) {
  const target = useRef<HTMLButtonElement>(null)
  return (
    <div className="canvas" style={{ background: setup.background }}>
      {webgl ? (
        <Visi
          visi={visi}
          framing={setup.framing}
          still={setup.still}
          label={`${character}, ${expression}, ${state.activity}`}
          style={{
            width: `${setup.size}%`,
            height: `${setup.size}%`,
            touchAction: 'pan-y',
          }}
          target={
            setup.gaze === 'coordinates'
              ? { x: setup.x, y: setup.y }
              : setup.gaze === 'target'
                ? target
                : null
          }
        />
      ) : (
        <p role="alert">
          WebGL is unavailable. Enable hardware acceleration and reload to see
          Visi.
        </p>
      )}
      {setup.gaze === 'target' && (
        <button
          type="button"
          ref={target}
          className="target"
          onClick={() => change({ targetLeft: !setup.targetLeft })}
          style={{ left: setup.targetLeft ? '15%' : '85%' }}
        >
          Look here
        </button>
      )}
    </div>
  )
}

function Feelings({ expression, change }: Playground) {
  const strip = useRef<HTMLDivElement>(null)
  const [canBack, setCanBack] = useState(false)
  const [canForward, setCanForward] = useState(true)
  function scroll(direction: number) {
    const el = strip.current
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8 })
  }
  return (
    <section className="feelings">
      <h2>
        Feeling <small>{FEELING_NAMES.length} expressions</small>
      </h2>
      <div
        className="strip"
        ref={strip}
        onScroll={({ currentTarget: el }) => {
          setCanBack(el.scrollLeft > 2)
          setCanForward(el.scrollLeft + el.clientWidth < el.scrollWidth - 2)
        }}
      >
        {FEELING_NAMES.map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={expression === name}
            onClick={() => change({ feeling: name })}
          >
            <Portrait name={name} />
            {name}
          </button>
        ))}
      </div>
      {canBack && (
        <button
          type="button"
          className="arrow back"
          aria-label="Previous expressions"
          onClick={() => scroll(-1)}
        >
          <ArrowLeft />
        </button>
      )}
      {canForward && (
        <button
          type="button"
          className="arrow"
          aria-label="More expressions"
          onClick={() => scroll(1)}
        >
          <ArrowRight />
        </button>
      )}
    </section>
  )
}

function QuickControls(playground: Playground) {
  const { state, change, setup } = playground
  return (
    <>
      <Figures {...playground} />
      <section>
        <h2>Activity</h2>
        {ACTIVITY_NAMES.map((name) => {
          const Icon = icons[name]
          return (
            <button
              type="button"
              key={name}
              className="activity"
              aria-pressed={state.activity === name}
              onClick={() => change({ activity: name })}
            >
              <Icon />
              {name}
            </button>
          )
        })}
      </section>
      <section>
        <h2>Framing</h2>
        <div className="switch">
          {(['bust', 'face'] as const).map((f) => (
            <button
              type="button"
              key={f}
              aria-pressed={setup.framing === f}
              onClick={() => change({ framing: f })}
            >
              {f}
            </button>
          ))}
        </div>
      </section>
      <section>
        <Slider
          label="Spikiness"
          value={setup.spikiness}
          onChange={(spikiness) => change({ spikiness })}
        />
      </section>
    </>
  )
}
