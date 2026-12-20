import { useEffect, useState } from 'react'
import { useVisi } from 'visi-react'
import { defaults, playFeeling, restore } from './setup.ts'
import type { VisiStore } from 'visi-react'
import type { Setup } from './setup.ts'

export type Playground = ReturnType<typeof usePlayground>

function applyChanges(visi: VisiStore, next: Setup, patch: Partial<Setup>) {
  if (patch.figure || patch.head || patch.body) {
    visi.character({ figure: next.figure, head: next.head, body: next.body })
  }
  if (patch.spikiness !== undefined) visi.setSpikiness(next.spikiness)
  if (patch.restingMood) visi.setRestingMood(next.restingMood)
  if (
    'feeling' in patch ||
    'over' in patch ||
    'hold' in patch ||
    'settleMotion' in patch
  ) {
    playFeeling(visi, next)
  }
}

function useUnfolding() {
  const [unfolding, setUnfolding] = useState(false)
  useEffect(() => {
    if (!unfolding) return
    // Public form changes before the renderer finishes returning from the ball.
    const timer = setTimeout(() => setUnfolding(false), 2000)
    return () => clearTimeout(timer)
  }, [unfolding])
  return [unfolding, setUnfolding] as const
}

export function usePlayground() {
  const [session, setSession] = useState(() => restore(defaults))
  const { visi } = session
  const state = useVisi(visi)
  const setup = {
    ...session.setup,
    feeling: state.feeling ? session.setup.feeling : null,
  }
  const active = setup.feeling ?? setup.restingMood
  const [unfolding, setUnfolding] = useUnfolding()
  const [voice, setLevel] = useState<number | null>(null)

  function load(next: Setup) {
    setSession(restore(next))
    setUnfolding(false)
    setLevel(null)
  }

  function change(patch: Partial<Setup>) {
    const next = { ...setup, ...patch }
    // Construction-only options require a fresh store. Keep the remaining hold time.
    if (patch.colours || patch.form || patch.gaze) {
      const replacement = restore(next, state.feeling?.until)
      setUnfolding(false)
      replacement.visi.voice(voice)
      setSession(replacement)
      return
    }
    if (patch.activity && patch.activity !== state.activity) {
      visi.load({ activity: patch.activity })
      if (state.form === 'ball' && visi.state.form === 'figure')
        setUnfolding(true)
      if (patch.activity === 'working') setUnfolding(false)
      setLevel(null)
    }
    applyChanges(visi, next, patch)
    setSession({ setup: next, visi })
  }

  function setVoice(level: number | null) {
    visi.voice(level)
    setLevel(level)
  }

  return {
    setup,
    state,
    visi,
    load,
    change,
    voice,
    setVoice,
    unfolding,
    character:
      setup.head || setup.body ? `${state.head} / ${state.body}` : setup.figure,
    expression: typeof active === 'string' ? active : 'custom',
  }
}
