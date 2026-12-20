export function Slider({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.01,
  unit = '',
  onChange,
}: {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  unit?: string
  onChange: (value: number) => void
}) {
  return (
    <label className="slider">
      <span>
        {label}{' '}
        <span className="value">
          {value}
          {unit}
        </span>
      </span>
      <input
        aria-label={label}
        type="range"
        {...{ min, max, step, value }}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
    </label>
  )
}

export function Pick<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string
  value: T
  choices: readonly T[]
  onChange: (value: T) => void
}) {
  return (
    <label>
      {label}
      <select
        value={value}
        onChange={(e) => onChange(choices[e.target.selectedIndex])}
      >
        {choices.map((choice) => (
          <option key={choice} value={choice}>
            {choice.replaceAll('-', ' ')}
          </option>
        ))}
      </select>
    </label>
  )
}
