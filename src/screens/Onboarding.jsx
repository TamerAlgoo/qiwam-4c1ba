import { useState } from 'react'
import { t } from '../i18n.js'
import { BodyFigure } from '../components/Figures.jsx'
import { navyBodyFat, targets } from '../lib/calc.js'
import { buildPlan, WEEKDAYS } from '../lib/plan.js'
import { CITIES } from '../store.js'

const BF = { male: [8, 12, 15, 20, 25, 30, 35, 40], female: [15, 20, 25, 30, 35, 40, 45] }
const Chips = ({ opts, value, onChange, multi }) => (
  <div className="chips">{opts.map(([k, label, hint]) => {
    const on = multi ? value.includes(k) : value === k
    return <button key={k} className={'chip' + (on ? ' on' : '')} onClick={() => onChange(multi ? (on ? value.filter(x => x !== k) : [...value, k]) : k)}>
      <span>{label}</span>{hint && <small>{hint}</small>}</button>
  })}</div>
)
const Num = ({ label, value, onChange, min, max }) => (
  <label className="field"><span>{label}</span>
    <input type="number" inputMode="decimal" value={value ?? ''} min={min} max={max} onChange={e => onChange(e.target.value === '' ? null : Number(e.target.value))} /></label>
)

export default function Onboarding({ lang, setLang, initial, onDone }) {
  const T = t(lang)
  const [step, setStep] = useState(lang ? 1 : 0)
  const [p, setP] = useState(initial || { sex: 'male', age: 25, height: 172, weight: 75, bodyFat: 20, goal: 'muscle', style: 'gym', level: 0,
    weekdays: [6, 1, 3], session: 45, equipment: ['gym'], injuries: [], activity: 'light', sleep: 7, ramadan: false, city: 'riyadh' })
  const [tape, setTape] = useState(false)
  const up = (k) => (v) => setP(o => ({ ...o, [k]: v }))
  const steps = 9
  const canNext = step !== 5 || p.weekdays.length >= 2
  const next = () => {
    if (step < steps) return setStep(step + 1)
    const prof = { ...p, days: p.weekdays.length, startedAt: initial?.startedAt || Date.now() }
    onDone(prof, buildPlan(prof), targets(prof))
  }
  const navy = tape ? navyBodyFat(p) : null
  return (
    <div className="onb">
      {step > 0 && <div className="progress"><i style={{ width: `${(step / steps) * 100}%` }} /></div>}
      <div className="onb-body">
        {step === 0 && <div className="center">
          <img src="/icons/icon-192.png" width="88" height="88" alt="" className="logo" />
          <h1>قِوام · Qiwam</h1>
          <p className="muted">اختر اللغة · Choose language</p>
          <div className="row2">
            <button className="btn big" onClick={() => { setLang('ar'); setStep(1) }}>العربية</button>
            <button className="btn big ghost" onClick={() => { setLang('en'); setStep(1) }}>English</button>
          </div>
        </div>}
        {step === 1 && <div>
          <h2>{T.welcome}</h2><p className="muted">{T.welcomeSub}</p>
          <h3>{T.sex}</h3>
          <Chips value={p.sex} onChange={v => setP(o => ({ ...o, sex: v, bodyFat: v === 'male' ? 20 : 30 }))} opts={[['male', T.male], ['female', T.female]]} />
          <div className="grid3"><Num label={T.age} value={p.age} onChange={up('age')} /><Num label={T.height} value={p.height} onChange={up('height')} /><Num label={T.weight} value={p.weight} onChange={up('weight')} /></div>
        </div>}
        {step === 2 && <div>
          <h2>{T.bfTitle}</h2><p className="muted">{T.bfSub}</p>
          <div className="bf-row">{BF[p.sex].map(v => (
            <button key={v} className={'bf-card' + (p.bodyFat === v ? ' on' : '')} onClick={() => setP(o => ({ ...o, bodyFat: v }))}>
              <BodyFigure sex={p.sex} bf={v} selected={p.bodyFat === v} size={84} /><b>{v}%</b>
            </button>))}</div>
          <button className="link" onClick={() => setTape(!tape)}>{T.bfAccurate}</button>
          {tape && <div className="grid3">
            <Num label={T.neck} value={p.neck} onChange={up('neck')} /><Num label={T.waist} value={p.waist} onChange={up('waist')} />
            {p.sex === 'female' && <Num label={T.hip} value={p.hip} onChange={up('hip')} />}
          </div>}
          {navy && <div className="card"><span>{T.bfResult}: <b>{navy}%</b></span>
            <button className="btn sm" onClick={() => setP(o => ({ ...o, bodyFat: navy }))}>{T.save}</button></div>}
          <p className="tiny muted">{T.disclaimer}</p>
        </div>}
        {step === 3 && <div><h2>{T.goal}</h2><Chips value={p.goal} onChange={up('goal')} opts={Object.entries(T.goals)} /></div>}
        {step === 4 && <div><h2>{T.style}</h2><Chips value={p.style} onChange={v => setP(o => ({ ...o, style: v, equipment: v === 'gym' ? ['gym'] : v === 'cali' ? ['pullupbar', 'bars'] : v === 'crossfit' ? ['dumbbells', 'kettlebell', 'pullupbar', 'box'] : o.equipment.filter(x => x !== 'gym') }))} opts={Object.entries(T.styles)} />
          <h3>{T.level}</h3><Chips value={p.level} onChange={up('level')} opts={T.levels.map((l, i) => [i, l, T.levelHint[i]])} /></div>}
        {step === 5 && <div><h2>{T.weekdays}</h2>
          <Chips multi value={p.weekdays} onChange={up('weekdays')} opts={WEEKDAYS.map(d => [d.id, d[lang]])} />
          <p className="muted tiny">{p.weekdays.length} / 7</p>
          <h3>{T.session}</h3><Chips value={p.session} onChange={up('session')} opts={[20, 30, 45, 60, 90].map(m => [m, `${m} ${T.minutes}`])} /></div>}
        {step === 6 && <div><h2>{T.equipment}</h2><Chips multi value={p.equipment} onChange={up('equipment')} opts={Object.entries(T.eq)} /></div>}
        {step === 7 && <div><h2>{T.injuries}</h2>
          <Chips multi value={p.injuries} onChange={up('injuries')} opts={Object.entries(T.inj)} />
          <button className={'chip wide' + (p.injuries.length === 0 ? ' on' : '')} onClick={() => up('injuries')([])}>{T.noInjury}</button></div>}
        {step === 8 && <div><h2>{T.activity}</h2><Chips value={p.activity} onChange={up('activity')} opts={Object.entries(T.act)} />
          <Num label={T.sleep} value={p.sleep} onChange={up('sleep')} /></div>}
        {step === 9 && <div><h2>{T.city}</h2>
          <select className="select" value={p.city} onChange={e => up('city')(e.target.value)}>
            {Object.entries(CITIES).map(([k, c]) => <option key={k} value={k}>{c[lang]}</option>)}</select>
          <label className="switch"><input type="checkbox" checked={p.ramadan} onChange={e => up('ramadan')(e.target.checked)} /><span>{T.ramadan}</span></label>
        </div>}
      </div>
      {step > 0 && <div className="onb-foot">
        <button className="btn ghost" onClick={() => setStep(step - 1)}>{T.back}</button>
        <button className="btn" disabled={!canNext} onClick={next}>{step === steps ? T.start : T.next}</button>
      </div>}
    </div>
  )
}
