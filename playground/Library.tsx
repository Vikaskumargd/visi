import { Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { defaults, savedSetups, type Setup } from './setup.ts'

const key = 'visi.playground.setups.v1'
const examples: Record<string, Partial<Setup>> = {
  'Curious listener': {
    figure: 'sprout',
    feeling: 'curious',
    activity: 'listening',
  },
  'Warm welcome': { figure: 'lantern', feeling: 'warm', activity: 'speaking' },
  'Deep thought': {
    figure: 'warden',
    feeling: 'unsure',
    activity: 'thinking',
    framing: 'face',
  },
}

function read() {
  try {
    return savedSetups.parse(JSON.parse(localStorage.getItem(key) ?? '[]'))
  } catch {
    return null
  }
}

type LibraryProps = {
  mode: 'save' | 'load'
  setup: Setup
  load: (s: Setup) => void
  close: () => void
}
type Items = NonNullable<ReturnType<typeof read>>

export function Library({ mode, setup, load, close }: LibraryProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [items, setItems] = useState(read)
  const [error, setError] = useState('')
  const title = mode === 'save' ? 'Save setup' : 'Saved setups'
  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  function write(next: NonNullable<typeof items>) {
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setItems(next)
      setError('')
      return true
    } catch {
      setError(
        'Couldn’t save changes. Check browser storage permissions and space.',
      )
      return false
    }
  }

  return (
    <dialog ref={dialog} aria-label={title} onClose={close}>
      <div className="row">
        <strong>{title}</strong>
        <button type="button" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {items === null && (
        <p role="alert">
          Saved setups are unreadable. Check this browser’s site storage.
        </p>
      )}
      {mode === 'save' ? (
        <SaveForm
          items={items}
          save={(name) => {
            if (
              items &&
              write([{ name, setup }, ...items.filter((i) => i.name !== name)])
            )
              close()
          }}
        />
      ) : (
        <SetupList
          items={items}
          write={write}
          select={(chosen) => {
            load(chosen)
            close()
          }}
        />
      )}
      {error && <p role="alert">{error}</p>}
    </dialog>
  )
}

function SaveForm({
  items,
  save,
}: {
  items: Items | null
  save: (name: string) => void
}) {
  const [name, setName] = useState('')
  const trimmed = name.trim()
  const exists = items?.some((item) => item.name === trimmed)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (trimmed) save(trimmed)
      }}
    >
      <p>Saved only in this browser.</p>
      <input
        required
        aria-label="Setup name"
        placeholder="Setup name"
        value={name}
        maxLength={60}
        onChange={(e) => setName(e.target.value)}
      />
      <button type="submit" className="primary" disabled={!items || !trimmed}>
        {exists ? 'Replace setup' : 'Save'}
      </button>
    </form>
  )
}

function SetupList({
  items,
  write,
  select,
}: {
  items: Items | null
  write: (next: Items) => void
  select: (setup: Setup) => void
}) {
  return (
    <>
      {items?.length === 0 && <p>No setups saved in this browser yet.</p>}
      {items?.map((item) => (
        <div className="row" key={item.name}>
          <button type="button" onClick={() => select(item.setup)}>
            {item.name}
          </button>
          <button
            type="button"
            aria-label={`Delete ${item.name}`}
            onClick={() => {
              if (confirm(`Delete “${item.name}”?`))
                write(items.filter((i) => i !== item))
            }}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <h2>Examples</h2>
      {Object.entries(examples).map(([name, example]) => (
        <button
          type="button"
          key={name}
          onClick={() => select({ ...defaults, ...example })}
        >
          {name}
        </button>
      ))}
    </>
  )
}
