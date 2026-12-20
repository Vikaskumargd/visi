import { useState, useSyncExternalStore } from "react";
import {
  ACCENT_NAMES, BODY_NAMES, FEELING_NAMES, HEAD_NAMES, type Pad, type VisiStore,
} from "visi-react";
import { gestureBlock, listeningAccents, type Setup } from "./setup.ts";

type Change = (patch: Partial<Setup>) => void;

export function Slider({ label, value, min = 0, max = 1, step = 0.01, unit = "", onChange }: {
  label: string; value: number; min?: number; max?: number; step?: number; unit?: string;
  onChange: (value: number) => void;
}) {
  return <label className="slider">
    <span>{label} <output>{value}{unit}</output></span>
    <input aria-label={label} type="range" {...{ min, max, step, value }}
      onChange={e => onChange(e.target.valueAsNumber)} />
  </label>;
}

function Pick<T extends string>({ label, value, choices, onChange }: {
  label: string; value: T; choices: readonly T[]; onChange: (value: T) => void;
}) {
  return <label>{label}
    <select value={value} onChange={e => onChange(choices[e.target.selectedIndex])}>
      {choices.map(choice => <option key={choice} value={choice}>{choice.replaceAll("-", " ")}</option>)}
    </select>
  </label>;
}

function Mood({ label, value, onChange }: {
  label: string; value: Setup["restingMood"]; onChange: (value: Setup["restingMood"]) => void;
}) {
  return <>
    <Pick label={label} value={typeof value === "string" ? value : "custom"}
      choices={[...FEELING_NAMES, "custom"] as const}
      onChange={v => onChange(v === "custom" ? { pleasure: 0, arousal: 0, dominance: 0 } : v)} />
    {typeof value !== "string" && (["pleasure", "arousal", "dominance"] satisfies (keyof Pad)[]).map(axis =>
      <Slider key={axis} label={axis} min={-1} value={value[axis]} onChange={n => onChange({ ...value, [axis]: n })} />)}
  </>;
}

