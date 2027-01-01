import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n.js'
import { Seg, Sheet, speak, buzz } from '../components/ui.jsx'
import { ExerciseFigure } from '../components/Figures.jsx'
import { EXERCISES, byId, MUSCLE_LABEL, SKILL_TREE } from '../data/exercises.js'
import { WEEKDAYS, readinessFactor } from '../lib/plan.js'
import { oneRM, repTable, plates } from '../lib/calc.js'
import { todayKey } from '../store.js'

export default function Workouts({ s, set, lang, startWorkout }) {
  const T = t(lang); const [tab, setTab] = useState('schedule')
  const tabs = [['schedule', T.schedule], ['library', T.library], ['skills', T.skills], ['wod', T.timers], ['calc', T.calculators]]
  return (
    <div className="page">
      <h1>{T.tabs.workouts}</h1>
      <div className="scroll-x"><Seg items={tabs} value={tab} onChange={setTab} /></div>
      {tab === 'schedule' && <Schedule s={s} lang={lang} startWorkout={startWorkout} />}
      {tab === 'library' && <Library lang={lang} />}
      {tab === 'skills' && <Skills s={s} set={set} lang={lang} />}
      {tab === 'wod' && <Timers lang={lang} s={s} />}
      {tab === 'calc' && <Calcs lang={lang} />}
    </div>
  )
}
function Schedule({ s, lang, startWorkout }) {
  const T = t(lang); const [open, setOpen] = useState(null)
  return <div className="week">{WEEKDAYS.map(d => {
    const w = s.plan.week.find(x => x.day === d.id); const isToday = d.id === new Date().getDay()
    return <button key={d.id} className={'day-card' + (w.rest ? ' rest' : '') + (isToday ? ' today' : '')} onClick={() => !w.rest && setOpen(w)}>
      <span className="dname">{d[lang]}</span>
      <b>{w.rest ? T.restDay : w.name[lang]}</b>
      {!w.rest && <small className="muted">{w.items.length} {lang === 'ar' ? 'تمارين' : 'exercises'}{w.wod ? ' + WOD' : ''} · ~{w.minutes} {T.minutes}</small>}
    </button>
  })}
    <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.name?.[lang]}>
      {open && <DayDetail day={open} lang={lang} />}
      {open && <button className="btn wide" onClick={() => { startWorkout(open); setOpen(null) }}>{T.startWorkout}</button>}
    </Sheet>
  </div>
}
function DayDetail({ day, lang }) {
  const T = t(lang)
  return <div className="list">{day.items.map(x => {
    const e = byId[x.id]
    return <div key={x.id} className="ex-row"><ExerciseFigure ex={e.id} pose={e.pose} size={56} /><div><b>{e.name[lang]}</b>
      <small className="muted">{x.sets} × {lang === 'ar' ? x.reps : (x.repsEn || x.reps)} · {T.rest} {x.rest}{T.sec} · RPE {x.rpe}</small></div></div>
  })}{day.wod && <WodCard wod={day.wod} lang={lang} />}</div>
}
export function WodCard({ wod, lang }) {
  return <div className="card wod"><b>WOD · {wod.kind} {wod.minutes}′ · {wod.scale}</b>
    {wod.moves.map((m, i) => <div key={i} className="row"><span>{m.reps ? `${m.reps} ×` : '20″/10″'}</span><span>{byId[m.id].name[lang]}</span></div>)}</div>
}
function Library({ lang }) {
  const T = t(lang); const [m, setM] = useState('all'); const [open, setOpen] = useState(null)
  const muscles = ['all', ...new Set(EXERCISES.map(e => e.slot === 'shoulder2' ? 'shoulder' : e.slot))]
  const list = EXERCISES.filter(e => m === 'all' || e.slot === m || (m === 'shoulder' && e.slot === 'shoulder2'))
  return <div>
    <div className="scroll-x"><Seg items={muscles.map(k => [k, k === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : MUSCLE_LABEL[k][lang]])} value={m} onChange={setM} /></div>
    <div className="lib">{list.map(e => <button key={e.id} className="lib-card" onClick={() => setOpen(e)}>
      <ExerciseFigure ex={e.id} pose={e.pose} size={86} playing={false} /><b>{e.name[lang]}</b><small className="muted">{MUSCLE_LABEL[e.slot][lang]}</small></button>)}</div>
    <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.name[lang]}>
      {open && <div className="center"><ExerciseFigure ex={open.id} pose={open.pose} size={200} />
        <div className="card left"><b>{T.tips}</b><p>{open.tips[lang]}</p><b>{T.mistakes}</b><p>{open.mistakes[lang]}</p></div></div>}
    </Sheet>
  </div>
}
function Skills({ s, set, lang }) {
  const T = t(lang); const done = s.skills || {}
  return <div className="tree">{SKILL_TREE.map(br => <div key={br.id} className="branch"><h3>{br.name[lang]}</h3>
    <div className="nodes">{br.steps.map(([id, target], i) => {
      const unlocked = i === 0 || done[br.steps[i - 1][0]]; const ok = done[id]; const e = byId[id]
      return <button key={id} disabled={!unlocked} className={'node' + (ok ? ' ok' : unlocked ? ' open' : '')}
        onClick={() => set(o => ({ skills: { ...o.skills, [id]: !o.skills?.[id] } }))}>
        <ExerciseFigure ex={e.id} pose={e.pose} size={48} playing={false} /><b>{e.name[lang]}</b>
        <small>{T.target}: {target}{['plank', 'hollow', 'lsit', 'crow', 'handstand', 'tuckpl', 'tuckfl'].includes(id) ? T.sec : ''}</small>
        <i>{ok ? '✓' : unlocked ? '○' : '🔒'}</i></button>
    })}</div></div>)}</div>
}
function Timers({ lang, s }) {
  const T = t(lang); const [mode, setMode] = useState('AMRAP'); const [mins, setMins] = useState(12)
  const [left, setLeft] = useState(null); const [round, setRound] = useState(0); const iv = useRef()
  const today = s.plan.week.find(w => w.day === new Date().getDay())
  const total = mode === 'Tabata' ? 8 * 30 : mins * 60
  const startT = () => { clearInterval(iv.current); setLeft(total); setRound(1); speak(lang === 'ar' ? 'يلا ابدأ' : 'Go', lang)
    iv.current = setInterval(() => setLeft(l => {
      const n = l - 1
      if (mode === 'EMOM' && n % 60 === 0 && n > 0) { buzz(300); setRound(r => r + 1); speak(lang === 'ar' ? 'دقيقة جديدة' : 'Next minute', lang) }
      if (mode === 'Tabata') { const into = total - n; if (into % 30 === 0) { buzz(300); setRound(r => r + 1); speak(lang === 'ar' ? 'شغل' : 'Work', lang) } else if (into % 30 === 20) { buzz(150); speak(lang === 'ar' ? 'راحة' : 'Rest', lang) } }
      if (n <= 0) { clearInterval(iv.current); buzz(800); speak(lang === 'ar' ? 'خلصت، عافية!' : 'Time! Well done', lang); return 0 }
      return n
    }), 1000) }
  useEffect(() => () => clearInterval(iv.current), [])
  const mm = String(Math.floor((left ?? total) / 60)).padStart(2, '0'), ss = String((left ?? total) % 60).padStart(2, '0')
  return <div>
    {today?.wod && <WodCard wod={today.wod} lang={lang} />}
    <Seg items={['AMRAP', 'EMOM', 'For Time', 'Tabata'].map(k => [k, k])} value={mode} onChange={setMode} />
    {mode !== 'Tabata' && <div className="chips">{[8, 10, 12, 15, 20].map(m => <button key={m} className={'chip' + (mins === m ? ' on' : '')} onClick={() => setMins(m)}>{m}′</button>)}</div>}
    <div className="clock">{mm}:{ss}</div>
    {(mode === 'EMOM' || mode === 'Tabata') && left != null && <p className="center muted">{lang === 'ar' ? 'الجولة' : 'Round'} {round}</p>}
    <button className="btn wide" onClick={startT}>{T.start}</button>
  </div>
}
function Calcs({ lang }) {
  const T = t(lang); const [w, setW] = useState(80), [r, setR] = useState(5), [tot, setTot] = useState(100)
  const orm = oneRM(w, r)
  return <div>
    <div className="card"><h3>{T.oneRM}</h3>
      <div className="grid2"><label className="field"><span>{T.weightLifted}</span><input type="number" value={w} onChange={e => setW(Number(e.target.value))} /></label>
        <label className="field"><span>{T.repsDone}</span><input type="number" value={r} onChange={e => setR(Number(e.target.value))} /></label></div>
      <div className="big center">1RM ≈ {orm} {T.kg}</div>
      <div className="table">{repTable(orm).map(x => <div key={x.reps}><span>{x.reps}</span><span>{x.weight} {T.kg}</span><span className="muted">{x.pct}%</span></div>)}</div>
    </div>
    <div className="card"><h3>{T.plateCalc}</h3>
      <label className="field"><span>{T.total}</span><input type="number" value={tot} onChange={e => setTot(Number(e.target.value))} /></label>
      <div className="plates">{plates(tot).map((p, i) => <span key={i} className="plate" style={{ height: 24 + p * 1.7, background: { 25: '#E53935', 20: '#1E88E5', 15: '#FDD835', 10: '#43A047', 5: '#9E9E9E', 2.5: '#555', 1.25: '#777' }[p], color: p === 15 ? '#111' : '#fff' }}>{p}</span>)}</div>
      <p className="muted tiny">{lang === 'ar' ? 'لكل جهة · البار ٢٠ كجم' : 'Per side · 20 kg bar'}</p>
    </div>
  </div>
}

