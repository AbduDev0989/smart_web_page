import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { B, ROOMS, SHORT } from '../config';
import { S, rig, touch, useStore, type Preset } from '../store';

const P: [Preset, string][] = [['umumiy', 'Umumiy'], ['old', 'Old'], ['yon', 'Yon'], ['orqa', 'Orqa'], ['kirish', 'Kirish'], ['kocha', "Ko'cha"], ['bogcha', "Bog'cha"], ['bog', "Bog'"]];
const HALL = ['', 'Foye', "Yo'lak", "Yo'lak", 'Markaz'];
const Icon = ({ d }: { d: string }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const IC = {
  in: 'M12 5v14M5 12h14', out: 'M5 12h14', reset: 'M4 4v6h6M4.5 15a8 8 0 1 0 1.6-8.4L4 10', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6',
  tv: 'M3 5h18v12H3zM8 21h8M12 17v4', cur: 'M3 4h18M5 4v16c3-3 4-9 4-16M19 4v16c-3-3-4-9-4-16', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z', exit: 'M10 6l-6 6 6 6M4 12h16', info: 'M12 11v6M12 7.5v.1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', enter: 'M14 6l6 6-6 6M20 12H4',
};

export function Ui({ label, img, wrap }: { label: RefObject<HTMLDivElement | null>; img: string; wrap: RefObject<HTMLDivElement | null> }) {
  const s = useStore();
  if (s.failed) return (
    <div className="c3d-load"><div><b>3D ko'rinish bu qurilmada ochilmadi</b><p>Brauzer WebGL'ni qo'llamaydi yoki u o'chirilgan. Xonalar haqida pastdagi ro'yxatdan bilib olishingiz mumkin.</p></div></div>
  );
  const full = () => { const el = wrap.current!; void (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.())?.catch(() => undefined); };
  const pick = (d: number) => { const f = Math.min(B.FLOORS, Math.max(1, (s.hover || s.floor) + d)); s.set({ floor: f, hover: f }); };
  const out = s.mode === 'out' && s.ready, inn = s.mode === 'in';
  return (
    <>
      <div className={`c3d-load ${s.ready ? 'gone' : ''}`} aria-hidden={s.ready}>
        <div><b>3D kampus yuklanmoqda</b><span className="bar" role="progressbar" aria-valuenow={Math.round(s.progress * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${s.progress})` }} /></span><p data-noi18n>{Math.round(s.progress * 100)}%</p></div>
      </div>
      <div className={`c3d-busy ${s.busy ? 'on' : ''}`} role="status">{s.busy && <span>Qavat tayyorlanmoqda…</span>}</div>
      <div className="floor-label" ref={label} aria-hidden="true"><span>{`${s.hover || s.floor}-qavat`}</span></div>

      <Fade on={out} className="tl"><span className="logo" data-noi18n><i>S</i>Smart maktabi</span></Fade>
      <Fade on={out} className="tr"><span className="gl hint">Qavatni tanlang va ustiga bosing</span></Fade>
      <Fade on={out} className="ml">
        <div className="gl floors" onPointerLeave={() => s.set({ hover: 0 })}>
          <button type="button" aria-label="Pastki qavat" disabled={s.floor <= 1} onClick={() => pick(-1)}><Icon d={IC.out} /></button>
          <span aria-live="polite">{`${s.floor}-qavat`}</span>
          <button type="button" aria-label="Yuqori qavat" disabled={s.floor >= B.FLOORS} onClick={() => pick(1)}><Icon d={IC.in} /></button>
          <button type="button" className="go" aria-label="Qavatga kirish" title="Qavatga kirish" onClick={() => rig.enter(s.floor)}><Icon d={IC.enter} /></button>
        </div>
      </Fade>
      <Fade on={out} className="mr">
        <div className="gl tools">
          <Tool l="Yaqinlashtirish" d={IC.in} f={() => rig.zoom(0.78)} /><Tool l="Uzoqlashtirish" d={IC.out} f={() => rig.zoom(1.28)} />
          <Tool l="Boshlang'ich ko'rinish" d={IC.reset} f={() => rig.reset()} /><Tool l="To'liq ekran" d={IC.full} f={full} />
          <Tool l="Yuqoriroqdan" d={IC.up} f={() => rig.tilt(0.16)} /><Tool l="Pastroqdan" d={IC.down} f={() => rig.tilt(-0.16)} />
        </div>
      </Fade>
      <Fade on={out} className="bl"><span className="gl hint">360° · Aylantirish uchun suring</span></Fade>
      <Fade on={out} className="bc"><Pills>{P.map(([k, t]) => <button type="button" key={k} aria-pressed={s.preset === k} onClick={() => rig.preset(k)}>{t}</button>)}</Pills></Fade>

      <Fade on={out} className="br src"><a href="https://www.google.com/maps/search/?api=1&query=39.0635615,66.8246502" target="_blank" rel="noopener">Xaritada ochish</a><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" data-noi18n>© OpenStreetMap</a></Fade>

      <Fade on={inn} className="tc">
        <button type="button" className="gl exit" onClick={() => rig.exit()}><Icon d={IC.exit} /><span>Tashqariga</span></button>
        <Pills active={s.spot}>
          {ROOMS.filter((r) => r.floor === s.floor).map((r) => <button type="button" key={r.id} aria-pressed={s.spot === r.id} onClick={() => rig.goto(r.id)}><span>{SHORT[r.type]}</span> <small data-noi18n>{r.no}</small></button>)}
          <button type="button" aria-pressed={s.spot === 'deraza'} onClick={() => rig.goto('deraza')}>Deraza</button>
          <button type="button" aria-pressed={s.spot === 'zina'} onClick={() => rig.goto('zina')}>Zina</button>
          <button type="button" aria-pressed={s.spot === 'hall'} onClick={() => rig.goto('hall')}>{HALL[s.floor]}</button>
        </Pills>
      </Fade>
      <Fade on={inn} className="br"><div className="gl toggles"><Toggle on={s.tv} l="TV" d={IC.tv} f={() => s.set({ tv: !s.tv })} /><Toggle on={s.curtain} l="Parda" d={IC.cur} f={() => s.set({ curtain: !s.curtain })} /><Toggle on={s.lights} l="Chiroq" d={IC.bulb} f={() => s.set({ lights: !s.lights })} /></div></Fade>
      <Fade on={inn} className="bl">{touch ? <Joystick /> : <span className="gl hint">WASD — yurish · suring — qarash</span>}</Fade>
      <Info img={img} />
    </>
  );
}
const Fade = ({ on, className, children }: { on: boolean; className: string; children: ReactNode }) => <div className={`c3d-p ${className} ${on ? 'on' : ''}`} inert={!on}>{children}</div>;
const Tool = ({ l, d, f }: { l: string; d: string; f: () => void }) => <button type="button" aria-label={l} title={l} onClick={f}><Icon d={d} /></button>;
const Toggle = ({ on, l, d, f }: { on: boolean; l: string; d: string; f: () => void }) => <button type="button" aria-pressed={on} onClick={f}><Icon d={d} /><span>{l}</span></button>;

function Pills({ children, active }: { children: ReactNode; active?: string | null }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => { const e = r.current, a = e?.querySelector<HTMLElement>('[aria-pressed=true]'); if (e && a) e.scrollTo({ left: a.offsetLeft - e.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); }, [active]);
  return <div className="gl pills3" ref={r}>{children}</div>;
}
function Info({ img }: { img: string }) {
  const room = useStore((s) => s.room), open = useStore((s) => s.info), inn = useStore((s) => s.mode === 'in'), r = ROOMS.find((q) => q.id === room), [bad, setBad] = useState('');
  return (
    <Fade on={inn && !!r} className="info">
      {r && (open ? (
        <div className="gl card">
          <button type="button" className="x" aria-label="Yopish" onClick={() => S().set({ info: false })}>✕</button>
          {r.floor < 4 && r.no !== '101' && bad !== r.no && <img src={`${img}xona-${r.no}.jpg`} alt="" loading="lazy" onError={() => setBad(r.no)} />}
          <small>{`Xona ${r.no}`} · {`${r.floor}-qavat`}</small><b>{r.info.n}</b><p>{r.info.d}</p>
        </div>
      ) : <button type="button" className="gl chip" onClick={() => S().set({ info: true })}><Icon d={IC.info} /><span>{r.info.n}</span></button>)}
    </Fade>
  );
}
function Joystick() {
  const [k, setK] = useState({ x: 0, y: 0 }), id = useRef(-1), r = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => { if (id.current !== e.pointerId) return; const q = r.current!.getBoundingClientRect(), m = q.width / 2; let x = (e.clientX - q.left - m) / m, y = (e.clientY - q.top - m) / m; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } rig.joy.x = x; rig.joy.y = y; setK({ x, y }); };
  const end = () => { id.current = -1; rig.joy.x = rig.joy.y = 0; setK({ x: 0, y: 0 }); };
  useEffect(() => end, []);
  return <div className="gl joy" ref={r} aria-label="Yurish joystigi" onPointerDown={(e) => { id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}><i style={{ transform: `translate(${k.x * 32}px,${k.y * 32}px)` }} /></div>;
}
