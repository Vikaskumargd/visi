import { ACCENT_NAMES } from 'visi-react'
import { Pick, Slider } from './fields.tsx'
import { gestureBlock, listeningAccents } from './setup.ts'
import type { Playground } from './usePlayground.ts'

type Props = Playground & { noMotion: boolean }

export function Gestures(props: Props) {
  const { setup, change } = props
  return (
    <>
      <Pick
        label="Accent"
        choices={[...ACCENT_NAMES, 'random']}
        value={setup.accent}
        onChange={(accent) => change({ accent })}
      />
      <Pick
        label="Side"
        choices={['alternate', 'left', 'right']}
        value={setup.side}
        onChange={(side) => change({ side })}
      />
      <Slider
        label="Size"
        max={3}
        step={0.05}
        value={setup.strength}
        onChange={(strength) => change({ strength })}
      />
      <Slider
        label="Speed"
        min={0.25}
        max={4}
        step={0.05}
        value={setup.speed}
        onChange={(speed) => change({ speed })}
      />
      <Slider
        label="Lead"
        max={2}
        step={0.05}
        unit="s"
        value={setup.lead}
        onChange={(lead) => change({ lead })}
      />
      <Playback {...props} />
    </>
  )
}

function Playback({
  setup,
  state,
  visi,
  change,
  unfolding,
  noMotion,
  voice,
  setVoice,
}: Props) {
  if (noMotion || setup.still)
    return <p>Gestures and voice motion are paused in still mode.</p>
  if (unfolding)
    return (
      <p role="status">
        The figure is unfolding. Gestures will be available shortly.
      </p>
    )
  const block = gestureBlock(state, setup.accent)
  if (block === 'ball')
    return (
      <>
        <p>Gestures need a visible figure.</p>
        <button type="button" onClick={() => change({ form: 'figure' })}>
          Show figure
        </button>
      </>
    )
  if (block === 'activity')
    return (
      <>
        <p>
          Speaking supports every gesture. Listening supports:{' '}
          {listeningAccents.join(', ')}.
        </p>
        <button type="button" onClick={() => change({ activity: 'speaking' })}>
          Switch to speaking
        </button>
      </>
    )
  function play() {
    visi.accent(setup.accent === 'random' ? undefined : setup.accent, {
      side: setup.side === 'alternate' ? undefined : setup.side,
      lead: setup.lead,
      speed: setup.speed,
      size: setup.strength,
    })
  }
  return (
    <>
      <button type="button" className="primary" onClick={play}>
        Play gesture
      </button>
      {setup.activity === 'speaking' && (
        <Voice voice={voice} setVoice={setVoice} />
      )}
    </>
  )
}

function Voice({ voice, setVoice }: Pick<Playground, 'voice' | 'setVoice'>) {
  return (
    <>
      <hr />
      <label>
        Automatic rhythm{' '}
        <input
          type="checkbox"
          checked={voice === null}
          onChange={(e) => setVoice(e.target.checked ? null : 0.5)}
        />
      </label>
      {voice !== null && (
        <Slider label="Voice level" value={voice} onChange={setVoice} />
      )}
    </>
  )
}
