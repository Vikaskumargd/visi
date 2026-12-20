import assert from 'node:assert/strict'
import test from 'node:test'
import { defaults, restore, gestureBlock } from './setup.ts'

test('gestures respect activity until the visitor switches explicitly', () => {
  const { visi } = restore({ ...defaults, activity: 'thinking' })
  assert.equal(gestureBlock(visi.state, 'hard-nod'), 'activity')
  assert.equal(visi.state.activity, 'thinking')
  visi.listen()
  assert.equal(gestureBlock(visi.state, 'glance'), null)
  assert.equal(gestureBlock(visi.state, 'hard-nod'), 'activity')
  assert.equal(gestureBlock(visi.state, 'random'), 'activity')
  visi.speak()
  assert.equal(gestureBlock(visi.state, 'hard-nod'), null)
  visi.form('ball')
  assert.equal(gestureBlock(visi.state, 'hard-nod'), 'ball')
})

test('restoring a setup restarts a timed feeling and drops transient actions', () => {
  const saved = JSON.stringify({
    ...defaults,
    feeling: 'warm',
    hold: 2,
    framing: 'face',
    activity: 'speaking',
    colours: { tint: '#abcdef' },
    gaze: 'target',
    targetLeft: true,
    voice: 0.7,
    gesture: 'tilt',
  })
  const before = Date.now()
  const { setup, visi } = restore(JSON.parse(saved))
  assert.equal(setup.framing, 'face')
  assert.equal(setup.colours.tint, '#abcdef')
  assert.equal(setup.targetLeft, true)
  assert.equal(visi.state.activity, 'speaking')
  assert.ok(visi.state.feeling.until >= before + 2000)
  assert.ok(visi.state.feeling.until <= Date.now() + 2000)
  assert.equal('voice' in setup, false)
  assert.equal('gesture' in setup, false)
  visi.feel(null)
})
