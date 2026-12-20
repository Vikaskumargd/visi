import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft, ArrowRight, AudioLines, Bookmark, BriefcaseBusiness, Circle, CodeXml,
  Ellipsis, Layers, Mic, RotateCcw, SlidersHorizontal, X,
} from "lucide-react";
import { ACTIVITY_NAMES, FEELING_NAMES, FIGURE_NAMES, Visi, useVisi, type FeelingName } from "visi-react";
import { defaults, playFeeling, restore, type Setup } from "./setup.ts";
import { Advanced, Slider } from "./controls.tsx";
import { Library } from "./Library.tsx";
import "@fontsource-variable/dm-sans";
import "@fontsource/magra/latin-400.css";
import "./style.css";

const figures = import.meta.glob<string>("../.github/readme/figures/*.webp", {
  eager: true, query: "?url", import: "default",
});
const icons = { idle: Circle, listening: Mic, thinking: Ellipsis, speaking: AudioLines, working: BriefcaseBusiness };
const repo = "https://github.com/joshkim456/visi";
const webgl = Boolean(document.createElement("canvas").getContext("webgl"));

// The README sprite has six portraits in its first row and five in its second.
function Portrait({ name }: { name: FeelingName }) {
  const i = FEELING_NAMES.indexOf(name);
  const x = i < 6 ? 180 + i * 280 : 320 + (i - 6) * 280;
  return <span className="portrait" style={{ backgroundPosition: `${(x - 140) / 14.8}% ${i < 6 ? 0 : 90}%` }} />;
}

