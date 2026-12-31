import { useEffect, useRef, useState } from 'react'
import type { MotionGraphicId } from './studyBook'
import { EvenOddRulesWorld, LargestSmallestWorld, PrimeNumbersWorld } from './MotionWorlds'
import { MOTION_SFX_CUES, motionSfx } from './motionSfx'

type Chapter = {
  label: string
  start: number
}

const MOTION_CHAPTERS: Record<MotionGraphicId, { chapters: readonly Chapter[]; fallbackDuration: number }> = {
  'number-classification': {
    fallbackDuration: 295,
    chapters: [
      { label: 'সূচনা', start: 0 },
      { label: 'বাস্তব সংখ্যা', start: 8 },
      { label: 'জটিল সংখ্যা', start: 36 },
      { label: 'মূলদ সংখ্যা', start: 53 },
      { label: 'অমূলদ সংখ্যা', start: 104 },
      { label: 'পূর্ণসংখ্যা ও ০', start: 144 },
      { label: 'মৌলিক ও যৌগিক', start: 190 },
      { label: 'ভগ্নাংশ', start: 231 },
      { label: 'পূর্ণাঙ্গ মানচিত্র', start: 285 },
    ],
  },
  'place-value': {
    fallbackDuration: 129,
    chapters: [
      { label: 'স্থানীয় মান কী', start: 0 },
      { label: 'ডান থেকে ঘর গণনা', start: 14.5 },
      { label: '৫৫৫ উদাহরণ', start: 32.5 },
      { label: '২৩০০৫ প্রশ্ন', start: 70 },
      { label: '100z + 10y + x', start: 89.5 },
    ],
  },
  'largest-smallest': {
    fallbackDuration: 115,
    chapters: [
      { label: 'সূচনা ও সতর্কতা', start: 0 },
      { label: 'বৃহত্তম (৩২১০)', start: 13.5 },
      { label: 'শূন্যের ফাঁদ', start: 33 },
      { label: 'ক্ষুদ্রতম (১০২৩)', start: 55 },
      { label: '৩৭তম বিসিএস', start: 77 },
      { label: '১০০ ও ৯৯৯', start: 96 },
    ],
  },
  'prime-numbers': {
    fallbackDuration: 142,
    chapters: [
      { label: 'মৌলিক সংজ্ঞা', start: 0 },
      { label: '৩টি জরুরি নিয়ম', start: 15.5 },
      { label: '১ থেকে ১০০ ছক', start: 39 },
      { label: '১০১ থেকে ২০০ কোড', start: 77 },
      { label: 'পর্যন্ত বনাম মধ্যে', start: 89 },
      { label: 'সহ-মৌলিক', start: 110 },
    ],
  },
  'even-odd-rules': {
    fallbackDuration: 124,
    chapters: [
      { label: 'সূচনা', start: 0 },
      { label: '2x ও 2x+1', start: 15 },
      { label: 'যোগ ও বিয়োগ', start: 40 },
      { label: 'গুণের নিয়ম', start: 59 },
      { label: '৩৫তম বিসিএস কৌশল', start: 86 },
    ],
  },
}

const SPEEDS = [0.75, 1, 1.25, 1.5] as const

// Measured motion curves (seek-safe, frame-accurate from audio time t)
function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

function progress(t: number, start: number, duration: number) {
  return clamp01((t - start) / duration)
}

function easeOutExpo(x: number) {
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)
}

function easeOutBack(x: number) {
  const c1 = 1.45
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}

