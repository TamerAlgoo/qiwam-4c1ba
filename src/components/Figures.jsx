import { useEffect, useId, useRef, useState } from 'react'

// ---------- Body-fat figure: faceless silhouette whose shape follows body-fat % ----------
export function BodyFigure({ sex = 'male', bf = 20, selected = false, size = 140 }) {
  const m = sex === 'male'
  const sh = m ? 50 - Math.max(0, bf - 25) * 0.1 : 42
  const ch = m ? 40 + bf * 0.28 : 34 + bf * 0.32
  const wa = m ? 26 + bf * 0.78 : 22 + bf * 0.62
  const hp = m ? 32 + bf * 0.5 : 38 + bf * 0.6
  const th = m ? 13 + bf * 0.22 : 14 + bf * 0.27
  const arm = m ? 8 + bf * 0.12 : 7 + bf * 0.11
  const belly = Math.max(0, bf - (m ? 22 : 30)) * 0.45
  const cx = 60, uid = useId().replace(/:/g, ''), fill = `url(#bf${uid})`
  const P = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + ' Z'
  const torso = `M ${cx - 7} 40 Q ${cx - sh / 2} 44 ${cx - sh / 2} 54 Q ${cx - ch / 2} 70 ${cx - wa / 2 - belly * 0.3} 112
    Q ${cx - hp / 2} 124 ${cx - hp / 2} 138 L ${cx + hp / 2} 138 Q ${cx + hp / 2} 124 ${cx + wa / 2 + belly * 0.3} 112
    Q ${cx + ch / 2} 70 ${cx + sh / 2} 54 Q ${cx + sh / 2} 44 ${cx + 7} 40 Z`
  const belt = belly > 0 ? `M ${cx - wa / 2} 100 Q ${cx} ${112 + belly} ${cx + wa / 2} 100` : null
  const leg = (s) => P([[cx + s * 2, 136], [cx + s * (hp / 2), 136], [cx + s * (hp / 2 - 2), 170], [cx + s * (th / 2 + 4), 204], [cx + s * 9, 246], [cx + s * 3, 246], [cx + s * 3, 204], [cx + s * 2, 170]])
  const armP = (s) => P([[cx + s * (sh / 2 - 3), 48], [cx + s * (sh / 2 + arm * 0.6), 56], [cx + s * (sh / 2 + arm * 0.55 + 3), 96], [cx + s * (sh / 2 + 5), 132], [cx + s * (sh / 2), 132], [cx + s * (sh / 2 - 1), 96], [cx + s * (sh / 2 - 3), 64]])
  const defined = m ? bf <= 15 : bf <= 20
  return (
    <svg viewBox="0 0 120 256" width={size} height={size * 256 / 120} className={'body-fig' + (selected ? ' sel' : '')} aria-hidden>
      <defs><radialGradient id={`bf${uid}`} cx="38%" cy="28%" r="85%">
        <stop offset="0" stopColor={selected ? '#7FF0E4' : 'var(--fig-hi)'} /><stop offset=".5" stopColor={selected ? 'var(--teal)' : 'var(--fig)'} />
        <stop offset="1" stopColor={selected ? '#0A6B62' : 'var(--fig-dark)'} /></radialGradient></defs>
      <ellipse cx={cx} cy={250} rx={34} ry={4} fill="rgba(0,0,0,.25)" />
      <g fill={fill}>
        <circle cx={cx} cy={22} r={14} />
        <rect x={cx - 5} y={33} width={10} height={10} rx={3} />
        <path d={torso} />
        <path d={leg(-1)} /><path d={leg(1)} />
        <path d={armP(-1)} /><path d={armP(1)} />
      </g>
      {defined && <g stroke="rgba(0,0,0,.25)" strokeWidth="1.2" fill="none" strokeLinecap="round">
        <path d={`M ${cx} 78 L ${cx} 112`} /><path d={`M ${cx - 8} 90 L ${cx + 8} 90 M ${cx - 8} 100 L ${cx + 8} 100`} />
        {m && <path d={`M ${cx - ch / 2 + 6} 68 Q ${cx} 76 ${cx + ch / 2 - 6} 68`} />}</g>}
      {belt && <path d={belt} stroke="rgba(0,0,0,.22)" strokeWidth="1.5" fill="none" />}
    </svg>
  )
}

