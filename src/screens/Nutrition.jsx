import { useState } from 'react'
import { t } from '../i18n.js'
import { Ring, Sheet } from '../components/ui.jsx'
import { FOODS } from '../data/foods.js'
import { todayKey } from '../store.js'
import { consumed } from './Home.jsx'

const IDEAS = [
  { ar: 'فطور: شوفان + زبادي يوناني + موز', en: 'Breakfast: oats + Greek yogurt + banana', ids: ['oats', 'greek_yogurt', 'banana'] },
  { ar: 'غداء: كبسة دجاج + سلطة + لبن خفيف', en: 'Lunch: chicken kabsa + salad + light laban', ids: ['kabsa', 'salad', 'laban_light'] },
  { ar: 'عشاء: صدر دجاج + رز + سلطة', en: 'Dinner: chicken breast + rice + salad', ids: ['chicken_breast', 'rice', 'salad'] },
  { ar: 'سناك: ٣ تمرات + لوز', en: 'Snack: 3 dates + almonds', ids: ['dates', 'almonds'] },
  { ar: 'سحور: بيض + فول + خبز عربي', en: 'Suhoor: eggs + foul + pita', ids: ['eggs', 'foul', 'arabic_bread'] },
]
export default function Nutrition({ s, set, lang }) {
  const T = t(lang), tg = s.targets, eaten = consumed(s), list = s.food[todayKey()] || []
  const [q, setQ] = useState(''), [pick, setPick] = useState(null), [mult, setMult] = useState(1)
  const res = q ? FOODS.filter(f => (f.name.ar + f.name.en).toLowerCase().includes(q.toLowerCase())) : FOODS.slice(0, 12)
  const add = (f, m = 1) => set(o => ({ food: { ...o.food, [todayKey()]: [...(o.food[todayKey()] || []), { id: f.id, name: f.name, m, kcal: f.kcal * m, p: f.p * m, c: f.c * m, f: f.f * m, at: Date.now() }] } }))
  const remove = (at) => set(o => ({ food: { ...o.food, [todayKey()]: (o.food[todayKey()] || []).filter(x => x.at !== at) } }))
  return (
    <div className="page">
      <h1>{T.tabs.nutrition}</h1>
      <section className="card"><div className="rings">
        <Ring value={eaten.kcal} max={tg.calories} label={T.calories} unit="" color="var(--orange)" />
        <Ring value={eaten.p} max={tg.protein} label={T.protein} unit={T.g} />
        <Ring value={eaten.c} max={tg.carbs} label={T.carbs} unit={T.g} color="var(--gold)" />
        <Ring value={eaten.f} max={tg.fat} label={T.fat} unit={T.g} color="#8b9cff" />
      </div>
        <p className="muted tiny center">{T.remaining}: {Math.max(0, tg.calories - Math.round(eaten.kcal))} {T.kcal} · {T.protein} {Math.max(0, tg.protein - Math.round(eaten.p))}{T.g}</p>
      </section>
      <input className="search" placeholder={T.search} value={q} onChange={e => setQ(e.target.value)} />
      <div className="food-grid">{res.map(f => <button key={f.id} className="food" onClick={() => { setPick(f); setMult(1) }}>
        <b>{f.name[lang]}</b><small className="muted">{f.portion[lang]} · {f.kcal} {T.kcal}</small></button>)}</div>
      <h3>{T.logged}</h3>
      {list.length === 0 && <p className="muted">—</p>}
      <div className="list">{list.map(x => <div key={x.at} className="row between log-row"><span>{x.name[lang]} {x.m !== 1 ? `×${x.m}` : ''}</span>
        <span className="muted">{Math.round(x.kcal)} · P{Math.round(x.p)}</span><button className="icon" onClick={() => remove(x.at)}>✕</button></div>)}</div>
      <h3>{T.mealIdeas}</h3>
      <div className="list">{IDEAS.filter(m => s.profile.ramadan || !m.en.startsWith('Suhoor')).map((m, i) => {
        const kc = m.ids.reduce((a, id) => a + FOODS.find(f => f.id === id).kcal, 0)
        return <button key={i} className="idea" onClick={() => m.ids.forEach(id => add(FOODS.find(f => f.id === id)))}><span>{m[lang]}</span><small className="muted">{kc} {T.kcal} · {T.add} +</small></button>
      })}</div>
      <Sheet open={!!pick} onClose={() => setPick(null)} title={pick?.name[lang]}>
        {pick && <div>
          <p className="muted">{pick.portion[lang]}</p>
          <div className="chips">{[0.5, 1, 1.5, 2].map(m => <button key={m} className={'chip' + (mult === m ? ' on' : '')} onClick={() => setMult(m)}>×{m}</button>)}</div>
          <p>{Math.round(pick.kcal * mult)} {T.kcal} · {T.protein} {Math.round(pick.p * mult)}{T.g} · {T.carbs} {Math.round(pick.c * mult)}{T.g} · {T.fat} {Math.round(pick.f * mult)}{T.g}</p>
          <button className="btn wide" onClick={() => { add(pick, mult); setPick(null) }}>{T.add}</button></div>}
      </Sheet>
    </div>
  )
}
