import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useStore } from './store.js'
import { t } from './i18n.js'
import Onboarding from './screens/Onboarding.jsx'
import Home from './screens/Home.jsx'
import Workouts, { Player } from './screens/Workouts.jsx'
import Nutrition from './screens/Nutrition.jsx'
import Coach from './screens/Coach.jsx'
import Me from './screens/Me.jsx'
import Install from './screens/Install.jsx'

const ICONS = { home: '⌂', workouts: '🏋', nutrition: '🍽', coach: '💬', me: '👤' }
function sharedPlan() {
  try {
    const v = new URLSearchParams(location.search).get('plan'); if (!v) return null
    const o = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(v)))))
    return { goal: o.g, style: o.s, level: o.l, weekdays: o.d, session: o.m, equipment: o.e }
  } catch { return null }
}
export default function App() {
  const [s, set] = useStore()
  const [tab, setTab] = useState('home')
  const [editing, setEditing] = useState(false)
  const [player, setPlayer] = useState(null)
  const [installOpen, setInstallOpen] = useState(location.pathname.startsWith('/install'))
  const [promptEvt, setPromptEvt] = useState(null)
  const lang = s.lang || (navigator.language?.startsWith('ar') ? 'ar' : 'en')
  const setLang = (l) => set({ lang: l })
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW()
  useEffect(() => {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.dataset.theme = s.theme
  }, [lang, s.theme])
  useEffect(() => {
    const h = (e) => { e.preventDefault(); setPromptEvt(e) }
    window.addEventListener('beforeinstallprompt', h); return () => window.removeEventListener('beforeinstallprompt', h)
  }, [])
  const T = t(lang)
  if (installOpen) return <Install lang={lang} setLang={setLang} promptEvt={promptEvt}
    onBack={s.profile ? () => { setInstallOpen(false); history.replaceState(null, '', '/') } : () => { setInstallOpen(false); history.replaceState(null, '', '/') }} />
  if (!s.profile || editing) {
    const shared = !s.profile ? sharedPlan() : null
    return <Onboarding lang={s.lang} setLang={setLang} initial={editing ? s.profile : (shared ? { ...defaultsFrom(shared) } : null)}
      onDone={(profile, plan, targets) => { set({ profile, plan, targets }); setEditing(false); setTab('home') }} />
  }
  if (player) return <Player day={player} s={s} set={set} lang={lang} onClose={() => setPlayer(null)} />
  const go = setTab
  return (
    <div className="app">
      {needRefresh && <div className="toast"><span>{T.update}</span><button className="btn sm" onClick={() => updateServiceWorker(true)}>{T.updateBtn}</button></div>}
      <main>
        {tab === 'home' && <Home s={s} set={set} lang={lang} go={go} startWorkout={setPlayer} />}
        {tab === 'workouts' && <Workouts s={s} set={set} lang={lang} startWorkout={setPlayer} />}
        {tab === 'nutrition' && <Nutrition s={s} set={set} lang={lang} />}
        {tab === 'coach' && <Coach s={s} set={set} lang={lang} />}
        {tab === 'me' && <Me s={s} set={set} lang={lang} setLang={setLang} onEdit={() => setEditing(true)} onInstall={() => setInstallOpen(true)} />}
      </main>
      <nav className="tabbar">{Object.keys(ICONS).map(k =>
        <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><i>{ICONS[k]}</i><span>{T.tabs[k]}</span></button>)}</nav>
    </div>
  )
}
function defaultsFrom(sh) {
  return { sex: 'male', age: 25, height: 172, weight: 75, bodyFat: 20, goal: sh.goal || 'muscle', style: sh.style || 'gym', level: sh.level ?? 0,
    weekdays: sh.weekdays || [6, 1, 3], session: sh.session || 45, equipment: sh.equipment || ['gym'], injuries: [], activity: 'light', sleep: 7, ramadan: false, city: 'riyadh' }
}
