import { Bookmark, CodeXml, Layers } from 'lucide-react'

const repo = 'https://github.com/joshkim456/visi'

export function Header({ open }: { open: (mode: 'load' | 'save') => void }) {
  return (
    <header>
      <h1>
        <b>visi</b> Playground
      </h1>
      <button
        type="button"
        aria-label="Saved setups"
        onClick={() => open('load')}
      >
        <Layers /> <span>Saved setups</span>
      </button>
      <a href={`${repo}#usage`} target="_blank" rel="noreferrer">
        Docs
      </a>
      <a href={repo} target="_blank" rel="noreferrer" aria-label="GitHub">
        <CodeXml /> <span>GitHub</span>
      </a>
      <button type="button" className="primary" onClick={() => open('save')}>
        <Bookmark /> Save<span>setup</span>
      </button>
    </header>
  )
}
