import { useEffect, useState } from 'react'
const KEY = 'qiwam.v1'
const DEFAULT = { lang: null, theme: 'dark', profile: null, plan: null, logs: [], food: {}, weights: [], readiness: {}, skills: {}, chat: [] }
export function load() {
  try { return { ...DEFAULT, ...(JSON.parse(localStorage.getItem(KEY)) || {}) } } catch { return { ...DEFAULT } }
}
export function useStore() {
  const [s, setS] = useState(load)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(s)) }, [s])
  const set = (patch) => setS(prev => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }))
  return [s, set]
}
export const todayKey = (d = new Date()) => d.toISOString().slice(0, 10)
export function exportData(s) {
  const blob = new Blob([JSON.stringify(s, null, 1)], { type: 'application/json' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `qiwam-backup-${todayKey()}.json`; a.click()
}
export function wipe() { localStorage.removeItem(KEY); location.reload() }
export const CITIES = {
  riyadh: { ar: 'الرياض', en: 'Riyadh', lat: 24.7136, lon: 46.6753 }, jeddah: { ar: 'جدة', en: 'Jeddah', lat: 21.4858, lon: 39.1925 },
  makkah: { ar: 'مكة', en: 'Makkah', lat: 21.3891, lon: 39.8579 }, madinah: { ar: 'المدينة', en: 'Madinah', lat: 24.5247, lon: 39.5692 },
  dammam: { ar: 'الدمام', en: 'Dammam', lat: 26.4207, lon: 50.0888 }, abha: { ar: 'أبها', en: 'Abha', lat: 18.2164, lon: 42.5053 },
  tabuk: { ar: 'تبوك', en: 'Tabuk', lat: 28.3835, lon: 36.5662 }, qassim: { ar: 'القصيم', en: 'Qassim', lat: 26.3260, lon: 43.9750 },
  hail: { ar: 'حائل', en: "Ha'il", lat: 27.5114, lon: 41.7208 }, taif: { ar: 'الطائف', en: 'Taif', lat: 21.2854, lon: 40.4183 },
  kuwait: { ar: 'الكويت', en: 'Kuwait', lat: 29.3759, lon: 47.9774 }, dubai: { ar: 'دبي', en: 'Dubai', lat: 25.2048, lon: 55.2708 },
  doha: { ar: 'الدوحة', en: 'Doha', lat: 25.2854, lon: 51.5310 }, manama: { ar: 'المنامة', en: 'Manama', lat: 26.2285, lon: 50.5860 },
  muscat: { ar: 'مسقط', en: 'Muscat', lat: 23.5880, lon: 58.3829 }, cairo: { ar: 'القاهرة', en: 'Cairo', lat: 30.0444, lon: 31.2357 },
}
