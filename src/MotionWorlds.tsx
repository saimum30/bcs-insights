import type { ReactNode } from 'react'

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
  children: ReactNode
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

function PaperBackdrop({ idPrefix, t }: { idPrefix: string; t: number }) {
  const driftX = Math.sin(t * 0.55) * 4
  const driftY = Math.cos(t * 0.4) * 2.5
  return (
    <>
      <defs>
        <pattern id={`${idPrefix}-dots`} width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="1.15" fill="#18181b" fillOpacity="0.085" />
        </pattern>
        <radialGradient id={`${idPrefix}-g1`} cx="22%" cy="22%" r="55%">
          <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#6d28d9" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-g2`} cx="80%" cy="78%" r="55%">
          <stop offset="0%" stopColor="#059669" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0" />
        </radialGradient>
        <filter id={`${idPrefix}-shadow`} x="-12%" y="-12%" width="124%" height="132%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#18181b" floodOpacity="0.09" />
        </filter>
      </defs>
      <rect width="960" height="540" fill="#FAF8F4" />
      <rect width="960" height="540" fill={`url(#${idPrefix}-g1)`} />
      <rect width="960" height="540" fill={`url(#${idPrefix}-g2)`} />
      <g transform={`translate(${(-driftX * 0.9).toFixed(2)} ${(-driftY * 0.9).toFixed(2)})`}>
        <rect x="-40" y="-40" width="1040" height="620" fill={`url(#${idPrefix}-dots)`} />
      </g>
    </>
  )
}

/* ============================================================================
   VIDEO 3: বৃহত্তম ও ক্ষুদ্রতম সংখ্যা গঠন (03-largest-smallest-number.wav, 114.5s)
   ============================================================================ */
