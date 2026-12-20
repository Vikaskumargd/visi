import { useEffect, useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
import { defaults, savedSetups, type Setup } from "./setup.ts";

const key = "visi.playground.setups.v1";
const examples: Record<string, Partial<Setup>> = {
  "Curious listener": { figure: "sprout", feeling: "curious", activity: "listening" },
  "Warm welcome": { figure: "lantern", feeling: "warm", activity: "speaking" },
  "Deep thought": { figure: "warden", feeling: "unsure", activity: "thinking", framing: "face" },
};

function read() {
  try {
    return savedSetups.parse(JSON.parse(localStorage.getItem(key) ?? "[]"));
  } catch {
    return null;
  }
}

export function Library({ mode, setup, load, close }: {
  mode: "save" | "load"; setup: Setup; load: (s: Setup) => void; close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState(read);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const title = mode === "save" ? "Save setup" : "Saved setups";
  const trimmed = name.trim();
  const exists = items?.some(item => item.name === trimmed);
  useEffect(() => { dialog.current?.showModal(); }, []);

  function write(next: NonNullable<typeof items>) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setItems(next);
      setError("");
      return true;
    } catch {
      setError("Couldn’t save changes. Check browser storage permissions and space.");
      return false;
    }
  }

  return <dialog ref={dialog} aria-label={title} onClose={close}>
    <div className="row"><strong>{title}</strong><button aria-label="Close" onClick={close}><X /></button></div>
    {items === null && <p role="alert">Saved setups are unreadable. Check this browser’s site storage.</p>}
    {mode === "save" ? <form onSubmit={e => {
      e.preventDefault();
      if (items && trimmed && write([{ name: trimmed, setup }, ...items.filter(i => i.name !== trimmed)])) close();
    }}>
      <p>Saved only in this browser.</p>
      <input autoFocus required aria-label="Setup name" placeholder="Setup name" value={name} maxLength={60}
        onChange={e => setName(e.target.value)} />
      <button className="primary" disabled={!items || !trimmed}>{exists ? "Replace setup" : "Save"}</button>
    </form> : <>
      {items?.length === 0 && <p>No setups saved in this browser yet.</p>}
      {items?.map(item => <div className="row" key={item.name}>
        <button onClick={() => { load(item.setup); close(); }}>{item.name}</button>
        <button aria-label={`Delete ${item.name}`} onClick={() => {
          if (confirm(`Delete “${item.name}”?`)) write(items.filter(i => i !== item));
        }}><Trash2 /></button>
      </div>)}
      <h2>Examples</h2>
      {Object.entries(examples).map(([name, example]) =>
        <button key={name} onClick={() => { load({ ...defaults, ...example }); close(); }}>{name}</button>)}
    </>}
    {error && <p role="alert">{error}</p>}
  </dialog>;
}
