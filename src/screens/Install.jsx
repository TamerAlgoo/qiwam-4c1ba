import { useEffect, useState } from 'react'
import { t } from '../i18n.js'
import { useQR } from './Me.jsx'

export const platform = () => {
  const ua = navigator.userAgent || ''
  const inApp = /Instagram|FBAN|FBAV|TikTok|musical_ly|Snapchat|Line\/|WhatsApp/i.test(ua)
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const android = /Android/i.test(ua)
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone
  return { inApp, ios, android, standalone }
}
export default function Install({ lang, setLang, promptEvt, onBack }) {
  const T = t(lang), pf = platform(), qr = useQR(location.origin + '/install')
  const [apk, setApk] = useState(false)
  useEffect(() => { fetch('/qiwam.apk', { method: 'HEAD' }).then(r => setApk(r.ok && !(r.headers.get('content-type') || '').includes('text/html'))).catch(() => {}) }, [])
  const install = async () => { if (promptEvt) { promptEvt.prompt(); await promptEvt.userChoice } }
  return (
    <div className="page install">
      <div className="row between">{onBack ? <button className="icon" onClick={onBack}>✕</button> : <span />}
        <button className="link" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'English' : 'العربية'}</button></div>
      <div className="center">
        <img src="/icons/icon-512.png" width="112" height="112" alt="" className="logo" />
        <h1>{T.appName}</h1><p className="muted">{T.tagline}</p>
      </div>
      <div className="feat">
        <div>🎯 {lang === 'ar' ? 'خطة وجدول تمارين على مقاسك' : 'A plan and schedule made for you'}</div>
        <div>🧍 {lang === 'ar' ? 'حدد نسبة دهونك بالصور' : 'Pick your body fat visually'}</div>
        <div>🤖 {lang === 'ar' ? 'مدرب شخصي للنادي والكالستنكس والكروس فت' : 'Personal coach for gym, calisthenics & CrossFit'}</div>
      </div>
      <section className="card center">
        <h3>{T.install}</h3><p className="muted">{T.installSub}</p>
        {pf.standalone ? <p>✓ {lang === 'ar' ? 'التطبيق مثبّت' : 'Already installed'}</p>
          : pf.inApp ? <p className="warn-text">{T.inApp}</p>
          : pf.ios ? <ol className="steps">{T.iosSteps.map((x, i) => <li key={i}>{x}</li>)}</ol>
          : promptEvt ? <button className="btn big" onClick={install}>📲 {T.install}</button>
          : <p className="muted">{lang === 'ar' ? 'من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».' : 'From the browser menu ⋮ choose “Install app” or “Add to Home screen”.'}</p>}
        {pf.android && apk && <a className="btn ghost" href="/qiwam.apk" download>{lang === 'ar' ? 'أو نزّل ملف APK للأندرويد' : 'Or download the Android APK'}</a>}
      </section>
      <section className="card center">
        {qr && <img src={qr} width="220" height="220" alt="QR" className="qr" />}
        <p className="muted tiny">{lang === 'ar' ? 'امسح الرمز من جوال ثاني عشان تثبّت التطبيق' : 'Scan from another phone to install'}</p>
      </section>
    </div>
  )
}
