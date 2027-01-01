// Calories, macros, body fat and strength formulas. All weights in kg, heights in cm.
export const ACTIVITY = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very: 1.9 }

export function bmrMifflin({ sex, weight, height, age }) {
  return 10 * weight + 6.25 * height - 5 * age + (sex === 'male' ? 5 : -161)
}
export function bmrKatch({ weight, bodyFat }) {
  const lbm = weight * (1 - bodyFat / 100)
  return 370 + 21.6 * lbm
}
export function targets(p) {
  const mif = bmrMifflin(p)
  const bmr = p.bodyFat ? (mif + bmrKatch(p)) / 2 : mif
  const tdee = bmr * (ACTIVITY[p.activity] || 1.375)
  const adj = { fatloss: -0.18, muscle: 0.08, recomp: 0, strength: 0.05, endurance: 0, health: 0 }[p.goal] ?? 0
  let calories = Math.round((tdee * (1 + adj)) / 10) * 10
  const proteinPerKg = { fatloss: 2.1, muscle: 1.9, recomp: 2.1, strength: 1.9, endurance: 1.6, health: 1.6 }[p.goal] ?? 1.8
  // use lean-ish reference weight for very high body fat
  const refW = p.bodyFat && p.bodyFat > 30 ? p.weight * (1 - p.bodyFat / 100) / 0.75 : p.weight
  const protein = Math.round(proteinPerKg * refW)
  const fat = Math.round(Math.max(0.8 * p.weight, (calories * 0.25) / 9))
  const carbs = Math.max(50, Math.round((calories - protein * 4 - fat * 9) / 4))
  calories = protein * 4 + fat * 9 + carbs * 4
  const water = Math.round((p.weight * 0.035 + (p.days || 3) * 0.1) * 10) / 10
  const fiber = Math.round((calories / 1000) * 14)
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), calories, protein, fat, carbs, water, fiber,
    restDay: { calories: calories - 150, carbs: Math.max(50, carbs - 38) } }
}
// US Navy body fat
export function navyBodyFat({ sex, height, neck, waist, hip }) {
  if (!neck || !waist || (sex === 'female' && !hip)) return null
  const v = sex === 'male'
    ? 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450
    : 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(height)) - 450
  return Math.round(v * 10) / 10
}
export const oneRM = (w, r) => r <= 1 ? w : Math.round(((w * (1 + r / 30)) + (w * 36 / (37 - r))) / 2 * 10) / 10
export const repTable = (orm) => Array.from({ length: 15 }, (_, i) => {
  const r = i + 1; const pct = r === 1 ? 1 : 1 / ((1 + r / 30 + 36 / (37 - r)) / 2)
  return { reps: r, weight: Math.round(orm * pct * 2) / 2, pct: Math.round(pct * 100) }
})
export function plates(total, bar = 20, avail = [25, 20, 15, 10, 5, 2.5, 1.25]) {
  let side = (total - bar) / 2; const out = []
  if (side <= 0) return out
  for (const p of avail) while (side >= p - 1e-9) { out.push(p); side -= p }
  return out
}
export const bmi = (w, h) => Math.round((w / ((h / 100) ** 2)) * 10) / 10