// ---------- Workout player ----------
export function Player({ day, s, set, lang, onClose }) {
  const T = t(lang); const f = readinessFactor(s.readiness[todayKey()])
  const items = day.items.map(x => ({ ...x, sets: Math.max(1, Math.round(x.sets * f)) }))
  const [i, setI] = useState(0); const [setNo, setSetNo] = useState(1); const [rest, setRest] = useState(0)
  const [kg, setKg] = useState(''); const [reps, setReps] = useState(''); const [log, setLog] = useState([])
  const cur = items[i]; const e = cur && byId[cur.id]
  useEffect(() => { if (e) speak(e.name[lang], lang) }, [i])  // eslint-disable-line
  useEffect(() => {
    if (rest <= 0) return
    const id = setTimeout(() => { setRest(r => r - 1); if (rest === 4) speak(lang === 'ar' ? 'استعد' : 'Get ready', lang); if (rest === 1) buzz(400) }, 1000)
    return () => clearTimeout(id)
  }, [rest])  // eslint-disable-line
  const logSet = () => {
    const entry = { id: cur.id, set: setNo, kg: Number(kg) || 0, reps: Number(reps) || 0 }
    setLog(l => [...l, entry]); setReps('')
    if (setNo < cur.sets) { setSetNo(setNo + 1); setRest(cur.rest) }
    else if (i < items.length - 1) { setI(i + 1); setSetNo(1); setRest(cur.rest); setKg('') }
    else finish([...log, entry])
  }
  const finish = (all) => { set(o => ({ logs: [...o.logs, { date: todayKey(), type: day.type, sets: all }] })); speak(lang === 'ar' ? 'عافية عليك، خلصت تمرين اليوم' : 'Great job, workout done', lang); onClose(true) }
  if (!cur) return null
  return (
    <div className="player">
      <div className="row between"><button className="icon" onClick={() => onClose(false)}>✕</button><b>{day.name[lang]}</b><span className="muted">{i + 1}/{items.length}</span></div>
      <div className="center"><ExerciseFigure ex={e.id} pose={e.pose} size={220} speed={rest > 0 ? 0.5 : 1.6} /></div>
      <h2 className="center">{e.name[lang]}</h2>
      <p className="center muted">{T.sets} {setNo}/{cur.sets} · {lang === 'ar' ? cur.reps : (cur.repsEn || cur.reps)} {T.reps} · RPE {cur.rpe}</p>
      <p className="center tiny">{e.tips[lang]}</p>
      {rest > 0 ? <div className="center"><div className="clock">{rest}</div><p className="muted">{T.rest}</p>
        <button className="btn ghost" onClick={() => setRest(0)}>{T.skip}</button>
        {items[i] && setNo === 1 && i > 0 && <p className="muted tiny">{T.next_ex}: {e.name[lang]}</p>}</div>
        : <><div className="grid2"><label className="field"><span>{T.kg}</span><input type="number" inputMode="decimal" value={kg} onChange={x => setKg(x.target.value)} /></label>
          <label className="field"><span>{T.reps}</span><input type="number" inputMode="numeric" value={reps} onChange={x => setReps(x.target.value)} /></label></div>
          <button className="btn wide" onClick={logSet}>{T.logSet}</button></>}
      {day.wod && i === items.length - 1 && <WodCard wod={day.wod} lang={lang} />}
      <button className="link" onClick={() => finish(log)}>{T.finish}</button>
    </div>
  )
}
