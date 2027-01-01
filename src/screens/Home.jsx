import { useEffect, useMemo, useState } from 'react'
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan'
import { t } from '../i18n.js'
import { Ring, Sheet } from '../components/ui.jsx'
import { BodyFigure } from '../components/Figures.jsx'
import { phaseOf, readinessFactor, WEEKDAYS } from '../lib/plan.js'
import { byId } from '../data/exercises.js'
import { CITIES, todayKey } from '../store.js'

export function todayPlan(s) {
  const d = new Date().getDay(); return s.plan?.week.find(w => w.day === d)
}
export function consumed(s) {
  const items = s.food[todayKey()] || []
  return items.reduce((a, x) => ({ kcal: a.kcal + x.kcal, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { kcal: 0, p: 0, c: 0, f: 0 })
}
function streak(logs) {
  const days = new Set(logs.map(l => l.date)); let n = 0; const d = new Date()
  for (;;) { if (days.has(todayKey(d))) { n++; d.setDate(d.getDate() - 1) } else if (n === 0 && todayKey(d) === todayKey()) { d.setDate(d.getDate() - 1) } else break }
  return n
}
function usePrayer(city, lang) {
  return useMemo(() => {
    const c = CITIES[city] || CITIES.riyadh
    const pt = new PrayerTimes(new Coordinates(c.lat, c.lon), new Date(), CalculationMethod.UmmAlQura())
    const names = { fajr: ['الفجر', 'Fajr'], dhuhr: ['الظهر', 'Dhuhr'], asr: ['العصر', 'Asr'], maghrib: ['المغرب', 'Maghrib'], isha: ['العشاء', 'Isha'] }
    const nxt = pt.nextPrayer()
    if (!nxt || nxt === 'none' || !names[nxt]) return null
    const time = pt.timeForPrayer(nxt)
    return { name: names[nxt][lang === 'ar' ? 0 : 1], time: time.toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) }
  }, [city, lang])
}
function useHeat(city) {
  const [temp, setTemp] = useState(null)
  useEffect(() => {
    const c = CITIES[city]; if (!c || !navigator.onLine) return
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m`)
      .then(r => r.json()).then(j => setTemp(j?.current?.temperature_2m ?? null)).catch(() => {})
  }, [city])
  return temp
}
export function estBodyFat(p, weights) {
  if (!weights.length) return p.bodyFat
  const w0 = p.weight, w = weights[weights.length - 1].kg, fat0 = w0 * p.bodyFat / 100
  const fat = Math.max(w * 0.04, fat0 + 0.75 * (w - w0)); return Math.round(fat / w * 1000) / 10
}

export default function Home({ s, set, lang, go, startWorkout }) {
  const T = t(lang), p = s.profile, tg = s.targets
  const day = todayPlan(s), ph = phaseOf(p.startedAt), eaten = consumed(s)
  const r = s.readiness[todayKey()]; const f = readinessFactor(r)
  const prayer = usePrayer(p.city, lang), heat = useHeat(p.city)
  const [ready, setReady] = useState(false), [wOpen, setWOpen] = useState(false), [kg, setKg] = useState(p.weight)
  const bfNow = estBodyFat(p, s.weights)
  const st = streak(s.logs)
  const ramadanCut = p.ramadan ? ` · ${lang === 'ar' ? 'سحور / إفطار' : 'Suhoor / Iftar'}: ${Math.round(tg.calories * 0.4)} / ${Math.round(tg.calories * 0.6)}` : ''
  return (
    <div className="page">
      <header className="hero">
        <div><small className="muted">{new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
          <h1>{T.appName}</h1></div>
        <div className="pill gold">🔥 {st} {T.streak}</div>
      </header>
      <div className="badges-row">
        <span className="pill">{T.week} {ph.week} · {ph.phase[lang]}{ph.deload ? ` · ${T.deload}` : ''}</span>
        {prayer && <span className="pill">🕌 {T.prayer}: {prayer.name} {prayer.time}</span>}
        {heat != null && heat >= 38 && <span className="pill warn">☀️ {Math.round(heat)}° · {T.heat}</span>}
      </div>

      <section className="card">
        <div className="row between"><h3>{T.readiness}</h3>{r ? <span className="pill teal">{Math.round(f * 100)}%</span> : <button className="btn sm" onClick={() => setReady(true)}>{T.start}</button>}</div>
        {r && f < 1 && <p className="muted tiny">{T.readyAdj}</p>}
      </section>

      <section className="card today">
        <div className="row between"><h3>{T.today}</h3><small className="muted">{WEEKDAYS.find(w => w.id === new Date().getDay())[lang]}</small></div>
        {!day || day.rest ? <><b>{T.restDay}</b><p className="muted">{T.restTip}</p></> : <>
          <b className="big">{day.name[lang]}</b>
          <p className="muted">{day.items.length} {lang === 'ar' ? 'تمارين' : 'exercises'}{day.wod ? ' + WOD' : ''} · ~{Math.round(day.minutes * f)} {T.minutes}</p>
          <div className="mini-list">{day.items.slice(0, 4).map(x => <span key={x.id}>{byId[x.id].name[lang]}</span>)}</div>
          <button className="btn wide" onClick={() => startWorkout(day)}>{T.startWorkout}</button>
        </>}
      </section>

      <section className="card">
        <div className="row between"><h3>{T.calories}</h3><button className="link" onClick={() => go('nutrition')}>{T.add} +</button></div>
        <div className="rings">
          <Ring value={eaten.kcal} max={tg.calories} label={T.calories} unit="" color="var(--orange)" />
          <Ring value={eaten.p} max={tg.protein} label={T.protein} unit={T.g} />
          <Ring value={eaten.c} max={tg.carbs} label={T.carbs} unit={T.g} color="var(--gold)" />
          <Ring value={eaten.f} max={tg.fat} label={T.fat} unit={T.g} color="#8b9cff" />
        </div>
        <p className="muted tiny">💧 {T.water}: {tg.water} {T.liters}{ramadanCut}</p>
      </section>

      <section className="card mirror">
        <div className="row between"><h3>{T.mirror}</h3><button className="link" onClick={() => setWOpen(true)}>{T.logWeight}</button></div>
        <div className="mirror-row">
          <div><BodyFigure sex={p.sex} bf={p.bodyFat} size={70} /><small>{T.then} · {p.bodyFat}%</small></div>
          <div className="arrow">→</div>
          <div><BodyFigure sex={p.sex} bf={bfNow} selected size={70} /><small>{T.now} · {bfNow}%</small></div>
        </div>
        {s.weights.length > 1 && <Spark data={s.weights.map(w => w.kg)} />}
      </section>

      <Sheet open={ready} onClose={() => setReady(false)} title={T.readiness}>
        <Readiness lang={lang} onSave={(v) => { set(o => ({ readiness: { ...o.readiness, [todayKey()]: v } })); setReady(false) }} />
      </Sheet>
      <Sheet open={wOpen} onClose={() => setWOpen(false)} title={T.logWeight}>
        <label className="field"><span>{T.weight}</span><input type="number" inputMode="decimal" value={kg} onChange={e => setKg(Number(e.target.value))} /></label>
        <button className="btn wide" onClick={() => { set(o => ({ weights: [...o.weights.filter(w => w.date !== todayKey()), { date: todayKey(), kg }] })); setWOpen(false) }}>{T.save}</button>
      </Sheet>
    </div>
  )
}
function Readiness({ lang, onSave }) {
  const T = t(lang); const [v, setV] = useState({ sleep: 3, energy: 3, soreness: 3, stress: 3 })
  return <div>{['sleepQ', 'energy', 'soreness', 'stress'].map(k => {
    const key = k === 'sleepQ' ? 'sleep' : k
    return <div key={k} className="rate"><span>{T[k]}</span><div>{[1, 2, 3, 4, 5].map(n =>
      <button key={n} className={'dot' + (v[key] === n ? ' on' : '')} onClick={() => setV(o => ({ ...o, [key]: n }))}>{n}</button>)}</div></div>
  })}<button className="btn wide" onClick={() => onSave(v)}>{T.save}</button></div>
}
function Spark({ data }) {
  const mn = Math.min(...data), mx = Math.max(...data), w = 260, h = 50
  const pts = data.map((d, i) => `${(i / (data.length - 1)) * w},${h - ((d - mn) / (mx - mn || 1)) * (h - 8) - 4}`).join(' ')
  return <svg viewBox={`0 0 ${w} ${h}`} className="spark"><polyline points={pts} /></svg>
}
