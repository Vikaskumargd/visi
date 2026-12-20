import {
  ACCENT_NAMES,
  ACTIVITY_NAMES,
  BODY_NAMES,
  FEELING_NAMES,
  FIGURE_NAMES,
  HEAD_NAMES,
  createVisi,
  type AccentName,
  type VisiState,
  type VisiStore,
} from 'visi-react'
import { z } from 'zod'

const axis = z.number().min(-1).max(1)
const feeling = z.union([
  z.enum(FEELING_NAMES),
  z.object({
    pleasure: axis,
    arousal: axis,
    dominance: axis,
  }),
])
const colour = z.string().regex(/^#[\da-f]{6}$/i)
const setupSchema = z.object({
  figure: z.enum(FIGURE_NAMES),
  head: z.enum(HEAD_NAMES).optional(),
  body: z.enum(BODY_NAMES).optional(),
  feeling: feeling.nullable(),
  restingMood: feeling,
  activity: z.enum(ACTIVITY_NAMES),
  form: z.enum(['auto', 'figure', 'ball']),
  spikiness: z.number().min(0).max(1),
  framing: z.enum(['bust', 'face']),
  size: z.number().min(25).max(100),
  background: colour,
  gaze: z.enum(['pointer', 'forward', 'coordinates', 'target']),
  targetLeft: z.boolean().default(false),
  x: axis,
  y: axis,
  still: z.boolean(),
  over: z.number().min(0.2).max(2),
  hold: z.number().min(0).max(2147483).nullable(),
  settleMotion: z.boolean(),
  colours: z.object({
    turn: z.number().optional(),
    tint: colour.optional(),
    feelings: z
      .partialRecord(z.enum(FEELING_NAMES), z.array(colour).min(2))
      .optional(),
  }),
  accent: z.enum([...ACCENT_NAMES, 'random']),
  side: z.enum(['alternate', 'left', 'right']),
  speed: z.number().min(0.25).max(4),
  strength: z.number().min(0).max(3),
  lead: z.number().min(0).max(2),
})

export type Setup = z.infer<typeof setupSchema>
// The library exposes the accent names, but not the listening subset.
export const listeningAccents: readonly AccentName[] = [
  'soft-nod',
  'tilt',
  'shake',
  'glance',
]

export function gestureBlock(
  { activity, form }: VisiState,
  accent: Setup['accent'],
) {
  if (form === 'ball') return 'ball'
  if (activity === 'speaking') return null
  if (
    activity === 'listening' &&
    accent !== 'random' &&
    listeningAccents.includes(accent)
  )
    return null
  return 'activity'
}

export const savedSetups = z.array(
  z.object({ name: z.string(), setup: setupSchema }),
)
export const defaults: Setup = {
  figure: 'visitor',
  restingMood: 'calm',
  feeling: null,
  activity: 'idle',
  form: 'auto',
  spikiness: 0.3,
  framing: 'bust',
  size: 100,
  background: '#fdfaf1',
  gaze: 'pointer',
  targetLeft: false,
  x: 0,
  y: 0,
  still: false,
  over: 0.7,
  hold: null,
  settleMotion: false,
  colours: {},
  accent: 'soft-nod',
  side: 'alternate',
  speed: 1,
  strength: 1,
  lead: 0,
}

export function playFeeling(
  visi: VisiStore,
  setup: Setup,
  until?: number | null,
) {
  const hold =
    until == null
      ? (setup.hold ?? undefined)
      : Math.max(0, (until - Date.now()) / 1000)
  visi.feel(setup.feeling, {
    hold,
    over: setup.over,
    settleMotion: setup.settleMotion,
  })
}

export function restore(input: unknown, until?: number | null) {
  const setup = setupSchema.parse(input)
  const { figure, head, body, restingMood, spikiness, colours, form, gaze } =
    setup
  const visi = createVisi({
    figure,
    head,
    body,
    restingMood,
    spikiness,
    colours,
    ballWhileWorking: form === 'auto',
    followPointer: gaze === 'pointer',
  })
  visi.load({ activity: setup.activity })
  if (form !== 'auto') visi.form(form)
  if (setup.feeling) playFeeling(visi, setup, until)
  return { setup, visi }
}
