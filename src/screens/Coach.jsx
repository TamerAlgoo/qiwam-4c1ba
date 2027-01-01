import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n.js'

import { coachAnswer } from '../lib/coachkb.js'

export default function Coach({ s, set, lang }) {
  const T = t(lang); const [q, setQ] = useState(''); const [busy, setBusy] = useState(false); const end = useRef()
  const chat = s.chat.length ? s.chat : [{ role: 'model', text: T.coachHello }]
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [s.chat.length, busy])
  const send = async () => {
    const text = q.trim(); if (!text || busy) return
    setQ(''); const hist = [...chat, { role: 'user', text }]; set({ chat: hist }); setBusy(true)
    let reply = null
    try {
      if (navigator.onLine) {
        const r = await fetch('/.netlify/functions/coach', { method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ lang, messages: hist.slice(-10), profile: s.profile, targets: s.targets }) })
        if (r.ok) reply = (await r.json()).text
      }
    } catch { /* fall back below */ }
    if (!reply) reply = coachAnswer(text, s, lang)
    set({ chat: [...hist, { role: 'model', text: reply }] }); setBusy(false)
  }
  return (
    <div className="page coach">
      <h1>{T.tabs.coach}</h1>
      <div className="chat">
        {chat.map((m, i) => <div key={i} className={'msg ' + m.role}>{m.text}</div>)}
        {busy && <div className="msg model typing">…</div>}
        <div ref={end} />
      </div>
      <div className="composer">
        <input value={q} placeholder={T.ask} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
        <button className="btn" onClick={send} disabled={busy}>{T.send}</button>
      </div>
      <p className="tiny muted center">{T.disclaimer}</p>
    </div>
  )
}
