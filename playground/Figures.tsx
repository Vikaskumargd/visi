import { FIGURE_NAMES } from 'visi-react'
import type { Playground } from './usePlayground.ts'

const figures = import.meta.glob<string>('../.github/readme/figures/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function Figures({ character, change }: Playground) {
  return (
    <section>
      <h2>
        Figure <small>0{FIGURE_NAMES.length}</small>
      </h2>
      <div className="figures">
        {FIGURE_NAMES.map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={character === name}
            onClick={() =>
              change({ figure: name, head: undefined, body: undefined })
            }
          >
            <img
              alt=""
              src={figures[`../.github/readme/figures/${name}.webp`]}
            />
            {name}
          </button>
        ))}
      </div>
    </section>
  )
}