function App() {
  const [session, setSession] = useState(() => restore(defaults));
  const { visi, setup } = session;
  const state = useVisi(visi);
  const current = state.feeling ? setup.feeling : null;
  const active = current ?? setup.restingMood;
  const character = setup.head || setup.body ? `${state.head} / ${state.body}` : setup.figure;
  const expression = typeof active === "string" ? active : "custom";
  const [advanced, setAdvanced] = useState(false);
  const [library, setLibrary] = useState<"save" | "load" | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLButtonElement>(null);
  const [unfolding, setUnfolding] = useState(false);
  useEffect(() => {
    if (!unfolding) return;
    // The public state changes before the renderer finishes returning from ball form.
    const timer = setTimeout(() => setUnfolding(false), 2000);
    return () => clearTimeout(timer);
  }, [unfolding]);
  const [canBack, setCanBack] = useState(false);
  const [canForward, setCanForward] = useState(true);
  const [voice, setVoice] = useState<number | null>(null);

  function load(next: Setup) {
    setSession(restore(next));
    setUnfolding(false);
    setVoice(null);
  }

  function change(patch: Partial<Setup>) {
    const next = { ...setup, feeling: current, ...patch };
    // Construction-only options require a fresh store. Keep the remaining hold time.
    if (patch.colours || patch.form || patch.gaze) {
      const replacement = restore(next, state.feeling?.until);
      setUnfolding(false);
      replacement.visi.voice(voice);
      setSession(replacement);
      return;
    }
    if (patch.figure || patch.head || patch.body) {
      visi.character({ figure: next.figure, head: next.head, body: next.body });
    }
    if (patch.activity && patch.activity !== state.activity) {
      visi.load({ activity: patch.activity });
      if (state.form === "ball" && visi.state.form === "figure") setUnfolding(true);
      if (patch.activity === "working") setUnfolding(false);
      setVoice(null);
    }
    if (patch.spikiness !== undefined) visi.setSpikiness(next.spikiness);
    if (patch.restingMood) visi.setRestingMood(next.restingMood);
    if ("feeling" in patch || "over" in patch || "hold" in patch || "settleMotion" in patch) {
      playFeeling(visi, next);
    }
    setSession({ setup: next, visi });
  }

  function scroll(direction: number) {
    const el = strip.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8 });
  }

  const snapshot = { ...setup, feeling: current };
  return <>
    <header>
      <h1><b>visi</b> Playground</h1>
      <button aria-label="Saved setups" onClick={() => setLibrary("load")}><Layers /> <span>Saved setups</span></button>
      <a href={`${repo}#usage`} target="_blank" rel="noreferrer">Docs</a>
      <a href={repo} target="_blank" rel="noreferrer" aria-label="GitHub"><CodeXml /> <span>GitHub</span></a>
      <button className="primary" onClick={() => setLibrary("save")}><Bookmark /> Save<span>setup</span></button>
    </header>
    <main>
      <section className="stage" aria-label="Live preview">
        <div className="toolbar">
          <div><h2><i /> Live preview</h2>
            <div className="status" aria-live="polite">{character} / {expression} / {state.activity}</div>
          </div>
          <button aria-label="Reset" onClick={() => load(defaults)}><RotateCcw /><span>Reset</span></button>
          <button aria-pressed={advanced} onClick={() => setAdvanced(!advanced)}>
            {advanced ? <X /> : <SlidersHorizontal />}{advanced ? "Quick controls" : "Advanced"}
          </button>
        </div>
        <div className="canvas" style={{ background: setup.background }}>
          {webgl ? <Visi visi={visi} framing={setup.framing} still={setup.still}
            label={`${character}, ${expression}, ${state.activity}`}
            style={{ width: `${setup.size}%`, height: `${setup.size}%`, touchAction: "pan-y" }}
            target={setup.gaze === "coordinates" ? { x: setup.x, y: setup.y } : setup.gaze === "target" ? target : null} />
            : <p role="alert">WebGL is unavailable. Enable hardware acceleration and reload to see Visi.</p>}
          {setup.gaze === "target" && <button ref={target} className="target"
            onClick={() => change({ targetLeft: !setup.targetLeft })} style={{ left: setup.targetLeft ? "15%" : "85%" }}>Look here</button>}
        </div>
        <div className="caption"><span>{state.head} + {state.body} · {state.form}</span><span>Scale {setup.size}%</span></div>
      </section>
      <section className="feelings">
        <h2>Feeling <small>{FEELING_NAMES.length} expressions</small></h2>
        <div className="strip" ref={strip} onScroll={({ currentTarget: el }) => {
          setCanBack(el.scrollLeft > 2);
          setCanForward(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
        }}>
          {FEELING_NAMES.map(name =>
            <button key={name} aria-pressed={active === name} onClick={() => change({ feeling: name })}>
              <Portrait name={name} />{name}
            </button>)}
        </div>
        {canBack && <button className="arrow back" aria-label="Previous expressions" onClick={() => scroll(-1)}><ArrowLeft /></button>}
        {canForward && <button className="arrow" aria-label="More expressions" onClick={() => scroll(1)}><ArrowRight /></button>}
      </section>
      <aside key={String(advanced)} aria-label={advanced ? "Advanced" : "Quick controls"}>
        {advanced ? <Advanced setup={snapshot} visi={visi} change={change} voice={voice} unfolding={unfolding}
          setVoice={level => { visi.voice(level); setVoice(level); }} /> : <>
          <section><h2>Figure <small>0{FIGURE_NAMES.length}</small></h2>
            <div className="figures">{FIGURE_NAMES.map(name =>
              <button key={name} aria-pressed={character === name}
                onClick={() => change({ figure: name, head: undefined, body: undefined })}>
                <img alt="" src={figures[`../.github/readme/figures/${name}.webp`]} />{name}
              </button>)}</div>
          </section>
          <section><h2>Activity</h2>
            {ACTIVITY_NAMES.map(name => {
              const Icon = icons[name];
              return <button key={name} className="activity" aria-pressed={state.activity === name}
                onClick={() => change({ activity: name })}><Icon />{name}</button>;
            })}
          </section>
          <section><h2>Framing</h2><div className="switch">
            {(["bust", "face"] as const).map(f => <button key={f} aria-pressed={setup.framing === f}
              onClick={() => change({ framing: f })}>{f}</button>)}
          </div></section>
          <section><Slider label="Spikiness" value={setup.spikiness} onChange={spikiness => change({ spikiness })} /></section>
        </>}
      </aside>
    </main>
    {library && <Library mode={library} setup={snapshot} load={load} close={() => setLibrary(null)} />}
  </>;
}

createRoot(document.getElementById("root")!).render(<App />);