// ---------- Exercise figure: faceless stick figure animated between two poses ----------
// joints: head, shoulder, hip, elbowF, handF, elbowB, handB, kneeF, footF, kneeB, footB  (side view, ground y=95)
const ST = [[50,12],[50,24],[50,52],[54,38],[56,50],[46,38],[44,50],[52,73],[54,94],[48,73],[46,94]]
const POSES = {
  stand: [ST, ST],
  squat: [ST, [[58,30],[52,42],[36,66],[64,44],[76,44],[60,46],[72,46],[58,70],[54,94],[54,71],[50,94]]],
  pushup: [[[85,55],[76,60],[46,66],[76,74],[76,89],[74,74],[74,89],[30,72],[12,79],[30,72],[12,79]],
           [[87,70],[77,77],[46,78],[86,75],[76,89],[84,75],[74,89],[30,82],[12,84],[30,82],[12,84]]],
  press: [[[20,76],[30,78],[58,78],[30,64],[30,50],[30,64],[30,50],[72,66],[80,94],[72,66],[80,94]],
          [[20,76],[30,78],[58,78],[36,72],[30,66],[36,72],[30,66],[72,66],[80,94],[72,66],[80,94]]],
  ohp: [[[50,12],[50,24],[50,52],[58,24],[56,14],[42,24],[44,14],ST[7],ST[8],ST[9],ST[10]],
        [[50,14],[50,26],[50,53],[54,10],[52,0],[46,10],[48,0],ST[7],ST[8],ST[9],ST[10]]],
  row: [[[66,34],[60,40],[40,56],[62,54],[64,68],[60,54],[62,68],[48,74],[50,94],[44,74],[44,94]],
        [[66,34],[60,40],[40,56],[54,46],[60,54],[52,46],[58,54],[48,74],[50,94],[44,74],[44,94]]],
  curl: [[ST[0],ST[1],ST[2],[52,38],[54,52],[48,38],[46,52],ST[7],ST[8],ST[9],ST[10]],
         [ST[0],ST[1],ST[2],[52,38],[60,30],[48,38],[54,30],ST[7],ST[8],ST[9],ST[10]]],
  dip: [[[50,10],[50,22],[50,50],[44,30],[44,40],[44,30],[44,40],[56,66],[52,82],[54,66],[50,82]],
        [[52,22],[52,34],[50,60],[40,32],[44,40],[40,32],[44,40],[58,74],[54,90],[56,74],[52,90]]],
  pike: [[[62,78],[58,70],[44,44],[60,80],[62,92],[58,80],[60,92],[36,70],[28,94],[36,70],[28,94]],
         [[64,88],[60,80],[44,48],[66,84],[62,92],[64,84],[60,92],[36,72],[28,94],[36,72],[28,94]]],
  lateral: [[ST[0],ST[1],ST[2],[52,38],[54,50],[48,38],[46,50],ST[7],ST[8],ST[9],ST[10]],
            [ST[0],ST[1],ST[2],[60,26],[70,26],[40,26],[30,26],ST[7],ST[8],ST[9],ST[10]]],
  lunge: [ST, [[50,22],[50,34],[48,62],[54,48],[56,60],[46,48],[44,60],[64,72],[66,94],[36,84],[28,94]]],
  hinge: [ST, [[72,36],[64,40],[44,54],[64,54],[64,68],[62,54],[62,68],[48,74],[50,94],[46,74],[46,94]]],
  bridge: [[[14,88],[22,88],[48,88],[22,92],[30,94],[22,92],[30,94],[62,74],[70,94],[62,74],[70,94]],
           [[14,88],[22,86],[48,70],[22,92],[30,94],[22,92],[30,94],[62,68],[70,94],[62,68],[70,94]]],
  calf: [ST, [[50,8],[50,20],[50,48],[54,34],[56,46],[46,34],[44,46],[52,69],[54,90],[48,69],[46,90]]],
  plank: [[[84,62],[76,66],[46,70],[76,80],[86,82],[74,80],[84,82],[30,74],[12,80],[30,74],[12,80]],
          [[84,62],[76,66],[46,68],[76,80],[86,82],[74,80],[84,82],[56,78],[40,82],[30,74],[12,80]]],
  hollow: [[[22,82],[30,84],[56,88],[22,80],[10,76],[22,80],[10,76],[72,84],[90,80],[72,84],[90,80]],
           [[20,78],[30,82],[56,88],[20,76],[8,70],[20,76],[8,70],[72,82],[90,76],[72,82],[90,76]]],
  hangleg: [[[50,16],[50,26],[50,54],[48,14],[48,4],[52,14],[52,4],[50,74],[50,94],[50,74],[50,94]],
            [[50,16],[50,26],[50,54],[48,14],[48,4],[52,14],[52,4],[70,52],[88,52],[70,52],[88,52]]],
  lsit: [[[50,30],[50,42],[50,68],[44,56],[44,68],[56,56],[56,68],[70,68],[90,68],[70,68],[90,68]],
         [[50,28],[50,40],[50,66],[44,54],[44,68],[56,54],[56,68],[70,64],[90,62],[70,64],[90,62]]],
  crunch: [[[16,84],[26,86],[50,90],[28,80],[22,74],[28,80],[22,74],[64,74],[74,94],[64,74],[74,94]],
           [[26,72],[32,78],[50,90],[34,70],[28,64],[34,70],[28,64],[64,74],[74,94],[64,74],[74,94]]],
  burpee: [[[58,30],[52,42],[38,66],[60,60],[62,92],[58,60],[60,92],[56,72],[52,94],[54,72],[50,94]],
           [[50,4],[50,16],[50,44],[58,4],[60,-6],[42,4],[40,-6],[52,64],[54,84],[48,64],[46,84]]],
  jack: [ST, [[50,12],[50,24],[50,52],[62,14],[66,2],[38,14],[34,2],[60,72],[66,94],[40,72],[34,94]]],
  jog: [[[54,12],[53,24],[50,52],[60,36],[66,30],[44,38],[40,46],[62,66],[60,86],[44,72],[32,84]],
        [[54,12],[53,24],[50,52],[44,38],[40,46],[60,36],[66,30],[44,72],[32,84],[62,66],[60,86]]],
  pullup: [[[50,22],[50,32],[50,60],[46,18],[46,6],[54,18],[54,6],[50,78],[50,96],[50,78],[50,96]],
           [[50,6],[50,16],[50,44],[40,14],[46,6],[60,14],[54,6],[52,62],[50,80],[50,62],[50,80]]],
  handstand: [[[50,84],[50,74],[50,44],[46,84],[46,94],[54,84],[54,94],[50,24],[50,4],[50,24],[50,4]],
              [[50,84],[50,74],[51,44],[46,84],[46,94],[54,84],[54,94],[52,24],[54,4],[50,24],[48,4]]],
  crow: [[[64,74],[58,72],[40,64],[60,82],[60,94],[56,82],[56,94],[54,70],[40,78],[54,70],[40,78]],
         [[66,78],[60,76],[42,62],[62,84],[60,94],[58,84],[56,94],[56,66],[42,72],[56,66],[42,72]]],
  lever: [[[34,26],[40,24],[58,36],[44,14],[48,4],[44,14],[48,4],[66,26],[56,30],[66,26],[56,30]],
          [[34,24],[40,22],[60,30],[44,12],[48,4],[44,12],[48,4],[70,22],[62,26],[70,22],[62,26]]],
}
const lerpPt = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]

