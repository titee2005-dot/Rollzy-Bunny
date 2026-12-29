import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { PETALS, PINK } from "./art.js";
import { cardOf } from "./cards.js";
import { current, EVENTS, fine, HERO, held, known, PERIODS, picture, PORTRAITS, small, subscribe, update } from "./data.js";
import { panel, sign, slab, tiles, TONES } from "./draw.js";
import EventDialog from "./EventDialog.jsx";
import { burst, fly, mount } from "./fx.js";
import Gate from "./Gate.jsx";
import Mine from "./Mine.jsx";
import Month from "./Month.jsx";
import { Icon, Px } from "./parts.jsx";
import Recap from "./Recap.jsx";
import SaveDialog from "./Save.jsx";
import { Scale, spot, useStage } from "./stage.js";
import { thing } from "./things.js";

const CALM = matchMedia("(prefers-reduced-motion: reduce)"), PANEL = (c, w, h, line, shade) => panel(c, w, h, line, shade), SLAB = (c, w, h, fill) => slab(c, w, h, fill), SIGN = (c, w, h, i) => sign(c, i);
// page 0 is the fan's own, the parts of the year follow
const LAST = PERIODS.length, LABELS = ["ของฉัน", ...PERIODS.map((p) => p.label.replace(" – ", "–"))], SHORT = LABELS.map((t) => t.split("–")[0]), NONE = new Set();
// the entrance is for new fans: this browser remembers who has been in, and a refresh keeps the page that was open. A tap on the bunny shows the entrance again
const VISIT = "rose-os-page", page = () => { if (!known()) return null; try { const v = sessionStorage.getItem(VISIT); return Math.min(LAST, Math.max(0, Number(v) || 0)); } catch { return null; } }, BACK = page();
const wait = (ms) => new Promise((r) => setTimeout(r, CALM.matches ? 0 : ms)), mid = (r) => [r.left + r.width / 2, r.top + r.height / 2];
const photos = (list, big) => Promise.all(list.map((e) => picture(big ? e.img : small(e.img)).catch(() => {})));