function easeInOutCubic(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function lerp(a: number, b: number, p: number) {
  return a + (b - a) * p
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
}

function getActiveChapterIndex(t: number, chapters: readonly Chapter[]) {
  for (let i = chapters.length - 1; i >= 0; i--) {
    if (t >= chapters[i].start) return i
  }
  return 0
}

// Smooth horizontal swipe envelope: enters from right (+960 -> 0), exits to left (0 -> -960)
function swipeState(t: number, start: number, end: number, isFirst = false, isLast = false) {
  const dur = 0.65
  if (t < start - dur * 0.2 || t > end + dur) {
    return { visible: false, opacity: 0, tx: 0, scale: 1 }
  }
  const pIn = isFirst ? 1 : easeOutExpo(progress(t, start, dur))
  const pOut = isLast ? 0 : easeInOutCubic(progress(t, end - dur * 0.15, dur))
  const tx = (1 - pIn) * 920 - pOut * 920
  const opacity = clamp01(pIn * 1.15) * clamp01(1 - pOut * 1.05)
  const scale = 1 - (1 - pIn) * 0.04 - pOut * 0.04
  return { visible: opacity > 0.005, opacity, tx, scale }
}

function SwipeScene({
  state,
  children,
}: {
  state: { visible: boolean; opacity: number; tx: number; scale: number }
  children: React.ReactNode
}) {
  if (!state.visible) return null
  return (
    <g
      opacity={state.opacity.toFixed(3)}
      transform={`translate(${state.tx.toFixed(1)} 0) translate(480 270) scale(${state.scale.toFixed(4)}) translate(-480 -270)`}
    >
      {children}
    </g>
  )
}

function KineticMathWorld({ t }: { t: number }) {
  const driftX = Math.sin(t * 0.55) * 4
  const driftY = Math.cos(t * 0.4) * 2.5

  // Swipe states for every scene (zero dead gaps, crisp horizontal swipe transitions)
  const sIntro = swipeState(t, 0, 8.0, true, false)
  const sReal = swipeState(t, 8.0, 36.0)
  const sComplex = swipeState(t, 36.0, 53.0)
  const sRatSplit = swipeState(t, 53.0, 61.0)
  const sRational = swipeState(t, 61.0, 104.0)
  const sIrrational = swipeState(t, 104.0, 130.0)
  const sIrrTest = swipeState(t, 130.0, 144.0)
  const sIntSplit = swipeState(t, 144.0, 159.5)
  const sInteger = swipeState(t, 159.5, 175.0)
  const sZero = swipeState(t, 175.0, 190.0)
  const sNaturalIntro = swipeState(t, 190.0, 199.5)
  const sNaturalTypes = swipeState(t, 199.5, 231.0)
  const sFracSplit = swipeState(t, 231.0, 241.0)
  const sFracCommon = swipeState(t, 241.0, 263.5)
  const sFracDec = swipeState(t, 263.5, 285.0)
  const sFinale = swipeState(t, 285.0, 320.0, false, true)

  return (
    <svg
      className="mgCanvasSvg"
      viewBox="0 0 960 540"
      role="img"
      aria-label="বাস্তব ও জটিল সংখ্যার শ্রেণিবিন্যাস মোশন গ্রাফিক্স"
    >
      <defs>
        <pattern id="paper-dots" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="1.15" fill="#18181b" fillOpacity="0.085" />
        </pattern>
        <radialGradient id="paper-glow-emerald" cx="22%" cy="22%" r="55%">
          <stop offset="0%" stopColor="#059669" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="paper-glow-violet" cx="80%" cy="78%" r="55%">
          <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#6d28d9" stopOpacity="0" />
        </radialGradient>
        <filter id="card-shadow" x="-12%" y="-12%" width="124%" height="132%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#18181b" floodOpacity="0.09" />
        </filter>
      </defs>

      {/* Warm Editorial Paper Ground + Parallax Dot Grid */}
      <rect width="960" height="540" fill="#FAF8F4" />
      <rect width="960" height="540" fill="url(#paper-glow-emerald)" />
      <rect width="960" height="540" fill="url(#paper-glow-violet)" />
      <g transform={`translate(${(-driftX * 0.9).toFixed(2)} ${(-driftY * 0.9).toFixed(2)})`}>
        <rect x="-40" y="-40" width="1040" height="620" fill="url(#paper-dots)" />
      </g>

      {/* SCENE 1 (0-8s): সংখ্যা -> বাস্তব ও জটিল সংখ্যা */}
      <SwipeScene state={sIntro}>
        {(() => {
          const pRoot = easeOutBack(progress(t, 0.2, 0.75))
          const pSub = easeOutExpo(progress(t, 1.8, 0.7))
          const pLineL = easeOutExpo(progress(t, 4.0, 1.1))
          const pLineR = easeOutExpo(progress(t, 4.3, 1.1))
          const pReal = easeOutBack(progress(t, 5.3, 0.7))
          const pComp = easeOutBack(progress(t, 6.3, 0.7))
          return (
            <>
              <text x="480" y="64" textAnchor="middle" fill="#52525b" fontSize="18" fontWeight="700" opacity={pSub}>
                গণিতের সকল সংখ্যার দুটি বড় ভাগ
              </text>
              <path
                d="M 480 184 C 480 250, 290 236, 290 310"
                fill="none" stroke="#059669" strokeWidth="3.2" strokeLinecap="round"
                strokeDasharray="280" strokeDashoffset={280 * (1 - pLineL)}
              />
              <path
                d="M 480 184 C 480 250, 670 236, 670 310"
                fill="none" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round"
                strokeDasharray="280" strokeDashoffset={280 * (1 - pLineR)}
              />
              <g transform={`translate(480 132) scale(${pRoot.toFixed(3)})`}>
                <rect x="-118" y="-42" width="236" height="84" rx="22" fill="#18181b" filter="url(#card-shadow)" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#FAF8F4" fontSize="34" fontWeight="800">সংখ্যা</text>
              </g>
              <g transform={`translate(285 362) scale(${pReal.toFixed(3)})`} opacity={progress(t, 5.2, 0.35)}>
                <rect x="-148" y="-52" width="296" height="104" rx="22" fill="#ffffff" stroke="#059669" strokeWidth="2.5" filter="url(#card-shadow)" />
                <circle cx="-112" cy="0" r="9" fill="#059669" />
                <text x="10" y="-12" textAnchor="middle" dominantBaseline="central" fill="#065f46" fontSize="26" fontWeight="800">বাস্তব সংখ্যা</text>
                <text x="10" y="22" textAnchor="middle" dominantBaseline="central" fill="#52525b" fontSize="15" fontWeight="600">Real Numbers</text>
              </g>
              <g transform={`translate(675 362) scale(${pComp.toFixed(3)})`} opacity={progress(t, 6.2, 0.35)}>
                <rect x="-148" y="-52" width="296" height="104" rx="22" fill="#ffffff" stroke="#dc2626" strokeWidth="2.5" filter="url(#card-shadow)" />
                <circle cx="-112" cy="0" r="9" fill="#dc2626" />
                <text x="10" y="-12" textAnchor="middle" dominantBaseline="central" fill="#991b1b" fontSize="26" fontWeight="800">জটিল সংখ্যা</text>
                <text x="10" y="22" textAnchor="middle" dominantBaseline="central" fill="#52525b" fontSize="15" fontWeight="600">Complex Numbers</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 2 (8-36s): বাস্তব সংখ্যা ও জীবন্ত সংখ্যারেখা */}
      <SwipeScene state={sReal}>
        {(() => {
          const pAxis = easeOutExpo(progress(t, 8.6, 1.4))
          const pDef = easeOutExpo(progress(t, 12.0, 0.8))
          const pPos = easeOutExpo(progress(t, 17.5, 0.7))
          const pNeg = easeOutExpo(progress(t, 19.0, 0.7))
          const pZero = easeOutBack(progress(t, 20.5, 0.7))
          const pDaily = easeOutBack(progress(t, 22.0, 0.7))
          const mapX = (val: number) => 88 + ((val + 4.5) / 10) * 784
          const drops = [
            { label: '−৪', val: -4, at: 28.5, color: '#dc2626', yOff: -62, dx: 0 },
            { label: '০', val: 0, at: 27.7, color: '#d97706', yOff: -112, dx: -14 },
            { label: '০.৫', val: 0.5, at: 30.9, color: '#2563eb', yOff: -58, dx: -6 },
            { label: '১', val: 1, at: 26.1, color: '#059669', yOff: -112, dx: 6 },
            { label: '√২', val: 1.414, at: 32.1, color: '#6d28d9', yOff: -162, dx: 18 },
            { label: '৩/২', val: 1.5, at: 29.7, color: '#2563eb', yOff: -58, dx: 34 },
            { label: '৫', val: 5, at: 27.0, color: '#059669', yOff: -62, dx: 0 },
          ]
          return (
            <>
              <text x="480" y="54" textAnchor="middle" fill="#065f46" fontSize="29" fontWeight="800">বাস্তব সংখ্যা ও সংখ্যারেখা</text>
              <text x="480" y="84" textAnchor="middle" fill="#52525b" fontSize="16.5" fontWeight="600" opacity={pDef}>
                সংখ্যারেখার ওপর যেসব সংখ্যাকে বাস্তবে বসানো যায়
              </text>

              <rect x={mapX(-4.5)} y="294" width={mapX(0) - mapX(-4.5)} height="14" rx="7" fill="#dc2626" fillOpacity={0.15 * pNeg} />
              <rect x={mapX(0)} y="294" width={mapX(5.5) - mapX(0)} height="14" rx="7" fill="#059669" fillOpacity={0.15 * pPos} />

              <text x={mapX(-2.3)} y="388" textAnchor="middle" fill="#b91c1c" fontSize="17" fontWeight="700" opacity={pNeg}>ঋণাত্মক (−)</text>
              <text x={mapX(0)} y="388" textAnchor="middle" fill="#b45309" fontSize="17" fontWeight="800" opacity={pZero}>শূন্য (০)</text>
              <text x={mapX(2.7)} y="388" textAnchor="middle" fill="#047857" fontSize="17" fontWeight="700" opacity={pPos}>ধনাত্মক (+)</text>

              <line x1="76" y1="301" x2={76 + 808 * pAxis} y2="301" stroke="#18181b" strokeWidth="3.5" strokeLinecap="round" />
              {pAxis > 0.9 && (
                <>
                  <polyline points="86,293 74,301 86,309" fill="none" stroke="#18181b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points="874,293 886,301 874,309" fill="none" stroke="#18181b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </>
              )}

              {[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((n, idx) => {
                const x = mapX(n)
                const tickP = easeOutExpo(progress(t, 9.2 + idx * 0.08, 0.4))
                return (
                  <g key={n} opacity={tickP}>
                    <line x1={x} y1="290" x2={x} y2="312" stroke={n === 0 ? '#d97706' : '#18181b'} strokeWidth={n === 0 ? 3.5 : 2.2} />
                    <text x={x} y="342" textAnchor="middle" fill={n === 0 ? '#b45309' : '#3f3f46'} fontSize="17.5" fontWeight={n === 0 ? '800' : '700'}>
                      {n < 0 ? '−' + Math.abs(n).toLocaleString('bn-BD') : n.toLocaleString('bn-BD')}
                    </text>
                  </g>
                )
              })}

              {/* Daily life pill at 22s */}
              <g transform={`translate(480 456) scale(${pDaily.toFixed(3)})`} opacity={progress(t, 21.8, 0.35)}>
                <rect x="-270" y="-24" width="540" height="48" rx="24" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#065f46" fontSize="17.5" fontWeight="700">
                  দৈনন্দিন হিসাব-নিকাশের প্রায় সব সংখ্যাই বাস্তব সংখ্যা
                </text>
              </g>

              {drops.map(d => {
                const p = easeOutBack(progress(t, d.at, 0.55))
                const alpha = progress(t, d.at, 0.25)
                const cx = mapX(d.val)
                const bx = cx + d.dx
                const ty = 301 + d.yOff
                return alpha > 0 ? (
                  <g key={d.label} opacity={alpha}>
                    <line x1={cx} y1="301" x2={lerp(cx, bx, p)} y2={lerp(301, ty + 18, p)} stroke={d.color} strokeWidth="2" strokeDasharray="4 4" />
                    <circle cx={cx} cy="301" r={5.5 * p} fill={d.color} />
                    <g transform={`translate(${bx.toFixed(1)} ${lerp(ty - 16, ty, p).toFixed(1)}) scale(${p.toFixed(3)})`}>
                      <rect x="-28" y="-17" width="56" height="34" rx="11" fill={d.color} filter="url(#card-shadow)" />
                      <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="17" fontWeight="800">{d.label}</text>
                    </g>
                  </g>
                ) : null
              })}
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 3 (36-53s): জটিল সংখ্যা ও কাল্পনিক অক্ষ */}
      <SwipeScene state={sComplex}>
        {(() => {
          const pAxes = easeOutExpo(progress(t, 36.4, 1.0))
          const pWarn = easeOutBack(progress(t, 38.6, 0.7))
          const pRoot = easeOutBack(progress(t, 41.0, 0.7))
          const pMorph = easeOutBack(progress(t, 44.6, 0.7))
          const pImagTag = easeOutBack(progress(t, 47.4, 0.6))
          const pPt1 = easeOutBack(progress(t, 49.5, 0.65))
          const pPt2 = easeOutBack(progress(t, 51.0, 0.65))
          return (
            <>
              <text x="480" y="66" textAnchor="middle" fill="#991b1b" fontSize="30" fontWeight="800">জটিল সংখ্যা ও কাল্পনিক অক্ষ</text>
              <text x="480" y="98" textAnchor="middle" fill="#52525b" fontSize="17" fontWeight="600" opacity={pWarn}>
                ঋণাত্মক সংখ্যার বর্গমূল বাস্তবে নির্ণয় করা যায় না
              </text>

              <g opacity={pAxes}>
                <line x1="100" y1="368" x2="470" y2="368" stroke="#71717a" strokeWidth="2.5" strokeLinecap="round" />
                <text x="468" y="394" textAnchor="end" fill="#52525b" fontSize="15.5" fontWeight="700">বাস্তব অক্ষ</text>
                <line x1="290" y1="428" x2="290" y2={lerp(368, 152, pAxes)} stroke="#dc2626" strokeWidth="3" strokeDasharray="6 5" />
                <text x="290" y="136" textAnchor="middle" fill="#dc2626" fontSize="16" fontWeight="800">কাল্পনিক অক্ষ (i)</text>
              </g>

              <g transform={`translate(715 232) scale(${pRoot.toFixed(3)})`} opacity={progress(t, 40.8, 0.3)}>
                <rect x="-155" y="-56" width="310" height="112" rx="22" fill="#ffffff" stroke="#dc2626" strokeWidth="2.5" filter="url(#card-shadow)" />
                <text x={pMorph > 0.05 ? -52 : 0} y="0" textAnchor="middle" dominantBaseline="central" fill="#991b1b" fontSize="42" fontWeight="800">√−1</text>
                {pMorph > 0.05 && (
                  <g opacity={pMorph}>
                    <text x="26" y="0" textAnchor="middle" dominantBaseline="central" fill="#71717a" fontSize="34" fontWeight="700">=</text>
                    <text x="86" y="0" textAnchor="middle" dominantBaseline="central" fill="#6d28d9" fontSize="46" fontWeight="800" fontStyle="italic">i</text>
                  </g>
                )}
              </g>

              <g transform={`translate(715 342) scale(${pImagTag.toFixed(3)})`} opacity={progress(t, 47.2, 0.3)}>
                <rect x="-155" y="-23" width="310" height="46" rx="23" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.8" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#991b1b" fontSize="17" fontWeight="700">কাল্পনিক অংশযুক্ত সংখ্যা</text>
              </g>

              {pPt1 > 0.02 && (
                <g opacity={progress(t, 49.4, 0.3)}>
                  <line x1="382" y1="368" x2="382" y2="210" stroke="#6d28d9" strokeWidth="1.8" strokeDasharray="4 4" />
                  <line x1="290" y1="210" x2="382" y2="210" stroke="#6d28d9" strokeWidth="1.8" strokeDasharray="4 4" />
                  <circle cx="382" cy="210" r={7 * pPt1} fill="#6d28d9" />
                  <g transform={`translate(382 174) scale(${pPt1.toFixed(3)})`}>
                    <rect x="-48" y="-17" width="96" height="34" rx="11" fill="#6d28d9" />
                    <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="17.5" fontWeight="800">5i + 2</text>
                  </g>
                </g>
              )}
              {pPt2 > 0.02 && (
                <g opacity={progress(t, 50.9, 0.3)}>
                  <circle cx="290" cy="266" r={7 * pPt2} fill="#dc2626" />
                  <g transform={`translate(216 266) scale(${pPt2.toFixed(3)})`}>
                    <rect x="-36" y="-17" width="72" height="34" rx="11" fill="#dc2626" />
                    <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="17.5" fontWeight="800">3i</text>
                  </g>
                </g>
              )}
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 4A (53-61s): বাস্তব সংখ্যা -> মূলদ ও অমূলদ */}
      <SwipeScene state={sRatSplit}>
        {(() => {
          const pRoot = easeOutBack(progress(t, 53.3, 0.65))
          const pL = easeOutExpo(progress(t, 56.0, 0.9))
          const pR = easeOutExpo(progress(t, 57.0, 0.9))
          const pM = easeOutBack(progress(t, 57.3, 0.65))
          const pO = easeOutBack(progress(t, 58.6, 0.65))
          return (
            <>
              <path d="M 480 184 C 480 250, 290 236, 290 310" fill="none" stroke="#059669" strokeWidth="3.2" strokeDasharray="280" strokeDashoffset={280 * (1 - pL)} />
              <path d="M 480 184 C 480 250, 670 236, 670 310" fill="none" stroke="#d97706" strokeWidth="3.2" strokeDasharray="280" strokeDashoffset={280 * (1 - pR)} />
              <g transform={`translate(480 132) scale(${pRoot.toFixed(3)})`}>
                <rect x="-132" y="-42" width="264" height="84" rx="22" fill="#059669" filter="url(#card-shadow)" />
                <text x="0" y="10" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="800">বাস্তব সংখ্যা</text>
              </g>
              <g transform={`translate(290 362) scale(${pM.toFixed(3)})`} opacity={progress(t, 57.2, 0.3)}>
                <rect x="-136" y="-50" width="272" height="100" rx="20" fill="#ffffff" stroke="#059669" strokeWidth="2.5" filter="url(#card-shadow)" />
                <text x="0" y="-2" textAnchor="middle" fill="#065f46" fontSize="27" fontWeight="800">মূলদ সংখ্যা</text>
                <text x="0" y="26" textAnchor="middle" fill="#52525b" fontSize="16" fontWeight="700">Rational (p / q)</text>
              </g>
              <g transform={`translate(670 362) scale(${pO.toFixed(3)})`} opacity={progress(t, 58.5, 0.3)}>
                <rect x="-136" y="-50" width="272" height="100" rx="20" fill="#ffffff" stroke="#d97706" strokeWidth="2.5" filter="url(#card-shadow)" />
                <text x="0" y="-2" textAnchor="middle" fill="#92400e" fontSize="27" fontWeight="800">অমূলদ সংখ্যা</text>
                <text x="0" y="26" textAnchor="middle" fill="#52525b" fontSize="16" fontWeight="700">Irrational</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 4B (61-104s): মূলদ সংখ্যা (p/q মেশিন + ৪টি প্রমাণ) */}
      <SwipeScene state={sRational}>
        {(() => {
          const pForm = easeOutBack(progress(t, 61.5, 0.75))
          const pLabels = easeOutExpo(progress(t, 64.8, 0.6))
          const pCond = easeOutBack(progress(t, 69.8, 0.6))
          const pEx1 = easeOutBack(progress(t, 74.3, 0.6))
          const pEx2 = easeOutBack(progress(t, 79.3, 0.6))
          const pEx3 = easeOutBack(progress(t, 87.8, 0.6))
          const pEx4 = easeOutBack(progress(t, 95.0, 0.6))
          return (
            <>
              <text x="480" y="66" textAnchor="middle" fill="#065f46" fontSize="30" fontWeight="800">মূলদ সংখ্যা (Rational Number)</text>

              <g transform={`translate(210 245) scale(${pForm.toFixed(3)})`}>
                <rect x="-105" y="-96" width="210" height="192" rx="24" fill="#ffffff" stroke="#059669" strokeWidth="2.5" filter="url(#card-shadow)" />
                <text x="0" y="-22" textAnchor="middle" fill="#18181b" fontSize="52" fontWeight="800" fontStyle="italic">p</text>
                <line x1="-54" y1="0" x2="54" y2="0" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
                <text x="0" y="54" textAnchor="middle" fill="#18181b" fontSize="52" fontWeight="800" fontStyle="italic">q</text>
                <text x="0" y="-68" textAnchor="middle" fill="#52525b" fontSize="14" fontWeight="700" opacity={pLabels}>পূর্ণসংখ্যা (লব)</text>
                <text x="0" y="82" textAnchor="middle" fill="#52525b" fontSize="14" fontWeight="700" opacity={pLabels}>পূর্ণসংখ্যা (হর)</text>
              </g>

              <g transform={`translate(210 385) scale(${pCond.toFixed(3)})`} opacity={progress(t, 69.6, 0.3)}>
                <rect x="-86" y="-23" width="172" height="46" rx="23" fill="#dc2626" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="19.5" fontWeight="800">হর q ≠ ০</text>
              </g>

              <g transform={`translate(625 148) scale(${pEx1.toFixed(3)})`} opacity={progress(t, 74.1, 0.3)}>
                <rect x="-250" y="-32" width="500" height="64" rx="16" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1.8" filter="url(#card-shadow)" />
                <text x="-218" y="0" dominantBaseline="central" fill="#52525b" fontSize="18" fontWeight="700">ভগ্নাংশ</text>
                <text x="218" y="0" textAnchor="end" dominantBaseline="central" fill="#065f46" fontSize="25" fontWeight="800">১/২  ,  −৩/৪</text>
              </g>

              <g transform={`translate(625 232) scale(${pEx2.toFixed(3)})`} opacity={progress(t, 79.1, 0.3)}>
                <rect x="-250" y="-32" width="500" height="64" rx="16" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1.8" filter="url(#card-shadow)" />
                <text x="-218" y="0" dominantBaseline="central" fill="#52525b" fontSize="18" fontWeight="700">পূর্ণসংখ্যা</text>
                <text x="218" y="0" textAnchor="end" dominantBaseline="central" fill="#2563eb" fontSize="25" fontWeight="800">৭  =  ৭ / ১</text>
              </g>

              <g transform={`translate(625 316) scale(${pEx3.toFixed(3)})`} opacity={progress(t, 87.6, 0.3)}>
                <rect x="-250" y="-32" width="500" height="64" rx="16" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1.8" filter="url(#card-shadow)" />
                <text x="-218" y="0" dominantBaseline="central" fill="#52525b" fontSize="18" fontWeight="700">সসীম দশমিক</text>
                <text x="218" y="0" textAnchor="end" dominantBaseline="central" fill="#059669" fontSize="25" fontWeight="800">০.২৫  =  ১ / ৪</text>
              </g>

              <g transform={`translate(625 400) scale(${pEx4.toFixed(3)})`} opacity={progress(t, 94.8, 0.3)}>
                <rect x="-250" y="-32" width="500" height="64" rx="16" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" filter="url(#card-shadow)" />
                <text x="-218" y="0" dominantBaseline="central" fill="#065f46" fontSize="18" fontWeight="700">অসীম আবৃত</text>
                <text x="218" y="0" textAnchor="end" dominantBaseline="central" fill="#065f46" fontSize="24" fontWeight="800">০.৩৩৩...  =  ১ / ৩</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 5A (104-130s): অমূলদ সংখ্যা (p/q ক্রস + শর্ত + চলমান অনন্ত দশমিক) */}
      <SwipeScene state={sIrrational}>
        {(() => {
          const pNotFrac = easeOutBack(progress(t, 104.6, 0.7))
          const pSlash = easeOutExpo(progress(t, 108.0, 0.6))
          const pCond1 = easeOutBack(progress(t, 112.2, 0.65))
          const pCond2 = easeOutBack(progress(t, 115.2, 0.65))
          const pTape = easeOutExpo(progress(t, 119.0, 0.8))
          const scrollOffset = ((t - 119) * 38) % 180
          return (
            <>
              <text x="480" y="64" textAnchor="middle" fill="#92400e" fontSize="30" fontWeight="800">অমূলদ সংখ্যা (Irrational Number)</text>

              {/* Top row: p/q crossed out + 2 key rules (fills 104s-119s cleanly!) */}
              <g transform={`translate(185 170) scale(${pNotFrac.toFixed(3)})`}>
                <rect x="-82" y="-50" width="164" height="100" rx="18" fill="#ffffff" stroke="#d97706" strokeWidth="2.2" filter="url(#card-shadow)" />
                <text x="0" y="10" textAnchor="middle" fill="#52525b" fontSize="34" fontWeight="800">p / q</text>
                <line
                  x1="-52" y1="30" x2={lerp(-52, 52, pSlash)} y2={lerp(30, -30, pSlash)}
                  stroke="#dc2626" strokeWidth="5" strokeLinecap="round"
                />
              </g>

              <g transform={`translate(595 144) scale(${pCond1.toFixed(3)})`} opacity={progress(t, 112.0, 0.3)}>
                <rect x="-270" y="-24" width="540" height="48" rx="14" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#92400e" fontSize="17" fontWeight="700">১. দশমিক রূপ কখনো শেষ হয় না (অসীম)</text>
              </g>

              <g transform={`translate(595 204) scale(${pCond2.toFixed(3)})`} opacity={progress(t, 115.0, 0.3)}>
                <rect x="-270" y="-24" width="540" height="48" rx="14" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#92400e" fontSize="17" fontWeight="700">২. কোনো নির্দিষ্ট অঙ্কগুচ্ছ বারবার ফিরে আসে না</text>
              </g>

              {/* Endless scrolling decimal tape */}
              <g opacity={pTape}>
                <rect x="96" y="256" width="768" height="82" rx="18" fill="#18181b" filter="url(#card-shadow)" />
                <clipPath id="ribbon-clip">
                  <rect x="116" y="262" width="728" height="70" rx="12" />
                </clipPath>
                <g clipPath="url(#ribbon-clip)">
                  <text x={132 - Math.max(0, scrollOffset) * 0.65} y="309" fill="#fbbf24" fontSize="32" fontWeight="800">
                    √২ = ১.৪১৪২১৩৫৬২৩৭৩০৯৫০৪৮৮০১৬৮৮৭২৪...
                  </text>
                </g>
              </g>

              {[
                { label: '√২', x: 240, at: 119.5 },
                { label: '√৩', x: 400, at: 125.6 },
                { label: '√৭', x: 560, at: 126.8 },
                { label: 'π', x: 720, at: 128.0 },
              ].map(item => {
                const p = easeOutBack(progress(t, item.at, 0.55))
                return (
                  <g key={item.label} transform={`translate(${item.x} 418) scale(${p.toFixed(3)})`} opacity={progress(t, item.at, 0.25)}>
                    <rect x="-56" y="-36" width="112" height="72" rx="16" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" filter="url(#card-shadow)" />
                    <text x="0" y="12" textAnchor="middle" fill="#92400e" fontSize="32" fontWeight="800">{item.label}</text>
                  </g>
                )
              })}
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 5B (130-144s): পূর্ণবর্গ পরীক্ষা (৫×৫ বনাম ৭ ডট গ্রিড) */}
      <SwipeScene state={sIrrTest}>
        {(() => {
          const pRule = easeOutExpo(progress(t, 130.5, 0.7))
          const p25 = easeOutBack(progress(t, 136.0, 0.7))
          const p7 = easeOutBack(progress(t, 140.0, 0.7))
          return (
            <>
              <text x="480" y="64" textAnchor="middle" fill="#92400e" fontSize="28" fontWeight="800">বর্গমূল চেনার সহজ পরীক্ষা</text>
              <text x="480" y="96" textAnchor="middle" fill="#52525b" fontSize="17" fontWeight="600" opacity={pRule}>
                পূর্ণবর্গ নয় এমন যেকোনো সংখ্যার বর্গমূলই অমূলদ
              </text>

              <g transform={`translate(285 300) scale(${p25.toFixed(3)})`} opacity={progress(t, 135.6, 0.3)}>
                <rect x="-175" y="-145" width="350" height="290" rx="24" fill="#ffffff" stroke="#059669" strokeWidth="2.8" filter="url(#card-shadow)" />
                {Array.from({ length: 25 }, (_, i) => (
                  <circle key={i} cx={-56 + (i % 5) * 28} cy={-100 + Math.floor(i / 5) * 24} r="6.5" fill="#059669" />
                ))}
                <text x="0" y="48" textAnchor="middle" fill="#065f46" fontSize="34" fontWeight="800">√২৫ = ৫</text>
                <rect x="-98" y="74" width="196" height="40" rx="20" fill="#059669" />
                <text x="0" y="94" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="16.5" fontWeight="800">পূর্ণবর্গ · মূলদ</text>
              </g>

              <g transform={`translate(675 300) scale(${p7.toFixed(3)})`} opacity={progress(t, 139.6, 0.3)}>
                <rect x="-175" y="-145" width="350" height="290" rx="24" fill="#fffbeb" stroke="#d97706" strokeWidth="2.8" filter="url(#card-shadow)" />
                {[
                  [-42, -88], [-14, -88], [14, -88],
                  [-42, -60], [-14, -60], [14, -60],
                  [-42, -32],
                ].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="7.5" fill="#d97706" />
                ))}
                <text x="0" y="48" textAnchor="middle" fill="#92400e" fontSize="34" fontWeight="800">√৭</text>
                <rect x="-118" y="74" width="236" height="40" rx="20" fill="#d97706" />
                <text x="0" y="94" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="16.5" fontWeight="800">পূর্ণবর্গ নয় · অমূলদ</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 6A (144-159.5s): মূলদ সংখ্যার দুটি শাখা -> পূর্ণসংখ্যা কী? (fills 144s-160s!) */}
      <SwipeScene state={sIntSplit}>
        {(() => {
          const pRoot = easeOutBack(progress(t, 144.4, 0.65))
          const pL = easeOutExpo(progress(t, 146.8, 0.8))
          const pR = easeOutExpo(progress(t, 147.8, 0.8))
          const pInt = easeOutBack(progress(t, 148.0, 0.65))
          const pFrac = easeOutBack(progress(t, 149.4, 0.65))
          const pDef = easeOutBack(progress(t, 152.5, 0.7))
          return (
            <>
              <path d="M 480 156 C 480 212, 290 202, 290 258" fill="none" stroke="#6d28d9" strokeWidth="3.2" strokeDasharray="260" strokeDashoffset={260 * (1 - pL)} />
              <path d="M 480 156 C 480 212, 670 202, 670 258" fill="none" stroke="#2563eb" strokeWidth="3.2" strokeDasharray="260" strokeDashoffset={260 * (1 - pR)} />
              <g transform={`translate(480 108) scale(${pRoot.toFixed(3)})`}>
                <rect x="-126" y="-38" width="252" height="76" rx="20" fill="#059669" filter="url(#card-shadow)" />
                <text x="0" y="10" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="800">মূলদ সংখ্যা</text>
              </g>
              <g transform={`translate(290 306) scale(${pInt.toFixed(3)})`} opacity={progress(t, 147.8, 0.3)}>
                <rect x="-134" y="-44" width="268" height="88" rx="18" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2.8" filter="url(#card-shadow)" />
                <text x="0" y="9" textAnchor="middle" fill="#4c1d95" fontSize="27" fontWeight="800">পূর্ণসংখ্যা</text>
              </g>
              <g transform={`translate(670 306) scale(${pFrac.toFixed(3)})`} opacity={progress(t, 149.2, 0.3)}>
                <rect x="-134" y="-44" width="268" height="88" rx="18" fill="#ffffff" stroke="#2563eb" strokeWidth="2.2" filter="url(#card-shadow)" />
                <text x="0" y="9" textAnchor="middle" fill="#1d4ed8" fontSize="27" fontWeight="800">ভগ্নাংশ</text>
              </g>
              <g transform={`translate(480 426) scale(${pDef.toFixed(3)})`} opacity={progress(t, 152.2, 0.35)}>
                <rect x="-310" y="-32" width="620" height="64" rx="18" fill="#ffffff" stroke="#6d28d9" strokeWidth="2" filter="url(#card-shadow)" />
                <text x="0" y="8" textAnchor="middle" fill="#4c1d95" fontSize="20" fontWeight="700">
                  পূর্ণসংখ্যা: যেসব সংখ্যার কোনো ভগ্নাংশ বা দশমিক অংশ নেই
                </text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 6B (159.5-175s): পূর্ণসংখ্যার ৩ ধরন */}
      <SwipeScene state={sInteger}>
        {(() => {
          const pPos = easeOutBack(progress(t, 160.6, 0.65))
          const pZer = easeOutBack(progress(t, 163.6, 0.65))
          const pNeg = easeOutBack(progress(t, 165.2, 0.65))
          const pNot = easeOutBack(progress(t, 169.6, 0.65))
          return (
            <>
              <text x="480" y="72" textAnchor="middle" fill="#4c1d95" fontSize="30" fontWeight="800">পূর্ণসংখ্যার তিন ধরন</text>

              <g transform={`translate(215 228) scale(${pPos.toFixed(3)})`} opacity={progress(t, 160.4, 0.3)}>
                <rect x="-126" y="-64" width="252" height="128" rx="22" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" filter="url(#card-shadow)" />
                <text x="0" y="-18" textAnchor="middle" fill="#065f46" fontSize="19" fontWeight="700">ধনাত্মক পূর্ণসংখ্যা</text>
                <text x="0" y="28" textAnchor="middle" fill="#047857" fontSize="30" fontWeight="800">১, ২, ৩, ৪</text>
              </g>

              <g transform={`translate(480 228) scale(${pZer.toFixed(3)})`} opacity={progress(t, 163.4, 0.3)}>
                <rect x="-92" y="-64" width="184" height="128" rx="22" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" filter="url(#card-shadow)" />
                <text x="0" y="-18" textAnchor="middle" fill="#92400e" fontSize="19" fontWeight="700">শূন্য</text>
                <text x="0" y="32" textAnchor="middle" fill="#b45309" fontSize="42" fontWeight="800">০</text>
              </g>

              <g transform={`translate(745 228) scale(${pNeg.toFixed(3)})`} opacity={progress(t, 165.0, 0.3)}>
                <rect x="-126" y="-64" width="252" height="128" rx="22" fill="#fef2f2" stroke="#dc2626" strokeWidth="2.4" filter="url(#card-shadow)" />
                <text x="0" y="-18" textAnchor="middle" fill="#991b1b" fontSize="19" fontWeight="700">ঋণাত্মক পূর্ণসংখ্যা</text>
                <text x="0" y="28" textAnchor="middle" fill="#b91c1c" fontSize="30" fontWeight="800">−১, −২, −৩</text>
              </g>

              <g transform={`translate(480 390) scale(${pNot.toFixed(3)})`} opacity={progress(t, 169.4, 0.3)}>
                <rect x="-260" y="-36" width="520" height="72" rx="18" fill="#ffffff" stroke="#dc2626" strokeWidth="2" filter="url(#card-shadow)" />
                <text x="-95" y="0" textAnchor="middle" dominantBaseline="central" fill="#991b1b" fontSize="21" fontWeight="700">পূর্ণসংখ্যা নয়:</text>
                <text x="105" y="0" textAnchor="middle" dominantBaseline="central" fill="#dc2626" fontSize="27" fontWeight="800" textDecoration="line-through">৩/২  ,  ২.৫</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 6C (175-190s): শূন্যের (০) ৩টি ধর্ম */}
      <SwipeScene state={sZero}>
        {(() => {
          const pOrb = easeOutBack(progress(t, 175.4, 0.75))
          const pF1 = easeOutBack(progress(t, 179.3, 0.6))
          const pF2 = easeOutBack(progress(t, 181.3, 0.6))
          const pF3 = easeOutBack(progress(t, 183.6, 0.6))
          return (
            <>
              <g transform={`translate(220 270) scale(${pOrb.toFixed(3)})`}>
                <circle cx="0" cy="0" r="88" fill="#fffbeb" stroke="#d97706" strokeWidth="4" filter="url(#card-shadow)" />
                <circle cx="0" cy="0" r="70" fill="#d97706" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="72" fontWeight="800">০</text>
              </g>

              <g transform={`translate(615 162) scale(${pF1.toFixed(3)})`} opacity={progress(t, 179.1, 0.3)}>
                <rect x="-258" y="-32" width="516" height="64" rx="18" fill="#ffffff" stroke="#6d28d9" strokeWidth="2.2" filter="url(#card-shadow)" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#4c1d95" fontSize="20.5" fontWeight="800">১. শূন্য একটি পূর্ণসংখ্যা (Integer)</text>
              </g>

              <g transform={`translate(615 270) scale(${pF2.toFixed(3)})`} opacity={progress(t, 181.1, 0.3)}>
                <rect x="-258" y="-32" width="516" height="64" rx="18" fill="#ffffff" stroke="#2563eb" strokeWidth="2.2" filter="url(#card-shadow)" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#1d4ed8" fontSize="20.5" fontWeight="800">২. শূন্য একটি জোড় সংখ্যা (Even)</text>
              </g>

              <g transform={`translate(615 378) scale(${pF3.toFixed(3)})`} opacity={progress(t, 183.4, 0.3)}>
                <rect x="-258" y="-32" width="516" height="64" rx="18" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" filter="url(#card-shadow)" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#92400e" fontSize="19.5" fontWeight="800">৩. শূন্য নিরপেক্ষ (ধনাত্মক বা ঋণাত্মক নয়)</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 7A (190-199.5s): স্বাভাবিক সংখ্যা (গণনার সংখ্যা ১ থেকে শুরু) (fills 190s-200s!) */}
      <SwipeScene state={sNaturalIntro}>
        {(() => {
          const nums = [
            { label: '১', x: 220, at: 194.2, highlight: true },
            { label: '২', x: 350, at: 195.0, highlight: false },
            { label: '৩', x: 480, at: 195.7, highlight: false },
            { label: '৪', x: 610, at: 196.4, highlight: false },
            { label: '৫...', x: 740, at: 197.1, highlight: false },
          ]
          return (
            <>
              <text x="480" y="112" textAnchor="middle" fill="#065f46" fontSize="32" fontWeight="800">স্বাভাবিক সংখ্যা (গণনার সংখ্যা)</text>
              <text x="480" y="152" textAnchor="middle" fill="#52525b" fontSize="19" fontWeight="600">
                ধনাত্মক পূর্ণসংখ্যাগুলোই স্বাভাবিক সংখ্যা, যা ১ থেকে শুরু হয়
              </text>
              {nums.map(n => {
                const p = easeOutBack(progress(t, n.at, 0.55))
                return (
                  <g key={n.label} transform={`translate(${n.x} 285) scale(${p.toFixed(3)})`} opacity={progress(t, n.at, 0.25)}>
                    <rect
                      x="-48" y="-48" width="96" height="96" rx="22"
                      fill={n.highlight ? '#059669' : '#ffffff'}
                      stroke="#059669" strokeWidth="2.5" filter="url(#card-shadow)"
                    />
                    <text x="0" y="14" textAnchor="middle" fill={n.highlight ? '#fff' : '#065f46'} fontSize="38" fontWeight="800">{n.label}</text>
                  </g>
                )
              })}
              <text x="220" y="370" textAnchor="middle" fill="#059669" fontSize="16" fontWeight="800" opacity={progress(t, 195.2, 0.4)}>
                শুরু হয় ১ থেকে
              </text>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 7B (199.5-231s): মৌলিক, এক (১) এবং যৌগিক সংখ্যা */}
      <SwipeScene state={sNaturalTypes}>
        {(() => {
          const pPrime = easeOutBack(progress(t, 200.5, 0.65))
          const pOne = easeOutBack(progress(t, 202.2, 0.65))
          const pComp = easeOutBack(progress(t, 203.8, 0.65))
          const focusPrime = t >= 205.5 && t < 216
          const focusComp = t >= 216 && t < 224.2
          const focusOne = t >= 224.2
          return (
            <>
              <text x="480" y="68" textAnchor="middle" fill="#18181b" fontSize="28" fontWeight="800">ধনাত্মক পূর্ণসংখ্যার তিনটি ভাগ</text>

              <g transform={`translate(190 292) scale(${(pPrime * (focusPrime ? 1.04 : 1)).toFixed(3)})`} opacity={progress(t, 200.3, 0.3)}>
                <rect x="-132" y="-132" width="264" height="264" rx="24" fill={focusPrime ? '#ecfdf5' : '#ffffff'} stroke="#059669" strokeWidth={focusPrime ? 3.5 : 2.2} filter="url(#card-shadow)" />
                <text x="0" y="-82" textAnchor="middle" fill="#065f46" fontSize="23" fontWeight="800">মৌলিক সংখ্যা</text>
                <text x="0" y="-22" textAnchor="middle" fill="#047857" fontSize="32" fontWeight="800">২, ৩, ৫, ৭</text>
                <circle cx="-24" cy="34" r="9" fill="#059669" />
                <circle cx="24" cy="34" r="9" fill="#059669" />
                <text x="0" y="92" textAnchor="middle" fill="#3f3f46" fontSize="16.5" fontWeight="700">গুণনীয়ক ঠিক ২টি</text>
              </g>

              <g transform={`translate(480 292) scale(${(pOne * (focusOne ? 1.04 : 1)).toFixed(3)})`} opacity={progress(t, 202.0, 0.3)}>
                <rect x="-124" y="-132" width="248" height="264" rx="24" fill={focusOne ? '#fffbeb' : '#ffffff'} stroke="#d97706" strokeWidth={focusOne ? 3.5 : 2.2} filter="url(#card-shadow)" />
                <text x="0" y="-82" textAnchor="middle" fill="#92400e" fontSize="23" fontWeight="800">এক</text>
                <text x="0" y="-16" textAnchor="middle" fill="#b45309" fontSize="54" fontWeight="800">১</text>
                <circle cx="0" cy="34" r="9" fill="#d97706" />
                <text x="0" y="82" textAnchor="middle" fill="#92400e" fontSize="16" fontWeight="800">মৌলিকও নয়</text>
                <text x="0" y="106" textAnchor="middle" fill="#92400e" fontSize="16" fontWeight="800">যৌগিকও নয়</text>
              </g>

              <g transform={`translate(770 292) scale(${(pComp * (focusComp ? 1.04 : 1)).toFixed(3)})`} opacity={progress(t, 203.6, 0.3)}>
                <rect x="-132" y="-132" width="264" height="264" rx="24" fill={focusComp ? '#f5f3ff' : '#ffffff'} stroke="#6d28d9" strokeWidth={focusComp ? 3.5 : 2.2} filter="url(#card-shadow)" />
                <text x="0" y="-82" textAnchor="middle" fill="#4c1d95" fontSize="23" fontWeight="800">যৌগিক সংখ্যা</text>
                <text x="0" y="-22" textAnchor="middle" fill="#6d28d9" fontSize="32" fontWeight="800">৪, ৬, ৮, ৯</text>
                {[-30, 0, 30].map(x => [-12, 12].map(y => (
                  <circle key={`${x}-${y}`} cx={x} cy={34 + y} r="6.5" fill="#6d28d9" />
                )))}
                <text x="0" y="92" textAnchor="middle" fill="#3f3f46" fontSize="16.5" fontWeight="700">২টির বেশি গুণনীয়ক</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 8A (231-241s): ভগ্নাংশ দুই প্রকার: সাধারণ ও দশমিক (fills 231s-241s!) */}
      <SwipeScene state={sFracSplit}>
        {(() => {
          const pRoot = easeOutBack(progress(t, 231.5, 0.65))
          const pL = easeOutExpo(progress(t, 235.5, 0.85))
          const pR = easeOutExpo(progress(t, 237.0, 0.85))
          const pCom = easeOutBack(progress(t, 236.2, 0.65))
          const pDec = easeOutBack(progress(t, 237.8, 0.65))
          return (
            <>
              <path d="M 480 184 C 480 250, 290 236, 290 310" fill="none" stroke="#2563eb" strokeWidth="3.2" strokeDasharray="280" strokeDashoffset={280 * (1 - pL)} />
              <path d="M 480 184 C 480 250, 670 236, 670 310" fill="none" stroke="#6d28d9" strokeWidth="3.2" strokeDasharray="280" strokeDashoffset={280 * (1 - pR)} />
              <g transform={`translate(480 132) scale(${pRoot.toFixed(3)})`}>
                <rect x="-126" y="-42" width="252" height="84" rx="22" fill="#2563eb" filter="url(#card-shadow)" />
                <text x="0" y="10" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="800">ভগ্নাংশ</text>
              </g>
              <g transform={`translate(290 362) scale(${pCom.toFixed(3)})`} opacity={progress(t, 236.0, 0.3)}>
                <rect x="-142" y="-50" width="284" height="100" rx="20" fill="#ffffff" stroke="#2563eb" strokeWidth="2.5" filter="url(#card-shadow)" />
                <text x="0" y="-2" textAnchor="middle" fill="#1d4ed8" fontSize="25" fontWeight="800">সাধারণ ভগ্নাংশ</text>
                <text x="0" y="26" textAnchor="middle" fill="#52525b" fontSize="16" fontWeight="700">২/৩ , ৫/৩ , ১ ২/৩</text>
              </g>
              <g transform={`translate(670 362) scale(${pDec.toFixed(3)})`} opacity={progress(t, 237.6, 0.3)}>
                <rect x="-142" y="-50" width="284" height="100" rx="20" fill="#ffffff" stroke="#6d28d9" strokeWidth="2.5" filter="url(#card-shadow)" />
                <text x="0" y="-2" textAnchor="middle" fill="#5b21b6" fontSize="25" fontWeight="800">দশমিক ভগ্নাংশ</text>
                <text x="0" y="26" textAnchor="middle" fill="#52525b" fontSize="16" fontWeight="700">২.৫ , ০.৬৬৬...</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 8B (241-263.5s): সাধারণ ভগ্নাংশ */}
      <SwipeScene state={sFracCommon}>
        {(() => {
          const p1 = easeOutBack(progress(t, 241.6, 0.7))
          const p2 = easeOutBack(progress(t, 248.5, 0.7))
          const p3 = easeOutBack(progress(t, 255.8, 0.7))
          return (
            <>
              <text x="480" y="68" textAnchor="middle" fill="#1e3a8a" fontSize="30" fontWeight="800">সাধারণ ভগ্নাংশ</text>

              <g transform={`translate(195 288) scale(${p1.toFixed(3)})`} opacity={progress(t, 241.4, 0.3)}>
                <rect x="-132" y="-128" width="264" height="256" rx="22" fill="#ffffff" stroke="#2563eb" strokeWidth="2.4" filter="url(#card-shadow)" />
                <text x="0" y="-82" textAnchor="middle" fill="#1d4ed8" fontSize="22" fontWeight="800">প্রকৃত ভগ্নাংশ</text>
                <text x="0" y="-52" textAnchor="middle" fill="#52525b" fontSize="15" fontWeight="700">লব &lt; হর</text>
                <rect x="-90" y="-22" width="56" height="36" rx="7" fill="#2563eb" />
                <rect x="-28" y="-22" width="56" height="36" rx="7" fill="#2563eb" />
                <rect x="34" y="-22" width="56" height="36" rx="7" fill="#eff6ff" stroke="#93c5fd" strokeWidth="2" />
                <text x="0" y="76" textAnchor="middle" fill="#18181b" fontSize="38" fontWeight="800">২ / ৩</text>
              </g>

              <g transform={`translate(480 288) scale(${p2.toFixed(3)})`} opacity={progress(t, 248.3, 0.3)}>
                <rect x="-132" y="-128" width="264" height="256" rx="22" fill="#ffffff" stroke="#6d28d9" strokeWidth="2.4" filter="url(#card-shadow)" />
                <text x="0" y="-82" textAnchor="middle" fill="#5b21b6" fontSize="22" fontWeight="800">অপ্রকৃত ভগ্নাংশ</text>
                <text x="0" y="-52" textAnchor="middle" fill="#52525b" fontSize="15" fontWeight="700">লব ≥ হর</text>
                {[-92, -54, -16, 22, 60].map((x, i) => (
                  <rect key={i} x={x} y="-22" width="32" height="36" rx="6" fill="#6d28d9" />
                ))}
                <text x="0" y="76" textAnchor="middle" fill="#18181b" fontSize="38" fontWeight="800">৫ / ৩</text>
              </g>

              <g transform={`translate(765 288) scale(${p3.toFixed(3)})`} opacity={progress(t, 255.6, 0.3)}>
                <rect x="-132" y="-128" width="264" height="256" rx="22" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" filter="url(#card-shadow)" />
                <text x="0" y="-82" textAnchor="middle" fill="#065f46" fontSize="22" fontWeight="800">মিশ্র ভগ্নাংশ</text>
                <text x="0" y="-52" textAnchor="middle" fill="#047857" fontSize="15" fontWeight="700">পূর্ণ অংশ + প্রকৃত</text>
                <rect x="-92" y="-22" width="76" height="36" rx="7" fill="#059669" />
                <text x="-54" y="2" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="800">১</text>
                <rect x="-2" y="-22" width="28" height="36" rx="6" fill="#10b981" />
                <rect x="30" y="-22" width="28" height="36" rx="6" fill="#10b981" />
                <rect x="62" y="-22" width="28" height="36" rx="6" fill="#d1fae5" stroke="#6ee7b7" strokeWidth="1.8" />
                <text x="0" y="76" textAnchor="middle" fill="#065f46" fontSize="38" fontWeight="800">১ ২/৩</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 8C (263.5-285s): দশমিক ভগ্নাংশ */}
      <SwipeScene state={sFracDec}>
        {(() => {
          const pFin = easeOutBack(progress(t, 265.2, 0.7))
          const pRec = easeOutBack(progress(t, 274.6, 0.7))
          const pulse = 1 + Math.sin(t * 5) * 0.14
          return (
            <>
              <text x="480" y="72" textAnchor="middle" fill="#1e3a8a" fontSize="30" fontWeight="800">দশমিক ভগ্নাংশ</text>

              <g transform={`translate(280 282) scale(${pFin.toFixed(3)})`} opacity={progress(t, 265.0, 0.3)}>
                <rect x="-178" y="-128" width="356" height="256" rx="24" fill="#ffffff" stroke="#2563eb" strokeWidth="2.6" filter="url(#card-shadow)" />
                <text x="0" y="-76" textAnchor="middle" fill="#1d4ed8" fontSize="24" fontWeight="800">সসীম দশমিক</text>
                <text x="0" y="-44" textAnchor="middle" fill="#52525b" fontSize="16" fontWeight="600">দশমিকের পর নির্দিষ্ট স্থানে থেমে যায়</text>
                <text x="0" y="24" textAnchor="middle" fill="#18181b" fontSize="38" fontWeight="800">২.৫  ,  ০.১২৫</text>
                <line x1="-110" y1="68" x2="110" y2="68" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="110" cy="68" r="7" fill="#2563eb" />
              </g>

              <g transform={`translate(680 282) scale(${pRec.toFixed(3)})`} opacity={progress(t, 274.4, 0.3)}>
                <rect x="-178" y="-128" width="356" height="256" rx="24" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2.6" filter="url(#card-shadow)" />
                <text x="0" y="-76" textAnchor="middle" fill="#5b21b6" fontSize="24" fontWeight="800">অসীম আবৃত দশমিক</text>
                <text x="0" y="-44" textAnchor="middle" fill="#52525b" fontSize="16" fontWeight="600">নির্দিষ্ট অঙ্ক বারবার ফিরে আসে</text>
                <text x="0" y="24" textAnchor="middle" fill="#4c1d95" fontSize="36" fontWeight="800">০.৬৬৬... = ০.৬̇</text>
                <circle cx="114" cy="-16" r={5.5 * pulse} fill="#6d28d9" />
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 9 (285s-end): পূর্ণাঙ্গ শ্রেণিবিন্যাস মানচিত্র */}
      <SwipeScene state={sFinale}>
        {(() => {
          const p = easeOutExpo(progress(t, 285.3, 1.0))
          return (
            <>
              <g fill="none" stroke="#71717a" strokeWidth="2.2" strokeLinecap="round" opacity={p}>
                <path d="M 480 86 V 112 H 320 V 134" />
                <path d="M 480 112 H 750 V 134" />
                <path d="M 320 184 V 212 H 265 V 236" />
                <path d="M 320 212 H 600 V 236" />
                <path d="M 265 286 V 314 H 170 V 342" />
                <path d="M 265 314 H 455 V 342" />
              </g>

              <rect x="396" y="38" width="168" height="48" rx="14" fill="#18181b" />
              <text x="480" y="62" textAnchor="middle" dominantBaseline="central" fill="#FAF8F4" fontSize="22" fontWeight="800">সংখ্যা</text>

              <rect x="226" y="134" width="188" height="50" rx="14" fill="#059669" />
              <text x="320" y="159" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="20.5" fontWeight="800">বাস্তব সংখ্যা</text>

              <rect x="615" y="134" width="270" height="82" rx="16" fill="#fef2f2" stroke="#dc2626" strokeWidth="2.2" />
              <text x="750" y="162" textAnchor="middle" dominantBaseline="central" fill="#991b1b" fontSize="20" fontWeight="800">জটিল সংখ্যা</text>
              <text x="750" y="192" textAnchor="middle" dominantBaseline="central" fill="#7f1d1d" fontSize="15.5" fontWeight="700">√−1 = i ,  5i + 2</text>

              <rect x="175" y="236" width="180" height="50" rx="14" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
              <text x="265" y="261" textAnchor="middle" dominantBaseline="central" fill="#065f46" fontSize="19.5" fontWeight="800">মূলদ (p/q)</text>

              <rect x="490" y="236" width="220" height="72" rx="14" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
              <text x="600" y="260" textAnchor="middle" dominantBaseline="central" fill="#92400e" fontSize="19.5" fontWeight="800">অমূলদ</text>
              <text x="600" y="288" textAnchor="middle" dominantBaseline="central" fill="#78350f" fontSize="14.5" fontWeight="700">অসীম অনাবৃত: √২, π</text>

              <rect x="48" y="342" width="244" height="132" rx="16" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2.2" />
              <text x="170" y="372" textAnchor="middle" dominantBaseline="central" fill="#4c1d95" fontSize="19.5" fontWeight="800">পূর্ণসংখ্যা</text>
              <text x="170" y="406" textAnchor="middle" dominantBaseline="central" fill="#52525b" fontSize="14.5" fontWeight="700">ধনাত্মক, শূন্য (০), ঋণাত্মক</text>
              <text x="170" y="438" textAnchor="middle" dominantBaseline="central" fill="#6d28d9" fontSize="14.5" fontWeight="800">মৌলিক · এক (১) · যৌগিক</text>

              <rect x="320" y="342" width="270" height="132" rx="16" fill="#eff6ff" stroke="#2563eb" strokeWidth="2.2" />
              <text x="455" y="372" textAnchor="middle" dominantBaseline="central" fill="#1d4ed8" fontSize="19.5" fontWeight="800">ভগ্নাংশ</text>
              <text x="455" y="406" textAnchor="middle" dominantBaseline="central" fill="#52525b" fontSize="14.5" fontWeight="700">সাধারণ: প্রকৃত, অপ্রকৃত, মিশ্র</text>
              <text x="455" y="438" textAnchor="middle" dominantBaseline="central" fill="#2563eb" fontSize="14.5" fontWeight="800">দশমিক: সসীম, অসীম আবৃত</text>

              <rect x="618" y="342" width="294" height="132" rx="16" fill="#ffffff" stroke="#e4dfd4" strokeWidth="2.2" />
              <text x="765" y="372" textAnchor="middle" dominantBaseline="central" fill="#18181b" fontSize="18.5" fontWeight="800">দ্রুত মনে রাখার সূত্র</text>
              <text x="765" y="406" textAnchor="middle" dominantBaseline="central" fill="#52525b" fontSize="14.5" fontWeight="700">সব পূর্ণসংখ্যা ও আবৃত দশমিক মূলদ</text>
              <text x="765" y="438" textAnchor="middle" dominantBaseline="central" fill="#059669" fontSize="14.5" fontWeight="800">পূর্ণবর্গ নয় এমন সংখ্যার বর্গমূল অমূলদ</text>
            </>
          )
        })()}
      </SwipeScene>
    </svg>
  )
}

function PlaceValueWorld({ t }: { t: number }) {
  const driftX = Math.sin(t * 0.55) * 4
  const driftY = Math.cos(t * 0.4) * 2.5

  const sIntro = swipeState(t, 0, 14.5, true, false)
  const sHouses = swipeState(t, 14.5, 32.5)
  const s555 = swipeState(t, 32.5, 70.0)
  const s23005 = swipeState(t, 70.0, 89.5)
  const sAlgebra = swipeState(t, 89.5, 140.0, false, true)

  return (
    <svg
      className="mgCanvasSvg"
      viewBox="0 0 960 540"
      role="img"
      aria-label="সংখ্যার স্থানীয় মান মোশন গ্রাফিক্স"
    >
      <defs>
        <pattern id="pv-dots" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="1.15" fill="#18181b" fillOpacity="0.085" />
        </pattern>
        <radialGradient id="pv-glow-1" cx="22%" cy="22%" r="55%">
          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pv-glow-2" cx="80%" cy="78%" r="55%">
          <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#6d28d9" stopOpacity="0" />
        </radialGradient>
        <filter id="pv-shadow" x="-12%" y="-12%" width="124%" height="132%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#18181b" floodOpacity="0.09" />
        </filter>
      </defs>

      <rect width="960" height="540" fill="#FAF8F4" />
      <rect width="960" height="540" fill="url(#pv-glow-1)" />
      <rect width="960" height="540" fill="url(#pv-glow-2)" />
      <g transform={`translate(${(-driftX * 0.9).toFixed(2)} ${(-driftY * 0.9).toFixed(2)})`}>
        <rect x="-40" y="-40" width="1040" height="620" fill="url(#pv-dots)" />
      </g>

      {/* SCENE 1 (0 - 14.5s): অঙ্ক -> অবস্থান বদলালে মান বদলায় -> স্থানীয় মান */}
      <SwipeScene state={sIntro}>
        {(() => {
          const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']
          const slideP = easeInOutCubic(progress(t, 4.0, 4.4))
          const movingX = lerp(650, 310, slideP)
          const liveVal = slideP < 0.35 ? '৫' : slideP < 0.75 ? '৫০' : '৫০০'
          const liveColor = slideP < 0.35 ? '#059669' : slideP < 0.75 ? '#2563eb' : '#6d28d9'
          const pTitle = easeOutBack(progress(t, 10.2, 0.75))
          return (
            <>
              {/* Top 0-9 digit strip */}
              {digits.map((d, i) => {
                const p = easeOutBack(progress(t, 0.3 + i * 0.14, 0.45))
                return (
                  <g key={d} transform={`translate(${120 + i * 80} 86) scale(${p.toFixed(3)})`} opacity={progress(t, 0.25 + i * 0.14, 0.2)}>
                    <rect x="-26" y="-26" width="52" height="52" rx="13" fill={d === '৫' ? '#6d28d9' : '#ffffff'} stroke={d === '৫' ? '#6d28d9' : '#e4dfd4'} strokeWidth="2" filter="url(#pv-shadow)" />
                    <text x="0" y="9" textAnchor="middle" fill={d === '৫' ? '#fff' : '#3f3f46'} fontSize="24" fontWeight="800">{d}</text>
                  </g>
                )
              })}

              {/* 3 Position Slots showing '৫' changing value as it moves */}
              {[
                { label: 'শতক', x: 310, color: '#6d28d9' },
                { label: 'দশক', x: 480, color: '#2563eb' },
                { label: 'একক', x: 650, color: '#059669' },
              ].map(slot => (
                <g key={slot.label} transform={`translate(${slot.x} 252)`} opacity={progress(t, 3.2, 0.5)}>
                  <rect x="-66" y="-56" width="132" height="112" rx="20" fill="#ffffff" stroke={slot.color} strokeWidth="2" strokeDasharray="6 5" />
                  <text x="0" y="84" textAnchor="middle" fill={slot.color} fontSize="18" fontWeight="800">{slot.label}</text>
                </g>
              ))}

              {/* Moving digit '৫' */}
              <g transform={`translate(${movingX.toFixed(1)} 252)`} opacity={progress(t, 3.5, 0.4)}>
                <rect x="-52" y="-44" width="104" height="88" rx="18" fill={liveColor} filter="url(#pv-shadow)" />
                <text x="0" y="14" textAnchor="middle" fill="#fff" fontSize="42" fontWeight="800">৫</text>
                <g transform="translate(0 -72)">
                  <rect x="-58" y="-17" width="116" height="34" rx="17" fill="#18181b" />
                  <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#FAF8F4" fontSize="16.5" fontWeight="800">মান = {liveVal}</text>
                </g>
              </g>

              {/* Stamp: স্থানীয় মান */}
              <g transform={`translate(480 436) scale(${pTitle.toFixed(3)})`} opacity={progress(t, 10.0, 0.35)}>
                <rect x="-215" y="-36" width="430" height="72" rx="20" fill="#18181b" filter="url(#pv-shadow)" />
                <text x="0" y="10" textAnchor="middle" fill="#FAF8F4" fontSize="28" fontWeight="800">স্থানীয় মান (Place Value)</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 2 (14.5 - 32.5s): ডান দিক থেকে ঘর গণনা (একক, দশক, শতক, হাজার) */}
      <SwipeScene state={sHouses}>
        {(() => {
          const pArrow = easeOutExpo(progress(t, 15.0, 1.3))
          const houses = [
            { name: 'একক', mult: '× ১', sub: '১ম ঘর', x: 760, at: 17.0, color: '#059669', bg: '#ecfdf5' },
            { name: 'দশক', mult: '× ১০', sub: '২য় ঘর', x: 575, at: 20.6, color: '#2563eb', bg: '#eff6ff' },
            { name: 'শতক', mult: '× ১০০', sub: '৩য় ঘর', x: 390, at: 24.0, color: '#6d28d9', bg: '#f5f3ff' },
            { name: 'হাজার', mult: '× ১০০০', sub: '৪র্থ ঘর', x: 205, at: 27.6, color: '#d97706', bg: '#fffbeb' },
          ]
          return (
            <>
              <text x="480" y="68" textAnchor="middle" fill="#18181b" fontSize="30" fontWeight="800">ডান দিক থেকে ঘর গণনা</text>

              {/* Right-to-left animated direction arrow */}
              <g opacity={pArrow}>
                <line x1="820" y1="126" x2={lerp(820, 140, pArrow)} y2="126" stroke="#6d28d9" strokeWidth="3.5" strokeLinecap="round" />
                {pArrow > 0.85 && (
                  <polyline points="156,116 138,126 156,136" fill="none" stroke="#6d28d9" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                )}
                <text x="480" y="114" textAnchor="middle" fill="#6d28d9" fontSize="16" fontWeight="700">ডান থেকে বামে গুণফল ১০ গুণ করে বাড়ে</text>
              </g>

              {houses.map(h => {
                const p = easeOutBack(progress(t, h.at, 0.7))
                const alpha = progress(t, h.at, 0.25)
                return (
                  <g key={h.name} transform={`translate(${h.x} 312) scale(${p.toFixed(3)})`} opacity={alpha}>
                    <rect x="-80" y="-128" width="160" height="256" rx="22" fill={h.bg} stroke={h.color} strokeWidth="2.6" filter="url(#pv-shadow)" />
                    <text x="0" y="-82" textAnchor="middle" fill="#52525b" fontSize="15" fontWeight="700">{h.sub}</text>
                    <text x="0" y="-22" textAnchor="middle" fill={h.color} fontSize="32" fontWeight="800">{h.name}</text>
                    <rect x="-56" y="24" width="112" height="52" rx="14" fill={h.color} />
                    <text x="0" y="58" textAnchor="middle" fill="#fff" fontSize="24" fontWeight="800">{h.mult}</text>
                  </g>
                )
              })}
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 3 (32.5 - 70s): ৫৫৫ উদাহরণ */}
      <SwipeScene state={s555}>
        {(() => {
          const pNum = easeOutBack(progress(t, 33.8, 0.7))
          const pOne = easeOutBack(progress(t, 43.0, 0.7))
          const pTen = easeOutBack(progress(t, 50.0, 0.7))
          const pHun = easeOutBack(progress(t, 57.0, 0.7))
          const pSum = easeOutBack(progress(t, 64.0, 0.75))
          return (
            <>
              <text x="480" y="58" textAnchor="middle" fill="#18181b" fontSize="26" fontWeight="800">উদাহরণ: ৫৫৫ সংখ্যায় প্রতিটি ৫-এর স্থানীয় মান</text>

              {/* Top 3 digits: 5 5 5 */}
              {[
                { x: 240, color: '#6d28d9', active: t >= 56.5 },
                { x: 480, color: '#2563eb', active: t >= 49.5 },
                { x: 720, color: '#059669', active: t >= 42.5 },
              ].map((d, idx) => (
                <g key={idx} transform={`translate(${d.x} 138) scale(${pNum.toFixed(3)})`}>
                  <rect
                    x="-54" y="-44" width="108" height="88" rx="20"
                    fill={d.active ? d.color : '#ffffff'}
                    stroke={d.color} strokeWidth="2.8" filter="url(#pv-shadow)"
                  />
                  <text x="0" y="16" textAnchor="middle" fill={d.active ? '#fff' : '#18181b'} fontSize="48" fontWeight="800">৫</text>
                </g>
              ))}

              {/* Connecting lines downward */}
              <line x1="720" y1="184" x2="720" y2={lerp(184, 244, pOne)} stroke="#059669" strokeWidth="3" strokeDasharray="5 5" opacity={progress(t, 42.8, 0.3)} />
              <line x1="480" y1="184" x2="480" y2={lerp(184, 244, pTen)} stroke="#2563eb" strokeWidth="3" strokeDasharray="5 5" opacity={progress(t, 49.8, 0.3)} />
              <line x1="240" y1="184" x2="240" y2={lerp(184, 244, pHun)} stroke="#6d28d9" strokeWidth="3" strokeDasharray="5 5" opacity={progress(t, 56.8, 0.3)} />

              {/* Left: শতক 5 x 100 = 500 */}
              <g transform={`translate(240 318) scale(${pHun.toFixed(3)})`} opacity={progress(t, 56.8, 0.3)}>
                <rect x="-106" y="-68" width="212" height="136" rx="20" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2.4" filter="url(#pv-shadow)" />
                <text x="0" y="-28" textAnchor="middle" fill="#5b21b6" fontSize="18" fontWeight="800">শতকের ঘর</text>
                <text x="0" y="8" textAnchor="middle" fill="#3f3f46" fontSize="22" fontWeight="700">৫ × ১০০</text>
                <text x="0" y="48" textAnchor="middle" fill="#6d28d9" fontSize="32" fontWeight="800">= ৫০০</text>
              </g>

              {/* Middle: দশক 5 x 10 = 50 */}
              <g transform={`translate(480 318) scale(${pTen.toFixed(3)})`} opacity={progress(t, 49.8, 0.3)}>
                <rect x="-106" y="-68" width="212" height="136" rx="20" fill="#eff6ff" stroke="#2563eb" strokeWidth="2.4" filter="url(#pv-shadow)" />
                <text x="0" y="-28" textAnchor="middle" fill="#1d4ed8" fontSize="18" fontWeight="800">দশকের ঘর</text>
                <text x="0" y="8" textAnchor="middle" fill="#3f3f46" fontSize="22" fontWeight="700">৫ × ১০</text>
                <text x="0" y="48" textAnchor="middle" fill="#2563eb" fontSize="32" fontWeight="800">= ৫০</text>
              </g>

              {/* Right: একক 5 x 1 = 5 */}
              <g transform={`translate(720 318) scale(${pOne.toFixed(3)})`} opacity={progress(t, 42.8, 0.3)}>
                <rect x="-106" y="-68" width="212" height="136" rx="20" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" filter="url(#pv-shadow)" />
                <text x="0" y="-28" textAnchor="middle" fill="#065f46" fontSize="18" fontWeight="800">এককের ঘর</text>
                <text x="0" y="8" textAnchor="middle" fill="#3f3f46" fontSize="22" fontWeight="700">৫ × ১</text>
                <text x="0" y="48" textAnchor="middle" fill="#059669" fontSize="32" fontWeight="800">= ৫</text>
              </g>

              {/* Sum bar: 500 + 50 + 5 = 555 */}
              <g transform={`translate(480 456) scale(${pSum.toFixed(3)})`} opacity={progress(t, 63.8, 0.35)}>
                <rect x="-255" y="-34" width="510" height="68" rx="18" fill="#18181b" filter="url(#pv-shadow)" />
                <text x="0" y="10" textAnchor="middle" fill="#FAF8F4" fontSize="28" fontWeight="800">৫০০ + ৫০ + ৫  =  ৫৫৫</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 4 (70 - 89.5s): পরীক্ষার প্রশ্ন: ২৩০০৫-এ ৩-এর স্থানীয় মান */}
      <SwipeScene state={s23005}>
        {(() => {
          const digits = [
            { ch: '২', label: 'অযুত', x: 160, at: 72.0, hit: false, tagAt: 999 },
            { ch: '৩', label: 'হাজার (×১০০০)', x: 320, at: 72.1, hit: true, tagAt: 82.4 },
            { ch: '০', label: 'শতক', x: 480, at: 72.2, hit: false, tagAt: 80.8 },
            { ch: '০', label: 'দশক', x: 640, at: 72.3, hit: false, tagAt: 79.0 },
            { ch: '৫', label: 'একক', x: 800, at: 72.4, hit: false, tagAt: 77.2 },
          ]
          const pAns = easeOutBack(progress(t, 85.2, 0.7))
          return (
            <>
              <text x="480" y="64" textAnchor="middle" fill="#18181b" fontSize="24" fontWeight="800">পরীক্ষার প্রশ্ন: ২৩০০৫ সংখ্যাটিতে ৩-এর স্থানীয় মান কত?</text>

              {digits.map((d, i) => {
                const pBox = easeOutBack(progress(t, d.at, 0.55))
                const active = t >= d.tagAt
                const isTarget = d.hit && active
                const pillW = isTarget ? 142 : 94
                return (
                  <g key={i} transform={`translate(${d.x} 210) scale(${(pBox * (isTarget ? 1.06 : 1)).toFixed(3)})`}>
                    <rect
                      x="-52" y="-52" width="104" height="104" rx="20"
                      fill={isTarget ? '#059669' : active ? '#eff6ff' : '#ffffff'}
                      stroke={isTarget ? '#059669' : active ? '#2563eb' : '#d4d4d8'}
                      strokeWidth={isTarget ? 3.5 : 2.2}
                      filter="url(#pv-shadow)"
                    />
                    <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill={isTarget ? '#fff' : '#18181b'} fontSize="46" fontWeight="800">{d.ch}</text>
                    {active && (
                      <g opacity={progress(t, d.tagAt, 0.3)}>
                        <rect x={-pillW / 2} y="70" width={pillW} height="34" rx="17" fill={isTarget ? '#059669' : '#2563eb'} />
                        <text x="0" y="87" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="14.5" fontWeight="800">{d.label}</text>
                      </g>
                    )}
                  </g>
                )
              })}

              {/* Answer Card */}
              <g transform={`translate(480 426) scale(${pAns.toFixed(3)})`} opacity={progress(t, 85.0, 0.35)}>
                <rect x="-250" y="-40" width="500" height="80" rx="22" fill="#ecfdf5" stroke="#059669" strokeWidth="2.8" filter="url(#pv-shadow)" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#065f46" fontSize="31" fontWeight="800">৩ × ১০০০  =  ৩০০০</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 5 (89.5 - 129.2s): অক্ষর দিয়ে সংখ্যা গঠন (100z + 10y + x) */}
      <SwipeScene state={sAlgebra}>
        {(() => {
          const pX = easeOutBack(progress(t, 94.8, 0.6))
          const pY = easeOutBack(progress(t, 96.8, 0.6))
          const pZ = easeOutBack(progress(t, 98.8, 0.6))
          const pWrong = easeOutBack(progress(t, 102.0, 0.6))
          const pSlash = easeOutExpo(progress(t, 103.5, 0.5))
          const showCorrect = t >= 106.0
          const p100z = easeOutBack(progress(t, 111.5, 0.65))
          const p10y = easeOutBack(progress(t, 115.2, 0.65))
          const px1 = easeOutBack(progress(t, 118.5, 0.65))
          const pFinal = easeOutBack(progress(t, 123.5, 0.75))
          return (
            <>
              <text x="480" y="64" textAnchor="middle" fill="#4c1d95" fontSize="28" fontWeight="800">অক্ষর দিয়ে সংখ্যা গঠন</text>

              {/* Top 3 variable slots: z (শতক), y (দশক), x (একক) */}
              <g transform={`translate(240 166) scale(${pZ.toFixed(3)})`} opacity={progress(t, 98.6, 0.3)}>
                <rect x="-92" y="-56" width="184" height="112" rx="20" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2.4" filter="url(#pv-shadow)" />
                <text x="0" y="-18" textAnchor="middle" fill="#5b21b6" fontSize="17" fontWeight="800">শতক (×১০০)</text>
                <text x="0" y="34" textAnchor="middle" fill="#4c1d95" fontSize="42" fontWeight="800" fontStyle="italic">z</text>
              </g>

              <g transform={`translate(480 166) scale(${pY.toFixed(3)})`} opacity={progress(t, 96.6, 0.3)}>
                <rect x="-92" y="-56" width="184" height="112" rx="20" fill="#eff6ff" stroke="#2563eb" strokeWidth="2.4" filter="url(#pv-shadow)" />
                <text x="0" y="-18" textAnchor="middle" fill="#1d4ed8" fontSize="17" fontWeight="800">দশক (×১০)</text>
                <text x="0" y="34" textAnchor="middle" fill="#1e3a8a" fontSize="42" fontWeight="800" fontStyle="italic">y</text>
              </g>

              <g transform={`translate(720 166) scale(${pX.toFixed(3)})`} opacity={progress(t, 94.6, 0.3)}>
                <rect x="-92" y="-56" width="184" height="112" rx="20" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" filter="url(#pv-shadow)" />
                <text x="0" y="-18" textAnchor="middle" fill="#065f46" fontSize="17" fontWeight="800">একক (×১)</text>
                <text x="0" y="34" textAnchor="middle" fill="#047857" fontSize="42" fontWeight="800" fontStyle="italic">x</text>
              </g>

              {/* Wrong attempt: xyz crossed out (102s-106s) */}
              {!showCorrect && (
                <g transform={`translate(480 352) scale(${pWrong.toFixed(3)})`} opacity={progress(t, 101.8, 0.3)}>
                  <rect x="-160" y="-64" width="320" height="128" rx="22" fill="#fef2f2" stroke="#dc2626" strokeWidth="2.4" filter="url(#pv-shadow)" />
                  <text x="0" y="-14" textAnchor="middle" dominantBaseline="central" fill="#991b1b" fontSize="42" fontWeight="800" fontStyle="italic">xyz</text>
                  <line x1="-74" y1="8" x2={lerp(-74, 74, pSlash)} y2={lerp(8, -36, pSlash)} stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
                  <text x="0" y="40" textAnchor="middle" dominantBaseline="central" fill="#dc2626" fontSize="17" fontWeight="800">এভাবে লেখা ভুল!</text>
                </g>
              )}

              {/* Correct build: 100z + 10y + x */}
              {showCorrect && (
                <>
                  <g transform={`translate(240 310) scale(${p100z.toFixed(3)})`} opacity={progress(t, 111.3, 0.3)}>
                    <rect x="-86" y="-34" width="172" height="68" rx="16" fill="#6d28d9" filter="url(#pv-shadow)" />
                    <text x="0" y="10" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="800">100z</text>
                  </g>

                  <text x="360" y="322" textAnchor="middle" fill="#52525b" fontSize="34" fontWeight="800" opacity={progress(t, 115.0, 0.3)}>+</text>

                  <g transform={`translate(480 310) scale(${p10y.toFixed(3)})`} opacity={progress(t, 115.0, 0.3)}>
                    <rect x="-86" y="-34" width="172" height="68" rx="16" fill="#2563eb" filter="url(#pv-shadow)" />
                    <text x="0" y="10" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="800">10y</text>
                  </g>

                  <text x="600" y="322" textAnchor="middle" fill="#52525b" fontSize="34" fontWeight="800" opacity={progress(t, 118.3, 0.3)}>+</text>

                  <g transform={`translate(720 310) scale(${px1.toFixed(3)})`} opacity={progress(t, 118.3, 0.3)}>
                    <rect x="-86" y="-34" width="172" height="68" rx="16" fill="#059669" filter="url(#pv-shadow)" />
                    <text x="0" y="10" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="800">x</text>
                  </g>

                  <g transform={`translate(480 434) scale(${pFinal.toFixed(3)})`} opacity={progress(t, 123.2, 0.35)}>
                    <rect x="-255" y="-40" width="510" height="80" rx="22" fill="#18181b" filter="url(#pv-shadow)" />
                    <text x="0" y="12" textAnchor="middle" fill="#FAF8F4" fontSize="34" fontWeight="800">100z + 10y + x</text>
                  </g>
                </>
              )}
            </>
          )
        })()}
      </SwipeScene>
    </svg>
  )
}

export function MotionPlayer({ id, src, title }: { id: MotionGraphicId; src: string; title: string }) {
  const { chapters, fallbackDuration } = MOTION_CHAPTERS[id]
  const sfxCues = MOTION_SFX_CUES[id]
  const audioRef = useRef<HTMLAudioElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const prevTimeRef = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [speedIndex, setSpeedIndex] = useState(1)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [sfxEnabled, setSfxEnabled] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  useEffect(() => {
    let rafId = 0
    const sync = () => {
      const audio = audioRef.current
      if (audio) {
        const now = audio.currentTime
        const prev = prevTimeRef.current
        if (playing && sfxEnabled && !muted && volume > 0 && now > prev && now - prev < 0.35) {
          for (const cue of sfxCues) {
            if (cue.at > prev && cue.at <= now) {
              motionSfx.play(cue.kind, volume, cue.gain)
            }
          }
        }
        prevTimeRef.current = now
        setCurrentTime(now)
      }
      if (playing) rafId = requestAnimationFrame(sync)
    }
    if (playing) rafId = requestAnimationFrame(sync)
    return () => cancelAnimationFrame(rafId)
  }, [playing, sfxEnabled, muted, volume, sfxCues])

  // Keep Focus Timer active while watching the lesson motion graphic
  useEffect(() => {
    if (!playing) return
    const keepAlive = window.setInterval(() => {
      window.dispatchEvent(new Event('study-activity'))
    }, 15_000)
    return () => window.clearInterval(keepAlive)
  }, [playing])

  function togglePlay() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      motionSfx.preloadAll()
      prevTimeRef.current = audio.currentTime
      audio.play().catch(() => {})
    } else {
      audio.pause()
    }
  }

  function seekTo(seconds: number) {
    const audio = audioRef.current
    if (!audio) return
    const clamped = Math.max(0, Math.min(duration || fallbackDuration, seconds))
    audio.currentTime = clamped
    prevTimeRef.current = clamped
    setCurrentTime(clamped)
  }

  function cycleSpeed() {
    const next = (speedIndex + 1) % SPEEDS.length
    setSpeedIndex(next)
    if (audioRef.current) audioRef.current.playbackRate = SPEEDS[next]
  }

  function toggleMute() {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = !audio.muted
    setMuted(audio.muted)
  }

  function changeVolume(nextVolume: number) {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = nextVolume
    audio.muted = nextVolume === 0
    setVolume(nextVolume)
    setMuted(nextVolume === 0)
  }

  function toggleFullscreen() {
    const el = shellRef.current
    if (!el) return
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else el.requestFullscreen?.().catch(() => {})
  }

  const activeChapter = getActiveChapterIndex(currentTime, chapters)
  const totalDuration = duration || fallbackDuration
  const progressPct = totalDuration > 0 ? Math.min(100, (currentTime / totalDuration) * 100) : 0

  return (
    <div className={'ytPlayer' + (playing ? ' isPlaying' : ' isPaused')} ref={shellRef} aria-label={title}>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={e => setCurrentTime(e.currentTarget.currentTime)}
      />

      <div
        className="ytStage"
        onClick={togglePlay}
        role="button"
        tabIndex={0}
        aria-label={playing ? 'বিরতি দিন' : 'ভিডিও চালু করুন'}
        onKeyDown={e => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            togglePlay()
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault()
            seekTo(currentTime - 5)
          } else if (e.key === 'ArrowRight') {
            e.preventDefault()
            seekTo(currentTime + 5)
          }
        }}
      >
        {id === 'place-value' ? (
          <PlaceValueWorld t={currentTime} />
        ) : id === 'largest-smallest' ? (
          <LargestSmallestWorld t={currentTime} />
        ) : id === 'prime-numbers' ? (
          <PrimeNumbersWorld t={currentTime} />
        ) : id === 'even-odd-rules' ? (
          <EvenOddRulesWorld t={currentTime} />
        ) : (
          <KineticMathWorld t={currentTime} />
        )}

        {!playing && (
          <div className="ytCenterOverlay" aria-hidden="true">
            <span className="ytBigPlay">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </div>
        )}

        <div className="ytChrome" onClick={e => e.stopPropagation()}>
          <div className="ytProgressWrap">
            <div className="ytProgressTrack">
              <div className="ytProgressFill" style={{ width: `${progressPct}%` }} />
              {chapters.slice(1).map(ch => (
                <span
                  key={ch.label}
                  className="ytChapterGap"
                  style={{ left: `${(ch.start / totalDuration) * 100}%` }}
                  aria-hidden="true"
                />
              ))}
            </div>
            <input
              type="range"
              className="ytScrubInput"
              min={0}
              max={totalDuration}
              step={0.05}
              value={currentTime}
              aria-label="ভিডিও টাইমলাইন"
              onChange={e => seekTo(Number(e.target.value))}
            />
          </div>

          <div className="ytControlBar">
            <div className="ytLeft">
              <button type="button" className="ytIconBtn" onClick={togglePlay} aria-label={playing ? 'পজ' : 'প্লে'}>
                {playing ? (
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                    <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>

              <button type="button" className="ytIconBtn ytSkipBtn" onClick={() => seekTo(currentTime - 10)} title="১০ সেকেন্ড পেছনে">
                −10
              </button>
              <button type="button" className="ytIconBtn ytSkipBtn" onClick={() => seekTo(currentTime + 10)} title="১০ সেকেন্ড সামনে">
                +10
              </button>

              <div className="ytVolumeWrap">
                <button type="button" className="ytIconBtn" onClick={toggleMute} aria-label={muted ? 'শব্দ চালু' : 'মিউট'}>
                  {muted || volume === 0 ? (
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                    </svg>
                  )}
                </button>
                <input
                  type="range"
                  className="ytVolumeSlider"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  aria-label="ভলিউম"
                  onChange={e => changeVolume(Number(e.target.value))}
                />
              </div>

              <span className="ytTime">
                {formatTime(currentTime)} / {formatTime(totalDuration)}
              </span>

              <span className="ytChapterLabel">
                {chapters[activeChapter].label}
              </span>
            </div>

            <div className="ytRight">
              <button
                type="button"
                className={'ytIconBtn ytSfxBtn' + (sfxEnabled ? ' isOn' : '')}
                onClick={() => {
                  const next = !sfxEnabled
                  setSfxEnabled(next)
                  if (next) motionSfx.preloadAll()
                }}
                title={sfxEnabled ? 'সাউন্ড ইফেক্ট বন্ধ করুন' : 'সাউন্ড ইফেক্ট চালু করুন'}
              >
                SFX
              </button>
              <button type="button" className="ytIconBtn ytSpeedBtn" onClick={cycleSpeed} title="প্লেব্যাক স্পিড">
                {SPEEDS[speedIndex]}x
              </button>
              <button type="button" className="ytIconBtn" onClick={toggleFullscreen} aria-label={isFullscreen ? 'ফুলস্ক্রিন বন্ধ' : 'ফুলস্ক্রিন'}>
                {isFullscreen ? (
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="ytChaptersBar" aria-label="ভিডিওর অধ্যায়সমূহ">
        {chapters.map((ch, idx) => (
          <button
            key={ch.label}
            type="button"
            className={'ytChapterChip' + (idx === activeChapter ? ' active' : '')}
            onClick={() => {
              motionSfx.preloadAll()
              seekTo(ch.start)
              if (audioRef.current?.paused) audioRef.current.play().catch(() => {})
            }}
          >
            <span>{formatTime(ch.start)}</span>
            {ch.label}
          </button>
        ))}
      </div>
    </div>
  )
}
