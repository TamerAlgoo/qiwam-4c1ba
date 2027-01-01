import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { t } from '../i18n.js'
import { Seg, Sheet } from '../components/ui.jsx'
import { exportData, wipe, todayKey } from '../store.js'
import { buildPlan } from '../lib/plan.js'

export function useQR(text) {
  const [src, setSrc] = useState(null)
  useEffect(() => { QRCode.toDataURL(text, { margin: 1, width: 360, color: { dark: '#0E1116', light: '#FFFFFF' } }).then(setSrc).catch(() => {}) }, [text])
  return src
}
const BADGES = [
  { id: 'first', ar: 'أول تمرين', en: 'First workout', test: s => s.logs.length >= 1 },
  { id: 'ten', ar: '١٠ تمارين', en: '10 workouts', test: s => s.logs.length >= 10 },
  { id: 'food7', ar: 'سجّلت أكلك ٧ أيام', en: 'Logged food 7 days', test: s => Object.keys(s.food).length >= 7 },
  { id: 'skill', ar: 'أول مهارة', en: 'First skill', test: s => Object.values(s.skills || {}).some(Boolean) },
  { id: 'weigh', ar: 'تابعت وزنك', en: 'Tracking weight', test: s => s.weights.length >= 3 },
]
export default function Me({ s, set, lang, setLang, onEdit, onInstall }) {
  const T = t(lang), p = s.profile, tg = s.targets
  const [why, setWhy] = useState(false), [qr, setQr] = useState(false)
  const planUrl = `${location.origin}/?plan=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify({ g: p.goal, s: p.style, l: p.level, d: p.weekdays, m: p.session, e: p.equipment })))))}`
  const qrSrc = useQR(planUrl)
  const importFile = (file) => { const r = new FileReader(); r.onload = () => { try { localStorage.setItem('qiwam.v1', r.result); location.reload() } catch { /* bad file */ } }; r.readAsText(file) }
  const shareImg = async () => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1080; const x = c.getContext('2d')
    x.fillStyle = '#0E1116'; x.fillRect(0, 0, 1080, 1080); x.fillStyle = '#FF5A36'; x.fillRect(0, 0, 1080, 14)
    x.fillStyle = '#F5F7FA'; x.font = '700 84px Cairo'; x.textAlign = 'center'; x.direction = lang === 'ar' ? 'rtl' : 'ltr'
    x.fillText(T.appName, 540, 200); x.font = '600 56px Cairo'; x.fillStyle = '#12B5A6'
    const wk = s.logs.filter(l => (Date.now() - new Date(l.date)) < 7 * 864e5).length
    x.fillText(lang === 'ar' ? `${wk} تمارين هالأسبوع` : `${wk} workouts this week`, 540, 480)
    x.fillStyle = '#FFC43D'; x.fillText(lang === 'ar' ? `${BADGES.filter(b => b.test(s)).length} أوسمة` : `${BADGES.filter(b => b.test(s)).length} badges`, 540, 600)
    x.fillStyle = '#9AA4B2'; x.font = '500 40px Cairo'; x.fillText(location.host, 540, 980)
    c.toBlob(async (b) => {
      const file = new File([b], `qiwam-${todayKey()}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }).catch(() => {})
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = file.name; a.click() }
    })
  }
  return (
    <div className="page">
      <h1>{T.tabs.me}</h1>
      <section className="card">
        <div className="grid3 stats">
          <div><small className="muted">{T.weight}</small><b>{p.weight}</b></div>
          <div><small className="muted">{T.height}</small><b>{p.height}</b></div>
          <div><small className="muted">%</small><b>{p.bodyFat}</b></div>
        </div>
        <p className="muted">{T.goals[p.goal]} · {T.styles[p.style]} · {T.levels[p.level]}</p>
        <p>{T.calories}: <b>{tg.calories}</b> · {T.protein} <b>{tg.protein}{T.g}</b> · {T.carbs} <b>{tg.carbs}{T.g}</b> · {T.fat} <b>{tg.fat}{T.g}</b></p>
        <div className="row2"><button className="btn ghost" onClick={onEdit}>{T.editProfile}</button><button className="btn ghost" onClick={() => setWhy(true)}>{T.whyPlan}</button></div>
        <button className="btn wide" onClick={() => set({ plan: buildPlan({ ...p, level: p.level }) })}>{T.regenerate}</button>
      </section>
      <section className="card"><h3>{T.badges}</h3>
        <div className="badges">{BADGES.map(b => <span key={b.id} className={'badge' + (b.test(s) ? ' on' : '')}>🏅 {b[lang]}</span>)}</div>
        <div className="row2"><button className="btn ghost" onClick={shareImg}>{T.share}</button><button className="btn ghost" onClick={() => setQr(true)}>{T.shareQR}</button></div>
      </section>
      <section className="card"><h3>{T.settings}</h3>
        <div className="row between"><span>{T.language}</span><Seg items={[['ar', 'العربية'], ['en', 'English']]} value={lang} onChange={setLang} /></div>
        <div className="row between"><span>{T.theme}</span><Seg items={[['dark', T.dark], ['light', T.light]]} value={s.theme} onChange={v => set({ theme: v })} /></div>
        <button className="btn wide" onClick={onInstall}>📲 {T.install}</button>
        <div className="row2"><button className="btn ghost" onClick={() => exportData(s)}>{T.exportData}</button>
          <label className="btn ghost file">{T.importData}<input type="file" accept="application/json" onChange={e => e.target.files[0] && importFile(e.target.files[0])} /></label></div>
        <button className="btn danger wide" onClick={() => confirm(T.confirmDelete) && wipe()}>{T.deleteAll}</button>
      </section>
      <p className="tiny muted center">{T.disclaimer}</p>
      <Sheet open={why} onClose={() => setWhy(false)} title={T.whyPlan}>
        <div className="prose">{lang === 'ar' ? <>
          <p>• اخترنا تقسيمة تناسب <b>{p.weekdays.length} أيام</b> بالأسبوع ومستوى <b>{T.levels[p.level]}</b>، مع راحة بين الأيام الصعبة.</p>
          <p>• المجموعات والعدّات حسب هدفك <b>{T.goals[p.goal]}</b>، والتمارين حسب أدواتك.</p>
          {p.injuries.length > 0 && <p>• شلنا التمارين اللي تضغط على: {p.injuries.map(i => T.inj[i]).join('، ')}.</p>}
          <p>• السعرات من معادلة Mifflin-St Jeor{p.bodyFat ? ' وKatch-McArdle (لأن عندنا نسبة الدهون)' : ''}، والبروتين حسب هدفك ووزنك.</p>
          <p>• كل ٥ أسابيع أسبوع تخفيف عشان جسمك يستشفي، والخطة تتعدل حسب جاهزيتك اليومية.</p></> : <>
          <p>• A split for <b>{p.weekdays.length} days</b> a week at <b>{T.levels[p.level]}</b> level, with rest between hard days.</p>
          <p>• Sets and reps follow your goal <b>{T.goals[p.goal]}</b>; exercises match your equipment.</p>
          {p.injuries.length > 0 && <p>• Removed exercises that stress: {p.injuries.map(i => T.inj[i]).join(', ')}.</p>}
          <p>• Calories from Mifflin-St Jeor{p.bodyFat ? ' and Katch-McArdle (body fat known)' : ''}; protein from your goal and weight.</p>
          <p>• A deload week every 5th week, and daily readiness adjusts the session.</p></>}</div>
      </Sheet>
      <Sheet open={qr} onClose={() => setQr(false)} title={T.shareQR}>
        <div className="center">{qrSrc && <img src={qrSrc} width="260" height="260" alt="QR" className="qr" />}<p className="muted tiny">{lang === 'ar' ? 'صديقك يمسح الرمز ويطلع له نفس نوع خطتك' : 'Your friend scans it to start with the same kind of plan'}</p></div>
      </Sheet>
    </div>
  )
}
