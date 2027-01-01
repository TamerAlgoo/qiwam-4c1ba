// Personal plan engine: weekly schedule from the onboarding answers.
import { EXERCISES } from '../data/exercises.js'

export const WEEKDAYS = [
  { id: 6, ar: 'السبت', en: 'Sat' }, { id: 0, ar: 'الأحد', en: 'Sun' }, { id: 1, ar: 'الإثنين', en: 'Mon' },
  { id: 2, ar: 'الثلاثاء', en: 'Tue' }, { id: 3, ar: 'الأربعاء', en: 'Wed' }, { id: 4, ar: 'الخميس', en: 'Thu' }, { id: 5, ar: 'الجمعة', en: 'Fri' },
]
const DAY_TYPES = {
  full:  { ar: 'جسم كامل', en: 'Full body', slots: ['legs', 'chest', 'back', 'hinge', 'shoulder', 'core', 'biceps', 'triceps'] },
  fullB: { ar: 'جسم كامل (ب)', en: 'Full body B', slots: ['hinge', 'back', 'chest', 'legs', 'shoulder', 'core', 'triceps', 'calves'] },
  push:  { ar: 'دفع', en: 'Push', slots: ['chest', 'shoulder', 'chest', 'shoulder2', 'triceps', 'core'] },
  pull:  { ar: 'سحب', en: 'Pull', slots: ['back', 'back', 'hinge', 'biceps', 'core', 'biceps'] },
  legs:  { ar: 'أرجل', en: 'Legs', slots: ['legs', 'hinge', 'legs', 'calves', 'core', 'hinge'] },
  upper: { ar: 'علوي', en: 'Upper', slots: ['chest', 'back', 'shoulder', 'back', 'triceps', 'biceps'] },
  lower: { ar: 'سفلي', en: 'Lower', slots: ['legs', 'hinge', 'legs', 'calves', 'core', 'hinge'] },
  skillPush: { ar: 'مهارات + دفع', en: 'Skills + Push', slots: ['skill', 'chest', 'shoulder', 'triceps', 'core', 'chest'] },
  skillPull: { ar: 'مهارات + سحب', en: 'Skills + Pull', slots: ['skill', 'back', 'back', 'biceps', 'core', 'back'] },
  caliLegs: { ar: 'أرجل + بطن', en: 'Legs + Core', slots: ['legs', 'legs', 'hinge', 'calves', 'core', 'core'] },
  wod:   { ar: 'قوة + WOD', en: 'Strength + WOD', slots: ['legs', 'hinge', 'wod'] },
  gym:   { ar: 'جمباز + WOD', en: 'Gymnastics + WOD', slots: ['back', 'chest', 'core', 'wod'] },
  engine:{ ar: 'تحمّل (إنجن)', en: 'Engine', slots: ['wod', 'core'] },
}
function splitFor(style, days, level) {
  if (style === 'crossfit') return ['wod', 'gym', 'engine', 'wod', 'gym', 'engine'].slice(0, days)
  if (style === 'cali') return { 2: ['full', 'fullB'], 3: ['skillPush', 'skillPull', 'caliLegs'], 4: ['skillPush', 'skillPull', 'caliLegs', 'full'],
    5: ['skillPush', 'skillPull', 'caliLegs', 'skillPush', 'skillPull'], 6: ['skillPush', 'skillPull', 'caliLegs', 'skillPush', 'skillPull', 'caliLegs'] }[days]
  if (style === 'mixed') return { 2: ['full', 'wod'], 3: ['full', 'skillPull', 'wod'], 4: ['upper', 'lower', 'skillPush', 'wod'],
    5: ['push', 'pull', 'legs', 'skillPush', 'wod'], 6: ['push', 'pull', 'legs', 'skillPull', 'wod', 'engine'] }[days]
  if (days === 2) return ['full', 'fullB']
  if (days === 3) return level === 0 ? ['full', 'fullB', 'full'] : ['push', 'pull', 'legs']
  if (days === 4) return ['upper', 'lower', 'upper', 'lower']
  if (days === 5) return ['push', 'pull', 'legs', 'upper', 'lower']
  return ['push', 'pull', 'legs', 'push', 'pull', 'legs']
}
function scheme(goal, slot, level) {
  if (slot === 'skill') return { sets: 4, reps: '10–20 ث', repsEn: '10–20 s', rest: 90, rpe: 7 }
  if (slot === 'core') return { sets: 3, reps: '30–45 ث', repsEn: '30–45 s', rest: 45, rpe: 7 }
  if (goal === 'strength') return { sets: level ? 5 : 4, reps: '4–6', rest: 150, rpe: 8 }
  if (goal === 'muscle' || goal === 'recomp') return { sets: level === 2 ? 4 : 3, reps: '8–12', rest: 90, rpe: 8 }
  if (goal === 'fatloss') return { sets: 3, reps: '10–15', rest: 60, rpe: 7 }
  if (goal === 'endurance') return { sets: 3, reps: '15–20', rest: 45, rpe: 7 }
  return { sets: 3, reps: '8–12', rest: 75, rpe: 7 }
}
const STYLE_OK = { gym: ['gym'], home: ['home'], cali: ['cali'], crossfit: ['crossfit'], mixed: ['gym', 'cali', 'crossfit', 'home'] }
function pick(slot, p, used, seed) {
  const eq = new Set(['none', ...(p.equipment || [])])
  if (p.style === 'gym') eq.add('gym')
  const ok = EXERCISES.filter(e => e.slot === slot && e.eq.some(x => eq.has(x)) && e.level <= p.level + (slot === 'skill' ? 0 : 0)
    && !e.inj.some(i => (p.injuries || []).includes(i)) && !used.has(e.id))
  const pref = ok.filter(e => e.styles.some(s => STYLE_OK[p.style]?.includes(s)))
  const pool = pref.length ? pref : ok
  if (!pool.length) return null
  pool.sort((a, b) => b.level - a.level)
  return pool[(seed) % Math.min(pool.length, 2)]
}
const WODS = [
  { kind: 'AMRAP', min: 12, moves: [['pushup', 10], ['airsq', 15], ['burpee', 5]] },
  { kind: 'EMOM', min: 10, moves: [['kbswing', 12], ['pushup', 10]] },
  { kind: 'For Time', min: 15, moves: [['run', 1], ['thruster', 21], ['pullup', 12], ['run', 1]] },
  { kind: 'Tabata', min: 8, moves: [['mountain', 0], ['airsq', 0]] },
  { kind: 'AMRAP', min: 15, moves: [['dbsnatch', 10], ['boxjump', 10], ['plank', 30]] },
  { kind: 'Chipper', min: 20, moves: [['jj', 50], ['lunge', 40], ['pushup', 30], ['airsq', 20], ['burpee', 10]] },
]
function wodFor(p, i) {
  const w = WODS[i % WODS.length]; const eq = new Set(['none', ...(p.equipment || [])])
  const moves = w.moves.map(([id, n]) => {
    const e = EXERCISES.find(x => x.id === id)
    const ok = e && e.eq.some(x => eq.has(x)) && !e.inj.some(j => (p.injuries || []).includes(j))
    const alt = ok ? e : EXERCISES.find(x => x.slot === 'cardio' && x.eq.includes('none') && !x.inj.some(j => (p.injuries || []).includes(j))) || EXERCISES.find(x => x.id === 'plank')
    const scale = p.level === 0 ? 0.6 : p.level === 1 ? 0.8 : 1
    return { id: alt.id, reps: n ? Math.max(1, Math.round(n * scale)) : 0 }
  })
  return { kind: w.kind, minutes: w.min, moves, scale: ['Beginner', 'Scaled', 'Rx'][p.level] }
}
export function buildPlan(p) {
  const days = p.weekdays?.length || p.days || 3
  const split = splitFor(p.style, days, p.level)
  const maxEx = { 20: 3, 30: 4, 45: 5, 60: 6, 90: 8 }[p.session] || 5
  const order = WEEKDAYS.map(d => d.id).filter(id => (p.weekdays || []).includes(id))
  const week = WEEKDAYS.map(d => {
    const idx = order.indexOf(d.id)
    if (idx < 0) return { day: d.id, rest: true, type: null }
    const type = split[idx % split.length]; const dt = DAY_TYPES[type]
    const used = new Set(); const items = []; let wod = null
    for (const [k, slot] of dt.slots.entries()) {
      if (items.length >= maxEx) break
      if (slot === 'wod') { wod = wodFor(p, idx); continue }
      const e = pick(slot, p, used, idx + k); if (!e) continue
      used.add(e.id); items.push({ id: e.id, ...scheme(p.goal, slot, p.level) })
    }
    const minutes = items.reduce((s, x) => s + x.sets * (0.75 + x.rest / 60), 0) + (wod ? wod.minutes : 0) + 8
    return { day: d.id, rest: false, type, name: { ar: dt.ar, en: dt.en }, items, wod, minutes: Math.round(minutes) }
  })
  return { createdAt: Date.now(), week, split }
}
// 12-week phases with a deload every 5th week
export function phaseOf(startTs, now = Date.now()) {
  const w = Math.floor((now - startTs) / (7 * 864e5)) + 1
  const wk = ((w - 1) % 12) + 1
  const deload = wk % 5 === 0
  const phase = wk <= 4 ? { ar: 'تأسيس', en: 'Adaptation' } : wk <= 8 ? { ar: 'بناء', en: 'Build' } : { ar: 'ذروة', en: 'Peak' }
  return { week: wk, deload, phase }
}
export function readinessFactor(r) {
  if (!r) return 1
  const score = (r.sleep + r.energy + (6 - r.soreness) + (6 - r.stress)) / 20  // 0.2..1
  return score < 0.45 ? 0.6 : score < 0.65 ? 0.8 : 1
}
export { DAY_TYPES }