export function LargestSmallestWorld({ t }: { t: number }) {
  const sIntro = swipeState(t, 0, 13.5, true, false)
  const sLargest = swipeState(t, 13.5, 33.0)
  const sTrap = swipeState(t, 33.0, 55.0)
  const sSmallest = swipeState(t, 55.0, 77.0)
  const sBcs = swipeState(t, 77.0, 96.0)
  const sThreeDigit = swipeState(t, 96.0, 125.0, false, true)

  return (
    <svg
      className="mgCanvasSvg"
      viewBox="0 0 960 540"
      role="img"
      aria-label="বৃহত্তম ও ক্ষুদ্রতম সংখ্যা গঠন মোশন গ্রাফিক্স"
    >
      <PaperBackdrop idPrefix="ls" t={t} />

      {/* SCENE 1 (0 - 13.5s): সূচনা ও শূন্যের সতর্কতা */}
      <SwipeScene state={sIntro}>
        {(() => {
          const digits = ['০', '১', '২', '৩']
          const pTitle = easeOutBack(progress(t, 0.8, 0.8))
          const pWarn = easeOutBack(progress(t, 7.2, 0.7))
          const pulseZero = t >= 7.0 ? 1 + Math.sin(t * 5) * 0.05 : 1
          return (
            <>
              <g transform={`translate(480 112) scale(${pTitle.toFixed(3)})`} opacity={progress(t, 0.5, 0.4)}>
                <rect x="-286" y="-40" width="572" height="80" rx="22" fill="#18181b" filter="url(#ls-shadow)" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#FAF8F4" fontSize="29" fontWeight="800">বৃহত্তম ও ক্ষুদ্রতম সংখ্যা গঠন</text>
              </g>

              {digits.map((d, i) => {
                const p = easeOutBack(progress(t, 2.2 + i * 0.25, 0.6))
                const bob = Math.sin(t * 2.4 + i * 0.9) * 5
                const isZero = d === '০'
                const highlightZero = isZero && t >= 7.0
                return (
                  <g
                    key={d}
                    transform={`translate(${240 + i * 160} ${(278 + bob).toFixed(1)}) scale(${(p * (highlightZero ? pulseZero : 1)).toFixed(3)})`}
                    opacity={progress(t, 2.0 + i * 0.25, 0.3)}
                  >
                    <rect
                      x="-54"
                      y="-54"
                      width="108"
                      height="108"
                      rx="24"
                      fill={highlightZero ? '#fef2f2' : '#ffffff'}
                      stroke={highlightZero ? '#dc2626' : '#6d28d9'}
                      strokeWidth={highlightZero ? '3.5' : '2.4'}
                      filter="url(#ls-shadow)"
                    />
                    <text x="0" y="18" textAnchor="middle" fill={highlightZero ? '#dc2626' : '#18181b'} fontSize="50" fontWeight="800">{d}</text>
                  </g>
                )
              })}

              <g transform={`translate(480 426) scale(${pWarn.toFixed(3)})`} opacity={progress(t, 7.0, 0.4)}>
                <rect x="-290" y="-30" width="580" height="60" rx="18" fill="#fef2f2" stroke="#dc2626" strokeWidth="2.2" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#991b1b" fontSize="19.5" fontWeight="800">অঙ্কগুলোর মধ্যে শূন্য (০) থাকলে বিশেষ সতর্কতা!</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 2 (13.5 - 33.0s): বৃহত্তম সংখ্যা গঠন (৩২১০) */}
      <SwipeScene state={sLargest}>
        {(() => {
          const swapP = easeInOutCubic(progress(t, 22.0, 3.6))
          const mergeP = easeInOutCubic(progress(t, 27.2, 1.4))
          const items = [
            { d: '০', fromX: 240, toX: 720, mergeX: 615 },
            { d: '১', fromX: 400, toX: 560, mergeX: 525 },
            { d: '২', fromX: 560, toX: 400, mergeX: 435 },
            { d: '৩', fromX: 720, toX: 240, mergeX: 345 },
          ]
          const pResult = easeOutBack(progress(t, 28.4, 0.7))
          return (
            <>
              <text x="480" y="74" textAnchor="middle" fill="#065f46" fontSize="30" fontWeight="800">বৃহত্তম সংখ্যা: বড় থেকে ছোট ক্রম</text>
              <g opacity={progress(t, 15.0, 0.6)}>
                <rect x="275" y="96" width="410" height="38" rx="19" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
                <text x="480" y="121" textAnchor="middle" fill="#047857" fontSize="17" fontWeight="700">সবচেয়ে বড় অঙ্ক বামে, সবচেয়ে ছোট অঙ্ক ডানে</text>
              </g>

              {items.map((item, i) => {
                const arcY = Math.sin(swapP * Math.PI) * (i % 2 === 0 ? -42 : 42)
                const x1 = lerp(item.fromX, item.toX, swapP)
                const x = lerp(x1, item.mergeX, mergeP)
                const y = 264 + arcY
                return (
                  <g key={item.d} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} opacity={progress(t, 14.2 + i * 0.2, 0.35)}>
                    <rect
                      x="-46"
                      y="-48"
                      width="92"
                      height="96"
                      rx="20"
                      fill={mergeP > 0.5 ? '#059669' : '#ffffff'}
                      stroke="#059669"
                      strokeWidth="2.6"
                      filter="url(#ls-shadow)"
                    />
                    <text x="0" y="16" textAnchor="middle" fill={mergeP > 0.5 ? '#ffffff' : '#065f46'} fontSize="46" fontWeight="800">{item.d}</text>
                  </g>
                )
              })}

              <g transform={`translate(480 422) scale(${pResult.toFixed(3)})`} opacity={progress(t, 28.2, 0.35)}>
                <rect x="-200" y="-36" width="400" height="72" rx="20" fill="#065f46" filter="url(#ls-shadow)" />
                <text x="0" y="10" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="800">বৃহত্তম সংখ্যা = ৩২১০</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 3 (33.0 - 55.0s): শূন্যের ফাঁদ (০১২৩ নয়, ১২৩ হয়ে যায়) */}
      <SwipeScene state={sTrap}>
        {(() => {
          const pRule = easeOutBack(progress(t, 34.5, 0.7))
          const pWrong = easeOutBack(progress(t, 42.5, 0.7))
          const pSlash = easeOutExpo(progress(t, 45.5, 0.8))
          const pShrink = easeOutBack(progress(t, 48.0, 0.7))
          return (
            <>
              <text x="480" y="70" textAnchor="middle" fill="#991b1b" fontSize="30" fontWeight="800">ক্ষুদ্রতম সংখ্যা গঠনে শূন্যের ফাঁদ</text>

              <g transform={`translate(480 126) scale(${pRule.toFixed(3)})`} opacity={progress(t, 34.3, 0.3)}>
                <rect x="-230" y="-24" width="460" height="48" rx="24" fill="#fef2f2" stroke="#dc2626" strokeWidth="2" />
                <text x="0" y="7" textAnchor="middle" fill="#991b1b" fontSize="20" fontWeight="800">শর্ত: ০ দিয়ে কোনো সংখ্যা শুরু হয় না</text>
              </g>

              {/* Wrong attempt: 0 1 2 3 */}
              <g transform={`translate(285 292) scale(${pWrong.toFixed(3)})`} opacity={progress(t, 42.3, 0.3)}>
                <rect x="-185" y="-100" width="370" height="200" rx="24" fill="#ffffff" stroke="#dc2626" strokeWidth="2.6" filter="url(#ls-shadow)" />
                <text x="0" y="-58" textAnchor="middle" fill="#dc2626" fontSize="19" fontWeight="800">ভুল পদ্ধতি</text>
                {['০', '১', '২', '৩'].map((d, i) => (
                  <g key={d} transform={`translate(${-114 + i * 76} 12)`}>
                    <rect
                      x="-30"
                      y="-34"
                      width="60"
                      height="68"
                      rx="14"
                      fill={i === 0 ? '#fee2e2' : '#f4f4f5'}
                      stroke={i === 0 ? '#dc2626' : '#d4d4d8'}
                      strokeWidth="2"
                      opacity={i === 0 ? 1 - pSlash * 0.45 : 1}
                    />
                    <text x="0" y="14" textAnchor="middle" fill={i === 0 ? '#dc2626' : '#18181b'} fontSize="36" fontWeight="800">{d}</text>
                  </g>
                ))}
                {/* Animated red X over leading 0 */}
                {pSlash > 0.05 && (
                  <g stroke="#dc2626" strokeWidth="4.5" strokeLinecap="round" opacity={pSlash}>
                    <line x1="-142" y1="-18" x2={lerp(-142, -86, pSlash)} y2={lerp(-18, 42, pSlash)} />
                    <line x1="-86" y1="-18" x2={lerp(-86, -142, pSlash)} y2={lerp(-18, 42, pSlash)} />
                  </g>
                )}
                <text x="0" y="76" textAnchor="middle" fill="#7f1d1d" fontSize="16" fontWeight="700">শুরুর ০-এর কোনো মান নেই</text>
              </g>

              {/* Result of mistake: becomes 3-digit 123 */}
              <g transform={`translate(700 292) scale(${pShrink.toFixed(3)})`} opacity={progress(t, 47.8, 0.3)}>
                <rect x="-175" y="-100" width="350" height="200" rx="24" fill="#fef2f2" stroke="#dc2626" strokeWidth="2.6" filter="url(#ls-shadow)" />
                <text x="0" y="-54" textAnchor="middle" fill="#991b1b" fontSize="19" fontWeight="800">হয়ে যায় মাত্র ৩ অঙ্কের সংখ্যা!</text>
                <text x="0" y="18" textAnchor="middle" fill="#dc2626" fontSize="56" fontWeight="800">১২৩</text>
                <text x="0" y="70" textAnchor="middle" fill="#7f1d1d" fontSize="17" fontWeight="700">৪ অঙ্কের সংখ্যা হলো না</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 4 (55.0 - 77.0s): সঠিক ক্ষুদ্রতম সংখ্যা গঠন (১০২৩) */}
      <SwipeScene state={sSmallest}>
        {(() => {
          const swap01 = easeInOutCubic(progress(t, 63.5, 2.8))
          const mergeP = easeInOutCubic(progress(t, 70.0, 1.5))
          const pStamp = easeOutBack(progress(t, 71.5, 0.7))
          const zeroX = lerp(lerp(240, 400, swap01), 435, mergeP)
          const oneX = lerp(lerp(400, 240, swap01), 345, mergeP)
          const twoX = lerp(560, 525, mergeP)
          const threeX = lerp(720, 615, mergeP)
          const arcZero = Math.sin(swap01 * Math.PI) * 44
          const arcOne = Math.sin(swap01 * Math.PI) * -44
          const tiles = [
            { d: '১', x: oneX, y: 264 + arcOne, highlight: true },
            { d: '০', x: zeroX, y: 264 + arcZero, highlight: true },
            { d: '২', x: twoX, y: 264, highlight: false },
            { d: '৩', x: threeX, y: 264, highlight: false },
          ]
          return (
            <>
              <text x="480" y="72" textAnchor="middle" fill="#4c1d95" fontSize="30" fontWeight="800">সঠিক নিয়ম: ০ বাদে সবচেয়ে ছোট অঙ্ক আগে</text>
              <g opacity={progress(t, 56.5, 0.6)}>
                <rect x="245" y="96" width="470" height="38" rx="19" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="1.8" />
                <text x="480" y="121" textAnchor="middle" fill="#5b21b6" fontSize="17" fontWeight="700">প্রথমে ১ বসবে, তার ঠিক পরের ঘরেই বসবে ০</text>
              </g>

              {tiles.map(item => (
                <g key={item.d} transform={`translate(${item.x.toFixed(1)} ${item.y.toFixed(1)})`}>
                  <rect
                    x="-46"
                    y="-48"
                    width="92"
                    height="96"
                    rx="20"
                    fill={mergeP > 0.5 ? '#6d28d9' : item.highlight && swap01 > 0.1 ? '#f5f3ff' : '#ffffff'}
                    stroke="#6d28d9"
                    strokeWidth="2.6"
                    filter="url(#ls-shadow)"
                  />
                  <text x="0" y="16" textAnchor="middle" fill={mergeP > 0.5 ? '#ffffff' : '#4c1d95'} fontSize="46" fontWeight="800">{item.d}</text>
                </g>
              ))}

              <g transform={`translate(480 422) scale(${pStamp.toFixed(3)})`} opacity={progress(t, 71.2, 0.35)}>
                <rect x="-215" y="-36" width="430" height="72" rx="20" fill="#4c1d95" filter="url(#ls-shadow)" />
                <text x="0" y="10" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="800">সঠিক ক্ষুদ্রতম সংখ্যা = ১০২৩</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 5 (77.0 - 96.0s): ৩৭তম বিসিএস প্রশ্ন ও সমাধান */}
      <SwipeScene state={sBcs}>
        {(() => {
          const pQ = easeOutBack(progress(t, 77.6, 0.7))
          const pMax = easeOutBack(progress(t, 84.5, 0.7))
          const pMin = easeOutBack(progress(t, 88.0, 0.7))
          const pAns = easeOutBack(progress(t, 91.5, 0.75))
          return (
            <>
              <g transform={`translate(480 74) scale(${pQ.toFixed(3)})`} opacity={progress(t, 77.4, 0.3)}>
                <rect x="-415" y="-32" width="830" height="64" rx="18" fill="#18181b" filter="url(#ls-shadow)" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#FAF8F4" fontSize="19.5" fontWeight="800">৩৭তম বিসিএস: ০, ১, ২, ৩ দ্বারা গঠিত বৃহত্তম ও ক্ষুদ্রতম সংখ্যার পার্থক্য?</text>
              </g>

              <g transform="translate(480 310)">
                <rect x="-260" y="-154" width="520" height="314" rx="26" fill="#ffffff" stroke="#e4dfd4" strokeWidth="2.4" filter="url(#ls-shadow)" />

                <g opacity={progress(t, 84.3, 0.35)} transform={`scale(${pMax.toFixed(3)})`}>
                  <text x="-185" y="-82" textAnchor="start" fill="#047857" fontSize="22" fontWeight="700">বৃহত্তম সংখ্যা</text>
                  <text x="185" y="-80" textAnchor="end" fill="#065f46" fontSize="38" fontWeight="800">৩ ২ ১ ০</text>
                </g>

                <g opacity={progress(t, 87.8, 0.35)} transform={`scale(${pMin.toFixed(3)})`}>
                  <text x="-185" y="-14" textAnchor="start" fill="#5b21b6" fontSize="22" fontWeight="700">ক্ষুদ্রতম সংখ্যা</text>
                  <text x="-20" y="-12" textAnchor="middle" fill="#71717a" fontSize="32" fontWeight="800">−</text>
                  <text x="185" y="-12" textAnchor="end" fill="#4c1d95" fontSize="38" fontWeight="800">১ ০ ২ ৩</text>
                </g>

                <line x1="-200" y1="22" x2="200" y2="22" stroke="#18181b" strokeWidth="3" strokeLinecap="round" opacity={progress(t, 89.5, 0.4)} />

                <g opacity={progress(t, 91.3, 0.35)} transform={`translate(0 92) scale(${pAns.toFixed(3)})`}>
                  <rect x="-205" y="-44" width="410" height="82" rx="18" fill="#ecfdf5" stroke="#059669" strokeWidth="2.6" />
                  <text x="-165" y="8" textAnchor="start" fill="#047857" fontSize="22" fontWeight="800">পার্থক্য</text>
                  <text x="165" y="14" textAnchor="end" fill="#065f46" fontSize="42" fontWeight="800">২ ১ ৮ ৭</text>
                </g>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 6 (96.0s - end): ৩ অঙ্কের ক্ষুদ্রতম (১০০) ও বৃহত্তম (৯৯৯) */}
      <SwipeScene state={sThreeDigit}>
        {(() => {
          const pLeft = easeOutBack(progress(t, 97.2, 0.7))
          const pRight = easeOutBack(progress(t, 104.2, 0.7))
          const pFoot = easeOutBack(progress(t, 108.5, 0.7))
          return (
            <>
              <text x="480" y="72" textAnchor="middle" fill="#18181b" fontSize="30" fontWeight="800">৩ অঙ্কের ক্ষুদ্রতম ও বৃহত্তম সংখ্যা</text>

              <g transform={`translate(280 264) scale(${pLeft.toFixed(3)})`} opacity={progress(t, 97.0, 0.3)}>
                <rect x="-175" y="-128" width="350" height="256" rx="24" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2.6" filter="url(#ls-shadow)" />
                <text x="0" y="-78" textAnchor="middle" fill="#4c1d95" fontSize="22" fontWeight="800">৩ অঙ্কের ক্ষুদ্রতম সংখ্যা</text>
                <text x="0" y="-34" textAnchor="middle" fill="#dc2626" fontSize="22" fontWeight="700" textDecoration="line-through">০০১ নয়</text>
                <text x="0" y="42" textAnchor="middle" fill="#4c1d95" fontSize="64" fontWeight="800">১০০</text>
                <text x="0" y="92" textAnchor="middle" fill="#52525b" fontSize="16" fontWeight="700">১ এর পরে দুটি ০</text>
              </g>

              <g transform={`translate(680 264) scale(${pRight.toFixed(3)})`} opacity={progress(t, 104.0, 0.3)}>
                <rect x="-175" y="-128" width="350" height="256" rx="24" fill="#ecfdf5" stroke="#059669" strokeWidth="2.6" filter="url(#ls-shadow)" />
                <text x="0" y="-78" textAnchor="middle" fill="#065f46" fontSize="22" fontWeight="800">৩ অঙ্কের বৃহত্তম সংখ্যা</text>
                <text x="0" y="-34" textAnchor="middle" fill="#047857" fontSize="18" fontWeight="700">সবচেয়ে বড় অঙ্ক ৯ দিয়ে</text>
                <text x="0" y="42" textAnchor="middle" fill="#065f46" fontSize="64" fontWeight="800">৯৯৯</text>
                <text x="0" y="92" textAnchor="middle" fill="#52525b" fontSize="16" fontWeight="700">তিনটি ৯ পরপর</text>
              </g>

              <g transform={`translate(480 456) scale(${pFoot.toFixed(3)})`} opacity={progress(t, 108.3, 0.35)}>
                <rect x="-335" y="-28" width="670" height="56" rx="16" fill="#18181b" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#FAF8F4" fontSize="18.5" fontWeight="700">মনে রাখো: ক্ষুদ্রতম সংখ্যার শুরুতে কখনোই ০ বসবে না</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>
    </svg>
  )
}

/* ============================================================================
   VIDEO 4: মৌলিক ও সহ-মৌলিক সংখ্যা (04-prime-numbers.wav, 141.5s)
   ============================================================================ */
const PRIMES_100 = new Set([
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97,
])
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']
function toBn(n: number) {
  return String(n)
    .split('')
    .map(ch => BN_DIGITS[Number(ch)] ?? ch)
    .join('')
}

export function PrimeNumbersWorld({ t }: { t: number }) {
  const sDef = swipeState(t, 0, 15.5, true, false)
  const sThreeRules = swipeState(t, 15.5, 39.0)
  const sGrid100 = swipeState(t, 39.0, 77.0)
  const sCode200 = swipeState(t, 77.0, 89.0)
  const sRangeTrap = swipeState(t, 89.0, 110.0)
  const sCoprime = swipeState(t, 110.0, 150.0, false, true)

  return (
    <svg
      className="mgCanvasSvg"
      viewBox="0 0 960 540"
      role="img"
      aria-label="মৌলিক ও সহ-মৌলিক সংখ্যা মোশন গ্রাফিক্স"
    >
      <PaperBackdrop idPrefix="pr" t={t} />

      {/* SCENE 1 (0 - 15.5s): মৌলিক সংখ্যার সংজ্ঞা (ঠিক ২টি গুণনীয়ক) */}
      <SwipeScene state={sDef}>
        {(() => {
          const pTitle = easeOutBack(progress(t, 0.5, 0.75))
          const pPrime = easeOutBack(progress(t, 4.2, 0.75))
          const pComp = easeOutBack(progress(t, 9.2, 0.75))
          return (
            <>
              <g transform={`translate(480 86) scale(${pTitle.toFixed(3)})`} opacity={progress(t, 0.3, 0.35)}>
                <rect x="-250" y="-34" width="500" height="68" rx="20" fill="#18181b" filter="url(#pr-shadow)" />
                <text x="0" y="10" textAnchor="middle" fill="#FAF8F4" fontSize="28" fontWeight="800">মৌলিক সংখ্যা (Prime Number)</text>
              </g>

              {/* Prime example: 7 */}
              <g transform={`translate(270 304) scale(${pPrime.toFixed(3)})`} opacity={progress(t, 4.0, 0.35)}>
                <rect x="-190" y="-142" width="380" height="284" rx="24" fill="#ecfdf5" stroke="#059669" strokeWidth="2.8" filter="url(#pr-shadow)" />
                <text x="0" y="-92" textAnchor="middle" fill="#065f46" fontSize="22" fontWeight="800">মৌলিক সংখ্যা: ৭</text>
                <text x="0" y="-16" textAnchor="middle" dominantBaseline="central" fill="#059669" fontSize="64" fontWeight="800">৭</text>
                <g transform="translate(0 46)">
                  <rect x="-120" y="-22" width="96" height="44" rx="12" fill="#059669" />
                  <text x="-72" y="0" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="22" fontWeight="800">১</text>
                  <rect x="24" y="-22" width="96" height="44" rx="12" fill="#059669" />
                  <text x="72" y="0" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="22" fontWeight="800">৭</text>
                </g>
                <text x="0" y="106" textAnchor="middle" fill="#047857" fontSize="16.5" fontWeight="800">গুণনীয়ক ঠিক ২টি (১ ও সংখ্যাটি নিজে)</text>
              </g>

              {/* Composite contrast: 6 */}
              <g transform={`translate(690 304) scale(${pComp.toFixed(3)})`} opacity={progress(t, 9.0, 0.35)}>
                <rect x="-190" y="-142" width="380" height="284" rx="24" fill="#ffffff" stroke="#d4d4d8" strokeWidth="2.4" filter="url(#pr-shadow)" />
                <text x="0" y="-92" textAnchor="middle" fill="#52525b" fontSize="22" fontWeight="800">যৌগিক সংখ্যা: ৬</text>
                <text x="0" y="-16" textAnchor="middle" dominantBaseline="central" fill="#71717a" fontSize="64" fontWeight="800">৬</text>
                <g transform="translate(0 46)">
                  {['১', '২', '৩', '৬'].map((f, i) => (
                    <g key={f} transform={`translate(${-114 + i * 76} 0)`}>
                      <rect x="-26" y="-22" width="52" height="44" rx="10" fill="#f4f4f5" stroke="#a1a1aa" strokeWidth="1.6" />
                      <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#3f3f46" fontSize="20" fontWeight="800">{f}</text>
                    </g>
                  ))}
                </g>
                <text x="0" y="106" textAnchor="middle" fill="#71717a" fontSize="16.5" fontWeight="700">গুণনীয়ক ৪টি (২টির বেশি)</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 2 (15.5 - 39.0s): মৌলিক সংখ্যার ৩টি জরুরি নিয়ম */}
      <SwipeScene state={sThreeRules}>
        {(() => {
          const p1 = easeOutBack(progress(t, 17.5, 0.7))
          const p2 = easeOutBack(progress(t, 23.8, 0.7))
          const p3 = easeOutBack(progress(t, 30.8, 0.7))
          const pulse2 = t >= 24 && t < 31 ? 1 + Math.sin(t * 5) * 0.05 : 1
          return (
            <>
              <text x="480" y="70" textAnchor="middle" fill="#18181b" fontSize="30" fontWeight="800">মৌলিক সংখ্যার ৩টি জরুরি কথা</text>

              <g transform={`translate(185 292) scale(${p1.toFixed(3)})`} opacity={progress(t, 17.3, 0.3)}>
                <rect x="-132" y="-145" width="264" height="290" rx="24" fill="#ffffff" stroke="#2563eb" strokeWidth="2.6" filter="url(#pr-shadow)" />
                <text x="0" y="-96" textAnchor="middle" fill="#1d4ed8" fontSize="21" fontWeight="800">১. শুরু ২ থেকে</text>
                <text x="0" y="-28" textAnchor="middle" fill="#dc2626" fontSize="22" fontWeight="700" textDecoration="line-through">−২, −৩, −৫</text>
                <text x="0" y="34" textAnchor="middle" fill="#1d4ed8" fontSize="30" fontWeight="800">২, ৩, ৫, ৭...</text>
                <text x="0" y="98" textAnchor="middle" fill="#52525b" fontSize="16" fontWeight="700">ঋণাত্মক সংখ্যা মৌলিক নয়</text>
              </g>

              <g transform={`translate(480 292) scale(${(p2 * pulse2).toFixed(3)})`} opacity={progress(t, 23.6, 0.3)}>
                <rect x="-136" y="-145" width="272" height="290" rx="24" fill="#ecfdf5" stroke="#059669" strokeWidth="2.8" filter="url(#pr-shadow)" />
                <text x="0" y="-96" textAnchor="middle" fill="#065f46" fontSize="21" fontWeight="800">২. একমাত্র জোড় মৌলিক</text>
                <circle cx="0" cy="4" r="52" fill="#059669" />
                <text x="0" y="24" textAnchor="middle" fill="#ffffff" fontSize="56" fontWeight="800">২</text>
                <text x="0" y="98" textAnchor="middle" fill="#047857" fontSize="16" fontWeight="700">আর কোনো জোড় সংখ্যা মৌলিক নয়</text>
              </g>

              <g transform={`translate(775 292) scale(${p3.toFixed(3)})`} opacity={progress(t, 30.6, 0.3)}>
                <rect x="-132" y="-145" width="264" height="290" rx="24" fill="#fffbeb" stroke="#d97706" strokeWidth="2.6" filter="url(#pr-shadow)" />
                <text x="0" y="-96" textAnchor="middle" fill="#92400e" fontSize="21" fontWeight="800">৩. সংখ্যা ১-এর অবস্থান</text>
                <text x="0" y="10" textAnchor="middle" fill="#d97706" fontSize="64" fontWeight="800">১</text>
                <text x="0" y="64" textAnchor="middle" fill="#92400e" fontSize="18" fontWeight="800">মৌলিকও নয়, যৌগিকও নয়</text>
                <text x="0" y="102" textAnchor="middle" fill="#78350f" fontSize="15" fontWeight="700">কারণ গুণনীয়ক মাত্র ১টি</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 3 (39.0 - 77.0s): ১ থেকে ১০০ পর্যন্ত ২৫টি মৌলিক সংখ্যার ছক ও মোবাইল কোড */}
      <SwipeScene state={sGrid100}>
        {(() => {
          const pCode = easeOutBack(progress(t, 50.0, 0.7))
          const activeRow =
            t >= 71.0 ? 9 : t >= 67.5 ? 2 : t >= 63.0 ? 1 : t >= 57.0 ? 0 : -1
          const decadeCounts = [
            { range: '১ থেকে ১০', count: '৪', nums: '২, ৩, ৫, ৭', row: 0 },
            { range: '১১ থেকে ২০', count: '৪', nums: '১১, ১৩, ১৭, ১৯', row: 1 },
            { range: '২১ থেকে ৩০', count: '২', nums: '২৩, ২৯', row: 2 },
            { range: '৯১ থেকে ১০০', count: '১', nums: '৯৭', row: 9 },
          ]
          return (
            <>
              <text x="480" y="48" textAnchor="middle" fill="#18181b" fontSize="26" fontWeight="800">১ থেকে ১০০ পর্যন্ত মোট ২৫টি মৌলিক সংখ্যা</text>

              {/* Left: 10x10 Prime Grid */}
              <g transform="translate(52 74)">
                <rect x="-12" y="-10" width="444" height="432" rx="18" fill="#ffffff" stroke="#e4dfd4" strokeWidth="2" filter="url(#pr-shadow)" />
                {Array.from({ length: 100 }, (_, idx) => {
                  const n = idx + 1
                  const row = Math.floor(idx / 10)
                  const col = idx % 10
                  const isPrime = PRIMES_100.has(n)
                  const reveal = progress(t, 40.0 + row * 0.35, 0.4)
                  const isRowFocus = activeRow === row
                  const fill = isPrime
                    ? isRowFocus
                      ? '#6d28d9'
                      : '#059669'
                    : isRowFocus
                      ? '#f5f3ff'
                      : '#f4f4f5'
                  const textFill = isPrime ? '#ffffff' : '#71717a'
                  return (
                    <g key={n} transform={`translate(${col * 42} ${row * 41})`} opacity={reveal}>
                      <rect width="38" height="36" rx="7" fill={fill} />
                      <text x="19" y="23" textAnchor="middle" fill={textFill} fontSize="13.5" fontWeight={isPrime ? '800' : '600'}>
                        {toBn(n)}
                      </text>
                    </g>
                  )
                })}
              </g>

              {/* Right: Mobile Code & Active Decade Breakdown */}
              <g transform={`translate(716 146) scale(${pCode.toFixed(3)})`} opacity={progress(t, 49.8, 0.35)}>
                <rect x="-195" y="-66" width="390" height="132" rx="22" fill="#18181b" filter="url(#pr-shadow)" />
                <text x="0" y="-26" textAnchor="middle" fill="#c4b5fd" fontSize="17" fontWeight="700">মনে রাখার ১০ অঙ্কের মোবাইল কোড</text>
                <text x="0" y="28" textAnchor="middle" fill="#FAF8F4" fontSize="38" fontWeight="800" letterSpacing="2">৪৪২২ · ৩২২৩ · ২১</text>
              </g>

              <g transform="translate(522 238)">
                {decadeCounts.map((item, i) => {
                  const showAt = [57.0, 63.0, 67.5, 71.0][i]
                  const p = easeOutBack(progress(t, showAt, 0.6))
                  const focused = activeRow === item.row
                  return (
                    <g key={item.range} transform={`translate(0 ${i * 64}) scale(${p.toFixed(3)})`} opacity={progress(t, showAt, 0.3)}>
                      <rect
                        width="394"
                        height="52"
                        rx="14"
                        fill={focused ? '#f5f3ff' : '#ffffff'}
                        stroke={focused ? '#6d28d9' : '#e4dfd4'}
                        strokeWidth={focused ? '2.4' : '1.6'}
                      />
                      <text x="14" y="26" dominantBaseline="central" fill="#4c1d95" fontSize="15" fontWeight="800">{item.range}</text>
                      <text x="142" y="26" dominantBaseline="central" fill="#18181b" fontSize="16.5" fontWeight="700">{item.nums}</text>
                      <rect x="334" y="10" width="48" height="32" rx="10" fill={focused ? '#6d28d9' : '#059669'} />
                      <text x="358" y="26" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="15.5" fontWeight="800">{item.count}টি</text>
                    </g>
                  )
                })}
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 4 (77.0 - 89.0s): ১০১ থেকে ২০০ পর্যন্ত ২১টি মৌলিক সংখ্যা */}
      <SwipeScene state={sCode200}>
        {(() => {
          const groups = [
            { digits: '৪ ১ ১ ৩', range: '১০১ থেকে ১৪০', color: '#6d28d9', bg: '#f5f3ff', x: 220, at: 79.0 },
            { digits: '১ ২ ২ ২', range: '১৪১ থেকে ১৮০', color: '#2563eb', bg: '#eff6ff', x: 500, at: 81.2 },
            { digits: '১ ৪', range: '১৮১ থেকে ২০০', color: '#059669', bg: '#ecfdf5', x: 760, at: 83.2 },
          ]
          return (
            <>
              <text x="480" y="88" textAnchor="middle" fill="#18181b" fontSize="30" fontWeight="800">১০১ থেকে ২০০: মোট ২১টি মৌলিক সংখ্যা</text>
              <text x="480" y="128" textAnchor="middle" fill="#52525b" fontSize="19" fontWeight="700">একইভাবে ১০ ঘরের সহজ মোবাইল কোড</text>

              {groups.map(g => {
                const p = easeOutBack(progress(t, g.at, 0.7))
                return (
                  <g key={g.range} transform={`translate(${g.x} 288) scale(${p.toFixed(3)})`} opacity={progress(t, g.at, 0.3)}>
                    <rect x="-118" y="-92" width="236" height="184" rx="24" fill={g.bg} stroke={g.color} strokeWidth="2.8" filter="url(#pr-shadow)" />
                    <text x="0" y="12" textAnchor="middle" fill={g.color} fontSize="42" fontWeight="800">{g.digits}</text>
                    <text x="0" y="64" textAnchor="middle" fill="#52525b" fontSize="16" fontWeight="700">{g.range}</text>
                  </g>
                )
              })}

              <g transform="translate(480 444)" opacity={progress(t, 84.5, 0.5)}>
                <rect x="-260" y="-28" width="520" height="56" rx="16" fill="#18181b" />
                <text x="0" y="8" textAnchor="middle" fill="#FAF8F4" fontSize="22" fontWeight="800">কোড: ৪১১৩ · ১২২২ · ১৪ (মোট ২১টি)</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 5 (89.0 - 110.0s): পরীক্ষার সূক্ষ্ম সতর্কতা: পর্যন্ত বনাম মধ্যে */}
      <SwipeScene state={sRangeTrap}>
        {(() => {
          const nums = [5, 6, 7, 8, 9, 10, 11]
          const pTop = easeOutBack(progress(t, 91.5, 0.7))
          const pBot = easeOutBack(progress(t, 100.5, 0.7))
          return (
            <>
              <text x="480" y="62" textAnchor="middle" fill="#991b1b" fontSize="28" fontWeight="800">পরীক্ষার সূক্ষ্ম সতর্কতা: "পর্যন্ত" বনাম "মধ্যে"</text>

              {/* Top card: ৫ থেকে ১১ পর্যন্ত */}
              <g transform={`translate(480 186) scale(${pTop.toFixed(3)})`} opacity={progress(t, 91.3, 0.35)}>
                <rect x="-390" y="-80" width="780" height="160" rx="22" fill="#ecfdf5" stroke="#059669" strokeWidth="2.6" filter="url(#pr-shadow)" />
                <text x="-350" y="-36" fill="#065f46" fontSize="22" fontWeight="800">"৫ থেকে ১১ পর্যন্ত" (৫ ও ১১ সহ)</text>
                <rect x="240" y="-60" width="120" height="38" rx="12" fill="#059669" />
                <text x="300" y="-35" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="800">মোট ৩টি</text>
                {nums.map((n, i) => {
                  const isPrime = n === 5 || n === 7 || n === 11
                  return (
                    <g key={n} transform={`translate(${-270 + i * 90} 26)`}>
                      <circle r="28" fill={isPrime ? '#059669' : '#ffffff'} stroke={isPrime ? '#065f46' : '#d4d4d8'} strokeWidth="2" />
                      <text y="0" textAnchor="middle" dominantBaseline="central" fill={isPrime ? '#ffffff' : '#71717a'} fontSize="22" fontWeight="800">{toBn(n)}</text>
                    </g>
                  )
                })}
              </g>

              {/* Bottom card: ৫ থেকে ১১ এর মধ্যে */}
              <g transform={`translate(480 392) scale(${pBot.toFixed(3)})`} opacity={progress(t, 100.3, 0.35)}>
                <rect x="-390" y="-80" width="780" height="160" rx="22" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2.6" filter="url(#pr-shadow)" />
                <text x="-350" y="-36" fill="#4c1d95" fontSize="22" fontWeight="800">"৫ থেকে ১১ এর মধ্যে" (৫ ও ১১ বাদ)</text>
                <rect x="240" y="-60" width="120" height="38" rx="12" fill="#6d28d9" />
                <text x="300" y="-35" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="800">মোট ১টি</text>
                {nums.map((n, i) => {
                  const isEndpoint = n === 5 || n === 11
                  const isOnlySeven = n === 7
                  return (
                    <g key={n} transform={`translate(${-270 + i * 90} 26)`} opacity={isEndpoint ? 0.38 : 1}>
                      <circle r="28" fill={isOnlySeven ? '#6d28d9' : '#ffffff'} stroke={isOnlySeven ? '#4c1d95' : '#d4d4d8'} strokeWidth="2" />
                      <text y="0" textAnchor="middle" dominantBaseline="central" fill={isOnlySeven ? '#ffffff' : '#71717a'} fontSize="22" fontWeight="800">{toBn(n)}</text>
                    </g>
                  )
                })}
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 6 (110.0s - end): সহ-মৌলিক সংখ্যা (Co-prime) */}
      <SwipeScene state={sCoprime}>
        {(() => {
          const pHead = easeOutBack(progress(t, 111.0, 0.7))
          const pYes = easeOutBack(progress(t, 121.0, 0.75))
          const pNo = easeOutBack(progress(t, 133.5, 0.75))
          return (
            <>
              <g transform={`translate(480 74) scale(${pHead.toFixed(3)})`} opacity={progress(t, 110.8, 0.35)}>
                <rect x="-345" y="-32" width="690" height="64" rx="18" fill="#18181b" filter="url(#pr-shadow)" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#FAF8F4" fontSize="22" fontWeight="800">সহ-মৌলিক (Co-prime): দুটি সংখ্যার গ.সা.গু = ১</text>
              </g>

              {/* Left: (12, 17) Co-prime */}
              <g transform={`translate(260 310) scale(${pYes.toFixed(3)})`} opacity={progress(t, 120.8, 0.35)}>
                <rect x="-198" y="-156" width="396" height="312" rx="24" fill="#ecfdf5" stroke="#059669" strokeWidth="2.8" filter="url(#pr-shadow)" />
                <text x="0" y="-104" textAnchor="middle" fill="#065f46" fontSize="34" fontWeight="800">(১২, ১৭)</text>
                <text x="0" y="-52" textAnchor="middle" fill="#3f3f46" fontSize="16.5" fontWeight="700">১২ এর গুণনীয়ক: ১, ২, ৩, ৪, ৬, ১২</text>
                <text x="0" y="-18" textAnchor="middle" fill="#3f3f46" fontSize="16.5" fontWeight="700">১৭ এর গুণনীয়ক: ১, ১৭</text>
                <rect x="-132" y="16" width="264" height="52" rx="14" fill="#059669" />
                <text x="0" y="42" textAnchor="middle" dominantBaseline="central" fill="#ffffff" fontSize="19.5" fontWeight="800">গ.সা.গু = ১ · সহ-মৌলিক</text>
                <text x="0" y="112" textAnchor="middle" fill="#047857" fontSize="15.5" fontWeight="700">১২ মৌলিক না হলেও এরা সহ-মৌলিক</text>
              </g>

              {/* Right: (4, 6) Not co-prime */}
              <g transform={`translate(700 310) scale(${pNo.toFixed(3)})`} opacity={progress(t, 133.3, 0.35)}>
                <rect x="-198" y="-156" width="396" height="312" rx="24" fill="#fef2f2" stroke="#dc2626" strokeWidth="2.8" filter="url(#pr-shadow)" />
                <text x="0" y="-104" textAnchor="middle" fill="#991b1b" fontSize="34" fontWeight="800">(৪, ৬)</text>
                <text x="0" y="-52" textAnchor="middle" fill="#3f3f46" fontSize="16.5" fontWeight="700">৪ এর গুণনীয়ক: ১, ২, ৪</text>
                <text x="0" y="-18" textAnchor="middle" fill="#3f3f46" fontSize="16.5" fontWeight="700">৬ এর গুণনীয়ক: ১, ২, ৩, ৬</text>
                <rect x="-132" y="16" width="264" height="52" rx="14" fill="#dc2626" />
                <text x="0" y="42" textAnchor="middle" dominantBaseline="central" fill="#ffffff" fontSize="19.5" fontWeight="800">সাধারণ ভাগ যায় ২ দিয়ে</text>
                <text x="0" y="112" textAnchor="middle" fill="#991b1b" fontSize="15.5" fontWeight="700">গ.সা.গু = ২, তাই সহ-মৌলিক নয়</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>
    </svg>
  )
}

/* ============================================================================
   VIDEO 5: জোড় ও বিজোড় সংখ্যার নিয়ম (05-even-odd-rules.wav, 123.8s)
   ============================================================================ */
export function EvenOddRulesWorld({ t }: { t: number }) {
  const sIntro = swipeState(t, 0, 15.0, true, false)
  const sAlgebra = swipeState(t, 15.0, 40.0)
  const sAddSub = swipeState(t, 40.0, 59.0)
  const sMult = swipeState(t, 59.0, 86.0)
  const sBcsTrick = swipeState(t, 86.0, 132.0, false, true)

  return (
    <svg
      className="mgCanvasSvg"
      viewBox="0 0 960 540"
      role="img"
      aria-label="জোড় ও বিজোড় সংখ্যার নিয়ম মোশন গ্রাফিক্স"
    >
      <PaperBackdrop idPrefix="eo" t={t} />

      {/* SCENE 1 (0 - 15.0s): সূচনা */}
      <SwipeScene state={sIntro}>
        {(() => {
          const pTitle = easeOutBack(progress(t, 0.7, 0.8))
          const vars = ['x', 'y', 'm']
          return (
            <>
              <g transform={`translate(480 124) scale(${pTitle.toFixed(3)})`} opacity={progress(t, 0.5, 0.35)}>
                <rect x="-260" y="-38" width="520" height="76" rx="22" fill="#18181b" filter="url(#eo-shadow)" />
                <text x="0" y="10" textAnchor="middle" fill="#FAF8F4" fontSize="30" fontWeight="800">জোড় ও বিজোড় সংখ্যার নিয়ম</text>
              </g>

              {vars.map((v, i) => {
                const p = easeOutBack(progress(t, 2.4 + i * 0.35, 0.65))
                const bob = Math.sin(t * 2.5 + i) * 6
                return (
                  <g key={v} transform={`translate(${300 + i * 180} ${(296 + bob).toFixed(1)}) scale(${p.toFixed(3)})`} opacity={progress(t, 2.2 + i * 0.35, 0.3)}>
                    <rect x="-56" y="-56" width="112" height="112" rx="26" fill="#ffffff" stroke="#6d28d9" strokeWidth="2.6" filter="url(#eo-shadow)" />
                    <text x="0" y="16" textAnchor="middle" fill="#4c1d95" fontSize="48" fontWeight="800" fontStyle="italic">{v}</text>
                    <circle cx="44" cy="-44" r="18" fill="#d97706" />
                    <text x="44" y="-38" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="800">?</text>
                  </g>
                )
              })}

              <g transform="translate(480 434)" opacity={progress(t, 7.5, 0.6)}>
                <rect x="-260" y="-26" width="520" height="52" rx="16" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="1.8" />
                <text x="0" y="7" textAnchor="middle" fill="#4c1d95" fontSize="19" fontWeight="700">মুখস্থ নয়, সহজ যুক্তি ও দ্রুত মান ধরার কৌশল</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 2 (15.0 - 40.0s): x, y বনাম 2x (জোড়) ও 2x+1 (বিজোড়) */}
      <SwipeScene state={sAlgebra}>
        {(() => {
          const pTop = easeOutBack(progress(t, 16.0, 0.7))
          const pEven = easeOutBack(progress(t, 24.5, 0.75))
          const pOdd = easeOutBack(progress(t, 34.2, 0.75))
          return (
            <>
              <g transform={`translate(480 86) scale(${pTop.toFixed(3)})`} opacity={progress(t, 15.8, 0.35)}>
                <rect x="-320" y="-32" width="640" height="64" rx="18" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
                <text x="0" y="8" textAnchor="middle" fill="#92400e" fontSize="22" fontWeight="800">শুধু x, y বা m দেখে জোড় না বিজোড় বলা যায় না</text>
              </g>

              <g transform={`translate(275 312) scale(${pEven.toFixed(3)})`} opacity={progress(t, 24.3, 0.35)}>
                <rect x="-180" y="-142" width="360" height="284" rx="24" fill="#ecfdf5" stroke="#059669" strokeWidth="2.8" filter="url(#eo-shadow)" />
                <text x="0" y="-88" textAnchor="middle" fill="#065f46" fontSize="20" fontWeight="800">২ দিয়ে গুণ করলে</text>
                <text x="0" y="-2" textAnchor="middle" fill="#059669" fontSize="64" fontWeight="800">2x</text>
                <rect x="-112" y="34" width="224" height="48" rx="14" fill="#059669" />
                <text x="0" y="65" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="800">সর্বদা জোড় সংখ্যা</text>
                <text x="0" y="114" textAnchor="middle" fill="#047857" fontSize="16" fontWeight="700">২ দিয়ে নিঃশেষে বিভাজ্য</text>
              </g>

              <g transform={`translate(685 312) scale(${pOdd.toFixed(3)})`} opacity={progress(t, 34.0, 0.35)}>
                <rect x="-180" y="-142" width="360" height="284" rx="24" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2.8" filter="url(#eo-shadow)" />
                <text x="0" y="-88" textAnchor="middle" fill="#4c1d95" fontSize="20" fontWeight="800">তার সাথে ১ যোগ বা বিয়োগ</text>
                <text x="0" y="-2" textAnchor="middle" fill="#6d28d9" fontSize="58" fontWeight="800">2x + 1</text>
                <rect x="-116" y="34" width="232" height="48" rx="14" fill="#6d28d9" />
                <text x="0" y="65" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="800">সর্বদা বিজোড় সংখ্যা</text>
                <text x="0" y="114" textAnchor="middle" fill="#5b21b6" fontSize="16" fontWeight="700">2x − 1 হলেও সর্বদা বিজোড়</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 3 (40.0 - 59.0s): যোগ ও বিয়োগের নিয়ম */}
      <SwipeScene state={sAddSub}>
        {(() => {
          const rows = [
            { lhs: 'জোড় ± জোড়', rhs: 'জোড়', ex: '৪ + ২ = ৬', color: '#059669', bg: '#ecfdf5', at: 42.5 },
            { lhs: 'বিজোড় ± বিজোড়', rhs: 'জোড়', ex: '৩ + ৫ = ৮', color: '#2563eb', bg: '#eff6ff', at: 47.5 },
            { lhs: 'জোড় ± বিজোড়', rhs: 'বিজোড়', ex: '৪ + ৩ = ৭', color: '#6d28d9', bg: '#f5f3ff', at: 54.5 },
          ]
          return (
            <>
              <text x="480" y="72" textAnchor="middle" fill="#18181b" fontSize="30" fontWeight="800">যোগ ও বিয়োগের সহজ নিয়ম</text>

              {rows.map((r, i) => {
                const p = easeOutBack(progress(t, r.at, 0.7))
                const exShow = progress(t, r.at + 2.5, 0.45)
                return (
                  <g key={r.lhs} transform={`translate(480 ${168 + i * 124}) scale(${p.toFixed(3)})`} opacity={progress(t, r.at, 0.3)}>
                    <rect x="-380" y="-44" width="760" height="88" rx="22" fill={r.bg} stroke={r.color} strokeWidth="2.6" filter="url(#eo-shadow)" />
                    <text x="-336" y="10" fill="#18181b" fontSize="26" fontWeight="800">{r.lhs}</text>
                    <text x="-30" y="10" textAnchor="middle" fill="#71717a" fontSize="28" fontWeight="800">=</text>
                    <rect x="20" y="-26" width="136" height="52" rx="14" fill={r.color} />
                    <text x="88" y="8" textAnchor="middle" fill="#ffffff" fontSize="24" fontWeight="800">{r.rhs}</text>
                    <g opacity={exShow}>
                      <rect x="190" y="-24" width="160" height="48" rx="12" fill="#ffffff" stroke={r.color} strokeWidth="1.6" />
                      <text x="270" y="8" textAnchor="middle" fill={r.color} fontSize="22" fontWeight="800">{r.ex}</text>
                    </g>
                  </g>
                )
              })}
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 4 (59.0 - 86.0s): গুণের নিয়ম ও ৫টি পূর্ণসংখ্যার গুণফল */}
      <SwipeScene state={sMult}>
        {(() => {
          const pOddMult = easeOutBack(progress(t, 60.5, 0.7))
          const pEvenMult = easeOutBack(progress(t, 67.0, 0.7))
          const pFive = easeOutBack(progress(t, 74.0, 0.7))
          return (
            <>
              <text x="480" y="62" textAnchor="middle" fill="#18181b" fontSize="28" fontWeight="800">গুণের নিয়ম ও পরীক্ষার গুরুত্বপূর্ণ প্রশ্ন</text>

              <g transform={`translate(275 186) scale(${pOddMult.toFixed(3)})`} opacity={progress(t, 60.3, 0.3)}>
                <rect x="-185" y="-82" width="370" height="164" rx="22" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2.6" filter="url(#eo-shadow)" />
                <text x="0" y="-32" textAnchor="middle" fill="#4c1d95" fontSize="23" fontWeight="800">বিজোড় × বিজোড় = বিজোড়</text>
                <rect x="-95" y="4" width="190" height="48" rx="14" fill="#6d28d9" />
                <text x="0" y="36" textAnchor="middle" fill="#ffffff" fontSize="24" fontWeight="800">৩ × ৫ = ১৫</text>
              </g>

              <g transform={`translate(685 186) scale(${pEvenMult.toFixed(3)})`} opacity={progress(t, 66.8, 0.3)}>
                <rect x="-185" y="-82" width="370" height="164" rx="22" fill="#ecfdf5" stroke="#059669" strokeWidth="2.6" filter="url(#eo-shadow)" />
                <text x="0" y="-32" textAnchor="middle" fill="#065f46" fontSize="23" fontWeight="800">যেকোনো × জোড় = জোড়</text>
                <rect x="-125" y="4" width="250" height="48" rx="14" fill="#059669" />
                <text x="0" y="36" textAnchor="middle" fill="#ffffff" fontSize="20" fontWeight="800">একটিও জোড় হলেই ফল জোড়</text>
              </g>

              {/* 5 integers product = odd */}
              <g transform={`translate(480 390) scale(${pFive.toFixed(3)})`} opacity={progress(t, 73.8, 0.35)}>
                <rect x="-390" y="-92" width="780" height="184" rx="24" fill="#ffffff" stroke="#6d28d9" strokeWidth="2.6" filter="url(#eo-shadow)" />
                <text x="0" y="-48" textAnchor="middle" fill="#4c1d95" fontSize="19.5" fontWeight="800">৫টি পূর্ণসংখ্যার গুণফল বিজোড় হতে হলে প্রতিটিই বিজোড় হতে হবে</text>

                {[0, 1, 2, 3, 4].map(i => {
                  const pSlot = easeOutBack(progress(t, 76.2 + i * 0.45, 0.5))
                  const x = -326 + i * 116
                  return (
                    <g key={i} transform={`translate(${x} 22) scale(${pSlot.toFixed(3)})`}>
                      <rect x="-41" y="-26" width="82" height="52" rx="12" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2" />
                      <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#4c1d95" fontSize="17.5" fontWeight="800">বিজোড়</text>
                      {i < 4 && <text x="58" y="0" textAnchor="middle" dominantBaseline="central" fill="#71717a" fontSize="22" fontWeight="800">×</text>}
                    </g>
                  )
                })}

                <text x="218" y="22" textAnchor="middle" dominantBaseline="central" fill="#18181b" fontSize="26" fontWeight="800">=</text>
                <rect x="246" y="-4" width="110" height="52" rx="12" fill="#6d28d9" />
                <text x="301" y="22" textAnchor="middle" dominantBaseline="central" fill="#ffffff" fontSize="18.5" fontWeight="800">বিজোড়</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>

      {/* SCENE 5 (86.0s - end): ৩৫তম বিসিএস দ্রুত কৌশল (x = 3, y = 1) */}
      <SwipeScene state={sBcsTrick}>
        {(() => {
          const pQ = easeOutBack(progress(t, 87.2, 0.7))
          const pSub = easeOutBack(progress(t, 99.5, 0.75))
          const pOpt1 = easeOutBack(progress(t, 105.0, 0.65))
          const pOpt2 = easeOutBack(progress(t, 109.5, 0.65))
          const pOpt3 = easeOutBack(progress(t, 113.5, 0.75))
          const pulseWin = t >= 114.5 ? 1 + Math.sin(t * 4.5) * 0.035 : 1
          return (
            <>
              <g transform={`translate(480 68) scale(${pQ.toFixed(3)})`} opacity={progress(t, 87.0, 0.3)}>
                <rect x="-380" y="-30" width="760" height="60" rx="18" fill="#18181b" filter="url(#eo-shadow)" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#FAF8F4" fontSize="20.5" fontWeight="800">৩৫তম বিসিএস: x এবং y উভয়ই বিজোড় হলে কোনটি জোড়?</text>
              </g>

              <g transform={`translate(480 148) scale(${pSub.toFixed(3)})`} opacity={progress(t, 99.3, 0.35)}>
                <rect x="-225" y="-28" width="450" height="56" rx="28" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="2.4" />
                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="#4c1d95" fontSize="22" fontWeight="800">ছোট মান ধরি:  x = 3  এবং  y = 1</text>
              </g>

              {/* Option 1: xy */}
              <g transform={`translate(185 338) scale(${pOpt1.toFixed(3)})`} opacity={progress(t, 104.8, 0.3)}>
                <rect x="-132" y="-116" width="264" height="232" rx="22" fill="#ffffff" stroke="#e4dfd4" strokeWidth="2.2" filter="url(#eo-shadow)" />
                <text x="0" y="-62" textAnchor="middle" dominantBaseline="central" fill="#52525b" fontSize="28" fontWeight="800">xy</text>
                <text x="0" y="-6" textAnchor="middle" dominantBaseline="central" fill="#18181b" fontSize="29" fontWeight="800">3 × 1 = 3</text>
                <rect x="-88" y="34" width="176" height="46" rx="13" fill="#fee2e2" />
                <text x="0" y="57" textAnchor="middle" dominantBaseline="central" fill="#dc2626" fontSize="19.5" fontWeight="800">বিজোড় (বাদ)</text>
              </g>

              {/* Option 2: x + y + 1 */}
              <g transform={`translate(480 338) scale(${pOpt2.toFixed(3)})`} opacity={progress(t, 109.3, 0.3)}>
                <rect x="-132" y="-116" width="264" height="232" rx="22" fill="#ffffff" stroke="#e4dfd4" strokeWidth="2.2" filter="url(#eo-shadow)" />
                <text x="0" y="-62" textAnchor="middle" dominantBaseline="central" fill="#52525b" fontSize="28" fontWeight="800">x + y + 1</text>
                <text x="0" y="-6" textAnchor="middle" dominantBaseline="central" fill="#18181b" fontSize="25" fontWeight="800">3 + 1 + 1 = 5</text>
                <rect x="-88" y="34" width="176" height="46" rx="13" fill="#fee2e2" />
                <text x="0" y="57" textAnchor="middle" dominantBaseline="central" fill="#dc2626" fontSize="19.5" fontWeight="800">বিজোড় (বাদ)</text>
              </g>

              {/* Option 3: x + y (Winner) */}
              <g transform={`translate(775 338) scale(${(pOpt3 * pulseWin).toFixed(3)})`} opacity={progress(t, 113.3, 0.3)}>
                <rect x="-132" y="-116" width="264" height="232" rx="24" fill="#ecfdf5" stroke="#059669" strokeWidth="3.2" filter="url(#eo-shadow)" />
                <text x="0" y="-62" textAnchor="middle" dominantBaseline="central" fill="#065f46" fontSize="29" fontWeight="800">x + y</text>
                <text x="0" y="-6" textAnchor="middle" dominantBaseline="central" fill="#065f46" fontSize="30" fontWeight="800">3 + 1 = 4</text>
                <rect x="-98" y="34" width="196" height="46" rx="13" fill="#059669" />
                <text x="0" y="57" textAnchor="middle" dominantBaseline="central" fill="#ffffff" fontSize="19.5" fontWeight="800">জোড় (সঠিক উত্তর)</text>
              </g>
            </>
          )
        })()}
      </SwipeScene>
    </svg>
  )
}