const PROPS = {
  bench: 'bb', dbpress: 'db', ohp: 'bb', dbohp: 'db', lateral: 'db', row: 'bb', dbrow: 'db', curl: 'db', squat: 'bb', gobletsq: 'kb',
  lunge: 'db', bulgarian: 'db', deadlift: 'bb', rdl: 'db', kbswing: 'kb', thruster: 'bb', wallball: 'ball', dbsnatch: 'db', pushdown: 'band',
  boxjump: 'box', dips: 'bars', latpull: 'bar', pullup: 'bar', negpull: 'bar', chinup: 'bar', muscleup: 'bar', legraise: 'bar', tuckfl: 'bar',
}
export function ExerciseFigure({ pose = 'stand', size = 160, speed = 1.6, playing = true, ex }) {
  const [u, setU] = useState(0); const raf = useRef(); const uid = useId().replace(/:/g, '')
  useEffect(() => {
    if (!playing) return
    let t0 = performance.now()
    const tick = (t) => { const k = ((t - t0) / 1000) * speed; setU((1 - Math.cos(k * Math.PI)) / 2); raf.current = requestAnimationFrame(tick) }
    raf.current = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf.current)
  }, [playing, speed])
  const [A, B] = POSES[pose] || POSES.stand
  const J = A.map((p, i) => lerpPt(p, B[i], u))
  const prop = PROPS[ex] || (['pullup', 'hangleg', 'lever'].includes(pose) ? 'bar' : null)
  // tubular 3D limb: dark base + light core + soft highlight
  const limb = (i, j, w, back) => <g key={i + '-' + j}>
    <line x1={J[i][0]} y1={J[i][1]} x2={J[j][0]} y2={J[j][1]} stroke={back ? 'var(--limb-back)' : 'var(--limb-dark)'} strokeWidth={w} strokeLinecap="round" />
    <line x1={J[i][0] - .6} y1={J[i][1] - .9} x2={J[j][0] - .6} y2={J[j][1] - .9} stroke={back ? 'var(--limb-back-hi)' : 'var(--limb)'} strokeWidth={w * .55} strokeLinecap="round" />
    <line x1={J[i][0] - 1.1} y1={J[i][1] - 1.6} x2={J[j][0] - 1.1} y2={J[j][1] - 1.6} stroke="rgba(255,255,255,.35)" strokeWidth={w * .18} strokeLinecap="round" />
  </g>
  const joint = (i, r, back) => <circle key={'j' + i} cx={J[i][0]} cy={J[i][1]} r={r} fill={`url(#${back ? 'jb' : 'jf'}${uid})`} />
  const hands = [J[4], J[6]]
  const mid = [(J[4][0] + J[6][0]) / 2, (J[4][1] + J[6][1]) / 2]
  const Dumbbell = ({ at }) => <g transform={`translate(${at[0]} ${at[1]})`}>
    <rect x="-6" y="-1.3" width="12" height="2.6" rx="1.2" fill="#8A94A6" />
    <rect x="-8" y="-4" width="3.6" height="8" rx="1.4" fill={`url(#pl${uid})`} /><rect x="4.4" y="-4" width="3.6" height="8" rx="1.4" fill={`url(#pl${uid})`} />
  </g>
  const Barbell = () => <g>
    <line x1={mid[0] - 30} y1={mid[1]} x2={mid[0] + 30} y2={mid[1]} stroke="#B8C0CC" strokeWidth="2.2" strokeLinecap="round" />
    <ellipse cx={mid[0] - 24} cy={mid[1]} rx="3" ry="10" fill={`url(#pl${uid})`} /><ellipse cx={mid[0] + 24} cy={mid[1]} rx="3" ry="10" fill={`url(#pl${uid})`} />
  </g>
  const Kettlebell = () => <g transform={`translate(${mid[0]} ${mid[1] + 6})`}>
    <path d="M -4 -5 Q 0 -11 4 -5" stroke="#3A3F48" strokeWidth="2.2" fill="none" /><circle r="6.5" fill={`url(#kb${uid})`} /></g>
  return (
    <svg viewBox="-5 -12 110 112" width={size} height={size} className="ex-fig" aria-hidden>
      <defs>
        <radialGradient id={`hd${uid}`} cx="38%" cy="32%" r="70%"><stop offset="0" stopColor="var(--skin-hi)" /><stop offset=".55" stopColor="var(--skin)" /><stop offset="1" stopColor="var(--skin-dark)" /></radialGradient>
        <radialGradient id={`jf${uid}`} cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="var(--limb)" /><stop offset="1" stopColor="var(--limb-dark)" /></radialGradient>
        <radialGradient id={`jb${uid}`} cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="var(--limb-back-hi)" /><stop offset="1" stopColor="var(--limb-back)" /></radialGradient>
        <linearGradient id={`pl${uid}`} x1="0" x2="1"><stop offset="0" stopColor="#1B1F26" /><stop offset=".45" stopColor="#4A5262" /><stop offset="1" stopColor="#15181D" /></linearGradient>
        <radialGradient id={`kb${uid}`} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#FF8A6B" /><stop offset="1" stopColor="#B83418" /></radialGradient>
        <linearGradient id={`tor${uid}`} x1="0" x2="1"><stop offset="0" stopColor="var(--shirt-dark)" /><stop offset=".45" stopColor="var(--shirt)" /><stop offset="1" stopColor="var(--shirt-dark)" /></linearGradient>
      </defs>
      <ellipse cx={(J[8][0] + J[10][0]) / 2} cy="96" rx="22" ry="3" fill="rgba(0,0,0,.28)" />
      <line x1="-5" y1="96.5" x2="105" y2="96.5" className="ground" />
      {prop === 'bar' && <g><line x1="14" y1="4" x2="86" y2="4" stroke="#C9CFD8" strokeWidth="3" strokeLinecap="round" /><line x1="16" y1="4" x2="16" y2="-10" stroke="#5B6575" strokeWidth="2.5" /><line x1="84" y1="4" x2="84" y2="-10" stroke="#5B6575" strokeWidth="2.5" /></g>}
      {(pose === 'press' || prop === 'bench') && <g><rect x="14" y="80" width="50" height="6" rx="3" fill="#2E3440" /><rect x="14" y="79" width="50" height="2.5" rx="1.2" fill="#FF5A36" /><rect x="22" y="86" width="3" height="10" fill="#2E3440" /><rect x="54" y="86" width="3" height="10" fill="#2E3440" /></g>}
      {prop === 'box' && <g><rect x="66" y="74" width="26" height="22" rx="2" fill="#7A5230" /><rect x="66" y="74" width="26" height="4" fill="#9A6B40" /></g>}
      {prop === 'bars' && <g><line x1="30" y1="40" x2="62" y2="40" stroke="#C9CFD8" strokeWidth="3" strokeLinecap="round" /><line x1="34" y1="40" x2="34" y2="96" stroke="#5B6575" strokeWidth="2.5" /><line x1="58" y1="40" x2="58" y2="96" stroke="#5B6575" strokeWidth="2.5" /></g>}
      {prop === 'band' && <path d={`M ${mid[0]} ${mid[1]} Q ${mid[0] + 6} -4 ${mid[0] + 2} -10`} stroke="#12B5A6" strokeWidth="2" fill="none" />}
      <g>{limb(1, 5, 7.5, 1)}{limb(5, 6, 6.5, 1)}{limb(2, 9, 9, 1)}{limb(9, 10, 8, 1)}{joint(5, 3.6, 1)}{joint(9, 4.4, 1)}</g>
      {prop === 'db' && <Dumbbell at={hands[1]} />}
      <line x1={J[1][0]} y1={J[1][1]} x2={J[2][0]} y2={J[2][1]} stroke={`url(#tor${uid})`} strokeWidth="15" strokeLinecap="round" />
      <line x1={J[1][0] - 1.5} y1={J[1][1]} x2={J[2][0] - 1.5} y2={J[2][1]} stroke="rgba(255,255,255,.16)" strokeWidth="4" strokeLinecap="round" />
      <g>{limb(2, 7, 9.5)}{limb(7, 8, 8.5)}{joint(7, 4.8)}{limb(1, 3, 8)}{limb(3, 4, 7)}{joint(3, 4)}{joint(1, 5.4)}</g>
      {J[8] && <ellipse cx={J[8][0] + 2} cy={J[8][1] + 1} rx="5" ry="2.6" fill="var(--shoe)" />}
      {prop === 'db' && <Dumbbell at={hands[0]} />}
      {prop === 'bb' && <Barbell />}
      {prop === 'kb' && <Kettlebell />}
      {prop === 'ball' && <circle cx={mid[0]} cy={mid[1] - 4} r="8" fill={`url(#kb${uid})`} />}
      <circle cx={J[0][0]} cy={J[0][1]} r="7.6" fill={`url(#hd${uid})`} />
    </svg>
  )
}