function Colours({ setup, change }: { setup: Setup; change: Change }) {
  const { colours } = setup;
  const active = setup.feeling ?? setup.restingMood;
  const name = typeof active === "string" ? active : null;
  const palette = name && colours.feelings?.[name];
  function replace(stops?: string[]) {
    if (!name) return;
    const feelings = { ...colours.feelings };
    if (stops) feelings[name] = stops;
    else delete feelings[name];
    change({ colours: { ...colours, feelings } });
  }
  return <>
    <Slider label="Hue rotation" max={360} step={1} unit="°" value={colours.turn ?? 0}
      onChange={turn => change({ colours: { ...colours, turn } })} />
    <label>Tint <input type="checkbox" checked={!!colours.tint}
      onChange={e => change({ colours: { ...colours, tint: e.target.checked ? "#3b6cff" : undefined } })} /></label>
    {colours.tint && <label>Tint colour <input type="color" value={colours.tint}
      onChange={e => change({ colours: { ...colours, tint: e.target.value } })} /></label>}
    {name ? <label>Override {name} <input type="checkbox" checked={!!palette}
      onChange={e => replace(e.target.checked ? ["#9fd8ff", "#3b6cff", "#1b2a6b"] : undefined)} /></label>
      : <p>Choose a named feeling to edit its colours.</p>}
    {palette && <>
      <p>From the crown to the base</p>
      {palette.map((colour, i) => <label key={i}>Colour {i + 1}
        <input type="color" value={colour} onChange={e => replace(palette.map((c, j) => j === i ? e.target.value : c))} />
      </label>)}
      <button onClick={() => replace([...palette, "#ffffff"])}>Add colour</button>
      <button disabled={palette.length <= 2} onClick={() => replace(palette.slice(0, -1))}>Remove last</button>
    </>}
    <button onClick={() => change({ colours: {} })}>Reset colours</button>
  </>;
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function watchMotion(update: () => void) {
  reduced.addEventListener("change", update);
  return () => reduced.removeEventListener("change", update);
}

export function Advanced({ setup, visi, change, voice, setVoice, unfolding }: {
  unfolding: boolean;
  setup: Setup; visi: VisiStore; change: Change; voice: number | null; setVoice: (level: number | null) => void;
}) {
  const [panel, setPanel] = useState("Character");
  const noMotion = useSyncExternalStore(watchMotion, () => reduced.matches);
  const block = gestureBlock(visi.state, setup.accent);
  const { head, body } = visi.state;
  return <section className="advanced">
    <div className="tabs">{["Character", "Feeling", "Colours", "View", "Gestures"].map(name =>
      <button key={name} aria-pressed={panel === name} onClick={() => setPanel(name)}>{name}</button>)}</div>
    {panel === "Character" && <>
      <Pick label="Head" choices={HEAD_NAMES} value={head} onChange={head => change({ head })} />
      <Pick label="Body" choices={BODY_NAMES} value={body} onChange={body => change({ body })} />
      <Pick label="Form" choices={["auto", "figure", "ball"]} value={setup.form} onChange={form => change({ form })} />
      <p>Auto changes to a ball after 0.6 seconds of working. Figure keeps the body visible.</p>
      <Slider label="Spikiness" value={setup.spikiness} onChange={spikiness => change({ spikiness })} />
    </>}
    {panel === "Feeling" && <>
      <Mood label="Feeling" value={setup.feeling ?? setup.restingMood} onChange={feeling => change({ feeling })} />
      <Slider label="Transition" value={setup.over} min={0.2} max={2} step={0.01} unit="s" onChange={over => change({ over })} />
      <label>Hold (seconds) <input type="number" min={0} max={2147483} step="any" placeholder="Until changed"
        value={setup.hold ?? ""} onChange={({ target }) => {
          if (target.validity.valid) change({ hold: target.value === "" ? null : target.valueAsNumber });
        }} /></label>
      <p>Leave empty to hold until changed. Timed feelings include the transition.</p>
      <label>Settle motion <input type="checkbox" checked={setup.settleMotion}
        onChange={e => change({ settleMotion: e.target.checked })} /></label>
      <hr />
      <Mood label="Resting mood" value={setup.restingMood} onChange={restingMood => change({ restingMood })} />
      <button onClick={() => change({ feeling: null })}>Return to resting mood</button>
    </>}
    {panel === "Colours" && <Colours setup={setup} change={change} />}
    {panel === "View" && <>
      <Pick label="Gaze" choices={["pointer", "forward", "coordinates", "target"]} value={setup.gaze}
        onChange={gaze => change({ gaze })} />
      {setup.gaze === "coordinates" && <>
        <Slider label="Horizontal" min={-1} value={setup.x} onChange={x => change({ x })} />
        <Slider label="Vertical" min={-1} value={setup.y} onChange={y => change({ y })} />
      </>}
      {setup.gaze === "target" && <p>Press “Look here” in the preview to move the target.</p>}
      <Slider label="Scale" value={setup.size} min={25} max={100} step={1} unit="%" onChange={size => change({ size })} />
      <label>Background <input type="color" value={setup.background} onChange={e => change({ background: e.target.value })} /></label>
      <label>Still mode <input type="checkbox" checked={setup.still || noMotion} disabled={noMotion}
        onChange={e => change({ still: e.target.checked })} /></label>
      {noMotion && <p>Your device requests reduced motion.</p>}
    </>}
    {panel === "Gestures" && <>
      <Pick label="Accent" choices={[...ACCENT_NAMES, "random"]} value={setup.accent} onChange={accent => change({ accent })} />
      <Pick label="Side" choices={["alternate", "left", "right"]} value={setup.side} onChange={side => change({ side })} />
      <Slider label="Size" max={3} step={0.05} value={setup.strength} onChange={strength => change({ strength })} />
      <Slider label="Speed" min={0.25} max={4} step={0.05} value={setup.speed} onChange={speed => change({ speed })} />
      <Slider label="Lead" max={2} step={0.05} unit="s" value={setup.lead} onChange={lead => change({ lead })} />
      {noMotion || setup.still ? <p>Gestures and voice motion are paused in still mode.</p> :
        unfolding ? <p role="status">The figure is unfolding. Gestures will be available shortly.</p> :
        block === "ball" ? <><p>Gestures need a visible figure.</p>
          <button onClick={() => change({ form: "figure" })}>Show figure</button></> :
        block === "activity" ? <><p>Speaking supports every gesture. Listening supports: {listeningAccents.join(", ")}.</p>
          <button onClick={() => change({ activity: "speaking" })}>Switch to speaking</button></> :
        <button className="primary" onClick={() => visi.accent(setup.accent === "random" ? undefined : setup.accent, {
          side: setup.side === "alternate" ? undefined : setup.side, lead: setup.lead, speed: setup.speed, size: setup.strength,
        })}>Play gesture</button>}
      {setup.activity === "speaking" && !setup.still && !noMotion && !block && !unfolding && <>
        <hr />
        <label>Automatic rhythm <input type="checkbox" checked={voice === null}
          onChange={e => setVoice(e.target.checked ? null : 0.5)} /></label>
        {voice !== null && <Slider label="Voice level" value={voice} onChange={setVoice} />}
      </>}
    </>}
  </section>;
}
