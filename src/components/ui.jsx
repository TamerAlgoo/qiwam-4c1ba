export function Ring({ value, max, label, unit, color = 'var(--teal)', size = 84 }) {
  const r = 34, c = 2 * Math.PI * r, k = Math.min(1, max ? value / max : 0)
  return (
    <div className="ring" style={{ width: size }}>
      <svg viewBox="0 0 80 80" width={size} height={size}>
        <circle cx="40" cy="40" r={r} className="ring-bg" />
        <circle cx="40" cy="40" r={r} stroke={color} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - k)} transform="rotate(-90 40 40)" />
        <text x="40" y="38" textAnchor="middle" className="ring-v">{Math.round(value)}</text>
        <text x="40" y="53" textAnchor="middle" className="ring-u">/ {Math.round(max)}{unit}</text>
      </svg>
      <span>{label}</span>
    </div>
  )
}
export const Sheet = ({ open, onClose, children, title }) => !open ? null : (
  <div className="sheet-bg" onClick={onClose}>
    <div className="sheet" onClick={e => e.stopPropagation()}>
      <div className="sheet-head"><b>{title}</b><button className="icon" onClick={onClose} aria-label="close">✕</button></div>
      {children}
    </div>
  </div>
)
export const Seg = ({ items, value, onChange }) => (
  <div className="seg">{items.map(([k, l]) => <button key={k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}</div>
)
export function speak(text, lang) {
  try {
    const u = new SpeechSynthesisUtterance(text); u.lang = lang === 'ar' ? 'ar-SA' : 'en-US'; u.rate = 1
    speechSynthesis.cancel(); speechSynthesis.speak(u)
  } catch { /* speech not supported */ }
}
export const buzz = (ms = 200) => { try { navigator.vibrate?.(ms) } catch { /* no vibration */ } }