export default function App() {
  const os = useSyncExternalStore(subscribe, current), stage = useStage(), { wide, k, W, H } = stage, list = useMemo(() => held(os), [os]);
  const [gate, setGate] = useState(BACK === null ? "shut" : "gone"), [part, setPart] = useState(BACK ?? 0), [cheer, setCheer] = useState(0), [say, setSay] = useState("");
  const [fresh, setFresh] = useState({}), [away, setAway] = useState(NONE), [win, setWin] = useState(null), [recap, setRecap] = useState(false); // away: stickers that are still in the air. win: the open window
  const root = useRef(null), swipe = useRef(null), here = list.filter((e) => !away.has(e.id)), n = here.length, ev = EVENTS.find((e) => e.id === win?.id), tone = TONES[part];

  useEffect(() => { if (!say) return undefined; const t = setTimeout(() => setSay(""), 2600); return () => clearTimeout(t); }, [say]);
  // everything the first view needs loads while the entrance is on show, the rest right after it
  const loading = useRef(null);
  useEffect(() => {
    const big = fine();
    loading.current = Promise.all([picture(HERO[0].img).catch(() => {}), photos(PERIODS[Math.max(0, (BACK ?? 0) - 1)].events, big)]);
    // the two photos that the share window opens with come before the other months
    loading.current.then(async () => { const s = current(); await photos([PORTRAITS[s.face % PORTRAITS.length], cardOf(s.card)].filter(Boolean), true); for (const p of PERIODS) await photos(p.events, big); await photos(HERO, true); await photos(PORTRAITS, big); });
  }, []);
  useEffect(() => { if (gate === "gone") try { sessionStorage.setItem(VISIT, String(part)); } catch { /* the entrance is shown again */ } }, [gate, part]);
  useLayoutEffect(() => { document.body.style.overflow = gate === "gone" && !recap ? "" : "hidden"; }, [gate, recap]);

  const go = (to) => { if (to < 0 || to > LAST || to === part) return; setSay(""); setFresh({}); setPart(to); scrollTo({ top: 0, behavior: "instant" }); };
  const tap = async (e, click) => {
    if (os.got[e.id]) { setSay(""); setWin({ kind: "event", id: e.id }); return; }
    const tile = click.currentTarget, ph = tile.querySelector(".ph").getBoundingClientRect(), key = click.detail === 0, at = (p, a, b) => (key ? 50 : Math.min(100, Math.max(0, ((p - a) / b) * 100))), x = at(click.clientX, ph.left, ph.width), y = at(click.clientY, ph.top, ph.height);
    if (!update((s) => ({ got: { ...s.got, [e.id]: {} } }))) { setSay("เครื่องนี้เก็บข้อมูลไม่ได้"); return; }
    setFresh((f) => ({ ...f, [e.id]: { x, y } })); setAway((s) => new Set(s).add(e.id)); setCheer((k) => k + 1); setSay(""); navigator.vibrate?.(14);
    burst(ph.left + (ph.width * x) / 100, ph.top + (ph.height * y) / 100, { col: PETALS[e.id], n: 20, hearts: 5 });
    await wait(620); const st = tile.isConnected && tile.querySelector(".st").getBoundingClientRect(); if (st) burst(...mid(st), { n: 5, hearts: 5, speed: 210, size: 6, col: PETALS[e.id] }); await wait(380);
    // a second sticker flies to the fan's own page, and then the number goes up
    const a = tile.isConnected ? tile.querySelector(".st").getBoundingClientRect() : null, spot = root.current?.querySelector(".bar button"), b = spot?.getBoundingClientRect(), size = b ? b.height * 0.9 : 0;
    await fly(thing(e.id, true), a, b && { left: b.left + (b.width - size) / 2, top: b.top, width: size, height: size }); setAway((s) => { const t = new Set(s); t.delete(e.id); return t; });
    if (b?.width && a) { burst(...mid(b), { n: 6, hearts: 4, speed: 200, size: 7, col: PETALS[e.id] }); if (!CALM.matches) spot.animate([{ transform: "none" }, { transform: "scale(1.1, .86)", offset: 0.3 }, { transform: "scale(.96, 1.1)", offset: 0.6 }, { transform: "none" }], { duration: 380, easing: "ease-out", composite: "add" }); }
  };
  const remove = (id) => { setFresh((f) => { const g = { ...f }; delete g[id]; return g; }); update((s) => { const got = { ...s.got }; delete got[id]; return { got }; }); };
  const share = () => { setSay(""); setWin({ kind: "save" }); }, shut = () => setWin(null);
  const poke = async (el) => { burst(...mid(el.getBoundingClientRect()), { n: 0, hearts: 7, col: PINK, speed: 260 }); await wait(620); if (el.isConnected && !document.querySelector("dialog[open], .recap")) setGate("back"); };
  const act = useRef({}); useEffect(() => { act.current = { go, part }; });
  useEffect(() => { const f = (e) => { if (document.querySelector("dialog[open], .recap") || /INPUT/.test(document.activeElement?.tagName || "")) return; if (e.key === "ArrowRight") act.current.go(act.current.part + 1); if (e.key === "ArrowLeft") act.current.go(act.current.part - 1); }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  // a swipe goes to the next part of the year
  const down = (e) => { swipe.current = { x: e.clientX, y: e.clientY, moved: false }; }, up = (e) => { const s = swipe.current; if (!s) return; const x = e.clientX - s.x, y = e.clientY - s.y; if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 1.4) { s.moved = true; go(part + (x < 0 ? 1 : -1)); } }, stop = (e) => { if (swipe.current?.moved) { e.stopPropagation(); e.preventDefault(); } swipe.current = null; };

  const left = wide ? ((W - 456) / 2) * k : 0, top = wide ? ((H - 256) / 2) * k : 0, floor = wide ? top + 214 * k : (H - 55) * k, bar = wide ? [58, 228, 340, 20] : [0, 0, 187, 34], open = wide ? 334 / 6 : 46, tab = (bar[2] - 6 - open) / LAST; // on a phone the open tab is wider and names all its months, the others only the first one
  const paint = { "--k": `${k}px`, "--wall": tone.wall, "--stripe": tone.stripe, "--floor": tone.tile, "--edge": tone.frame[1], "--line": tone.line, "--on": tone.on, "--mid": tone.frame[1] };
  return (
    <Scale.Provider value={k}>
      <div className={`os ${wide ? "wide" : "tall"} ${gate}`} ref={root} style={paint}>
        {gate !== "shut" && (
          <>
            <div className="room" aria-hidden="true"><div className="floor" style={{ top: floor }}><Px draw={tiles} w={Math.ceil(W) + 1} h={Math.ceil(H - floor / k) + 1} /></div></div>
            <div className="stage" inert={recap || gate === "back"} style={wide ? { left, top, width: 456 * k, height: 256 * k } : { width: 195 * k }}>
              <Icon name="back" tag="a" tone={tone} className="home" href="/" aria-label="กลับไปเว็บ RollzyBunny" />
              <main key={part} onPointerDown={down} onPointerUp={up} onClickCapture={stop}>
                {part ? <Month index={part} part={PERIODS[part - 1]} os={os} fresh={fresh} stage={stage} tone={tone} onTap={tap} />
                  : <Mine os={os} list={here} stage={stage} cheer={cheer} onPick={(e) => setWin({ kind: "event", id: e.id })} onShare={share} onStart={() => go(1)} onPoke={poke} onRecap={() => { setSay(""); setRecap(true); }} />}
              </main>
              {part > 0 && n > 0 && <p className="count"><Px draw={PANEL} args={[tone.line, ""]} /><b key={n}>{n} งาน</b></p>}
              <nav className="bar" aria-label="ช่วงของปี" style={wide ? spot(k, bar) : { width: bar[2] * k, height: bar[3] * k }}>
                <Px draw={PANEL} args={[tone.line, tone.frame[2]]} w={bar[2]} h={bar[3]} pad={4} />
                <i className="here" style={{ left: (3 + tab * part) * k, top: 3 * k, width: Math.round(open) * k, height: (bar[3] - 6) * k }}><Px draw={SLAB} args={[tone.on]} w={Math.round(open)} h={bar[3] - 6} /></i>
                {LABELS.map((t, i) => <button key={t} aria-pressed={i === part} aria-label={t} style={{ flexGrow: i === part ? open : tab }} onClick={() => go(i)}><i className="sign"><Px draw={SIGN} args={[i]} w={17} h={17} /></i><span>{wide || i === part ? t : SHORT[i]}</span></button>)}
              </nav>
            </div>
            {say && <p className="say" role="status">{say}</p>}
          </>
        )}
        {recap && <Recap os={os} list={list} busy={!!win} onClose={() => setRecap(false)} onPick={() => { setRecap(false); go(1); }} onMore={share} />}
        {gate !== "gone" && <Gate again={gate === "back"} ready={() => loading.current} onOpen={() => setGate("open")} onGone={() => setGate("gone")} />}
        {win?.kind === "event" && ev && <EventDialog os={os} ev={ev} onClose={shut} onRemove={remove} />}
        {win?.kind === "save" && <SaveDialog os={os} onClose={shut} />}
        <canvas className="fx" ref={mount} aria-hidden="true" />
      </div>
    </Scale.Provider>
  );
}
