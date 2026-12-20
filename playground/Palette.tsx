import type { FeelingName } from 'visi-react'
import type { Setup } from './setup.ts'
import type { Playground } from './usePlayground.ts'

export function Palette({
  name,
  colours,
  change,
}: {
  name: FeelingName
  colours: Setup['colours']
  change: Playground['change']
}) {
  const palette = colours.feelings?.[name]
  function replace(stops?: string[]) {
    const feelings = { ...colours.feelings }
    if (stops) feelings[name] = stops
    else delete feelings[name]
    change({ colours: { ...colours, feelings } })
  }
  return (
    <>
      <label>
        Override {name}{' '}
        <input
          type="checkbox"
          checked={!!palette}
          onChange={(e) =>
            replace(
              e.target.checked ? ['#9fd8ff', '#3b6cff', '#1b2a6b'] : undefined,
            )
          }
        />
      </label>
      {palette && <Stops palette={palette} replace={replace} />}
    </>
  )
}

function Stops({
  palette,
  replace,
}: {
  palette: string[]
  replace: (stops: string[]) => void
}) {
  return (
    <>
      <p>From the crown to the base</p>
      {Array.from(palette.entries(), ([position, colour]) => (
        <label key={position}>
          Colour {position + 1}
          <input
            type="color"
            value={colour}
            onChange={(e) =>
              replace(
                palette.map((c, j) => (j === position ? e.target.value : c)),
              )
            }
          />
        </label>
      ))}
      <button type="button" onClick={() => replace([...palette, '#ffffff'])}>
        Add colour
      </button>
      <button
        type="button"
        disabled={palette.length <= 2}
        onClick={() => replace(palette.slice(0, -1))}
      >
        Remove last
      </button>
    </>
  )
}
