// Netlify Function: sports-only AI coach on the Google Gemini API free tier.
// The key lives ONLY in the Netlify environment variable GEMINI_API_KEY (never in the front-end).
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest'
const hits = new Map() // naive per-instance rate limit: 20 requests / 10 min per IP

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  const key = process.env.GEMINI_API_KEY
  if (!key) return Response.json({ error: 'no_key' }, { status: 503 })
  const ip = req.headers.get('x-nf-client-connection-ip') || 'x'
  const now = Date.now(); const arr = (hits.get(ip) || []).filter(t => now - t < 600000)
  if (arr.length >= 20) return Response.json({ error: 'rate_limited' }, { status: 429 })
  arr.push(now); hits.set(ip, arr)
  let body; try { body = await req.json() } catch { return Response.json({ error: 'bad_json' }, { status: 400 }) }
  const { lang = 'ar', messages = [], profile = {}, targets = {} } = body
  const sys = `You are Qiwam Coach, a friendly, practical sports coach inside a fitness app.
Only answer about training, exercise technique, nutrition, recovery, sleep, calisthenics and CrossFit. Politely refuse other topics.
Reply in ${lang === 'ar' ? 'simple Gulf-friendly Arabic' : 'simple English'}, short (max ~120 words), with concrete numbers when useful.
Never diagnose; for pain, injuries or medical conditions advise seeing a doctor.
User profile: ${JSON.stringify({ sex: profile.sex, age: profile.age, height: profile.height, weight: profile.weight, bodyFat: profile.bodyFat, goal: profile.goal, style: profile.style, level: profile.level, days: profile.weekdays?.length, equipment: profile.equipment, injuries: profile.injuries, ramadan: profile.ramadan })}
Daily targets: ${JSON.stringify(targets)}`
  const contents = messages.slice(-10).map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: String(m.text).slice(0, 2000) }] }))
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents, generationConfig: { temperature: 0.6, maxOutputTokens: 400 } }),
    })
    if (!r.ok) return Response.json({ error: 'upstream', status: r.status }, { status: 502 })
    const j = await r.json()
    const text = j?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || ''
    return Response.json({ text })
  } catch { return Response.json({ error: 'network' }, { status: 502 }) }
}
