import { useState, useSyncExternalStore } from 'react'
import { BODY_NAMES, FEELING_NAMES, HEAD_NAMES, type Pad } from 'visi-react'
import { Gestures } from './Gestures.tsx'
import { Palette } from './Palette.tsx'
import { Pick, Slider } from './fields.tsx'
import type { Setup } from './setup.ts'
import type { Playground } from './usePlayground.ts'

type Change = (patch: Partial<Setup>) => void

function Mood({
  label,
  value,
  onChange,
}: {
  label: string
  value: Setup['restingMood']
  onChange: (value: Setup['restingMood']) => void
}) {
  return (
    <>
      <Pick
        label={label}
        value={typeof value === 'string' ? value : 'custom'}
        choices={[...FEELING_NAMES, 'custom'] as const}
        onChange={(v) =>
          onChange(
            v === 'custom' ? { pleasure: 0, arousal: 0, dominance: 0 } : v,
          )
        }
      />
      {typeof value !== 'string' &&
        (['pleasure', 'arousal', 'dominance'] satisfies (keyof Pad)[]).map(
          (axis) => (
            <Slider
              key={axis}
              label={axis}
              min={-1}
              value={value[axis]}
              onChange={(n) => onChange({ ...value, [axis]: n })}
            />
          ),
        )}
    </>
  )
}

function Colours({ setup, change }: { setup: Setup; change: Change }) {
  const { colours } = setup
  const active = setup.feeling ?? setup.restingMood
  const name = typeof active === 'string' ? active : null
  return (
    <>
      <Slider
        label="Hue rotation"
        max={360}
        step={1}
        unit="°"
        value={colours.turn ?? 0}
        onChange={(turn) => change({ colours: { ...colours, turn } })}
      />
      <label>
        Tint{' '}
        <input
          type="checkbox"
          checked={!!colours.tint}
          onChange={(e) =>
            change({
              colours: {
                ...colours,
                tint: e.target.checked ? '#3b6cff' : undefined,
              },
            })
          }
        />
      </label>
      {colours.tint && (
        <label>
          Tint colour{' '}
          <input
            type="color"
            value={colours.tint}
            onChange={(e) =>
              change({ colours: { ...colours, tint: e.target.value } })
            }
          />
        </label>
      )}
      {name ? (
        <Palette name={name} colours={colours} change={change} />
      ) : (
        <p>Choose a named feeling to edit its colours.</p>
      )}
      <button type="button" onClick={() => change({ colours: {} })}>
        Reset colours
      </button>
    </>
  )
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function watchMotion(update: () => void) {
  reduced.addEventListener('change', update)
  return () => reduced.removeEventListener('change', update)
}

export function Advanced(playground: Playground) {
  const [panel, setPanel] = useState('Character')
  const noMotion = useSyncExternalStore(watchMotion, () => reduced.matches)
  return (
    <section className="advanced">
      <div className="tabs">
        {['Character', 'Feeling', 'Colours', 'View', 'Gestures'].map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={panel === name}
            onClick={() => setPanel(name)}
          >
            {name}
          </button>
        ))}
      </div>
      {panel === 'Character' && <Character {...playground} />}
      {panel === 'Feeling' && <Feeling {...playground} />}
      {panel === 'Colours' && <Colours {...playground} />}
      {panel === 'View' && <View {...playground} noMotion={noMotion} />}
      {panel === 'Gestures' && <Gestures {...playground} noMotion={noMotion} />}
    </section>
  )
}

function Character({ state, setup, change }: Playground) {
  return (
    <>
      <Pick
        label="Head"
        choices={HEAD_NAMES}
        value={state.head}
        onChange={(head) => change({ head })}
      />
      <Pick
        label="Body"
        choices={BODY_NAMES}
        value={state.body}
        onChange={(body) => change({ body })}
      />
      <Pick
        label="Form"
        choices={['auto', 'figure', 'ball']}
        value={setup.form}
        onChange={(form) => change({ form })}
      />
      <p>
        Auto changes to a ball after 0.6 seconds of working. Figure keeps the
        body visible.
      </p>
      <Slider
        label="Spikiness"
        value={setup.spikiness}
        onChange={(spikiness) => change({ spikiness })}
      />
    </>
  )
}

function Feeling({ setup, change }: Playground) {
  return (
    <>
      <Mood
        label="Feeling"
        value={setup.feeling ?? setup.restingMood}
        onChange={(feeling) => change({ feeling })}
      />
      <Slider
        label="Transition"
        value={setup.over}
        min={0.2}
        max={2}
        step={0.01}
        unit="s"
        onChange={(over) => change({ over })}
      />
      <label>
        Hold (seconds){' '}
        <input
          type="number"
          min={0}
          max={2147483}
          step="any"
          placeholder="Until changed"
          value={setup.hold ?? ''}
          onChange={({ target }) => {
            if (target.validity.valid)
              change({
                hold: target.value === '' ? null : target.valueAsNumber,
              })
          }}
        />
      </label>
      <p>
        Leave empty to hold until changed. Timed feelings include the
        transition.
      </p>
      <label>
        Settle motion{' '}
        <input
          type="checkbox"
          checked={setup.settleMotion}
          onChange={(e) => change({ settleMotion: e.target.checked })}
        />
      </label>
      <hr />
      <Mood
        label="Resting mood"
        value={setup.restingMood}
        onChange={(restingMood) => change({ restingMood })}
      />
      <button type="button" onClick={() => change({ feeling: null })}>
        Return to resting mood
      </button>
    </>
  )
}

function View({ setup, change, noMotion }: Playground & { noMotion: boolean }) {
  return (
    <>
      <Pick
        label="Gaze"
        choices={['pointer', 'forward', 'coordinates', 'target']}
        value={setup.gaze}
        onChange={(gaze) => change({ gaze })}
      />
      {setup.gaze === 'coordinates' && (
        <>
          <Slider
            label="Horizontal"
            min={-1}
            value={setup.x}
            onChange={(x) => change({ x })}
          />
          <Slider
            label="Vertical"
            min={-1}
            value={setup.y}
            onChange={(y) => change({ y })}
          />
        </>
      )}
      {setup.gaze === 'target' && (
        <p>Press “Look here” in the preview to move the target.</p>
      )}
      <Slider
        label="Scale"
        value={setup.size}
        min={25}
        max={100}
        step={1}
        unit="%"
        onChange={(size) => change({ size })}
      />
      <label>
        Background{' '}
        <input
          type="color"
          value={setup.background}
          onChange={(e) => change({ background: e.target.value })}
        />
      </label>
      <label>
        Still mode{' '}
        <input
          type="checkbox"
          checked={setup.still || noMotion}
          disabled={noMotion}
          onChange={(e) => change({ still: e.target.checked })}
        />
      </label>
      {noMotion && <p>Your device requests reduced motion.</p>}
    </>
  )
}
