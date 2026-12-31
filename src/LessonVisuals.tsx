import type { ReactNode } from 'react'
import { MotionPlayer } from './MotionPlayer'
import type { LessonVisual, LessonVisualId } from './studyBook'

export function renderRichText(text: string): ReactNode {
  const parts = text.split(/(==[^=]+==|\*\*[^*]+\*\*)/g)
  if (parts.length === 1) return text
  return parts.map((part, index) => {
    if (part.startsWith('==') && part.endsWith('==')) {
      return <mark className="kwMark" key={index}>{part.slice(2, -2)}</mark>
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong className="kw" key={index}>{part.slice(2, -2)}</strong>
    }
    return part
  })
}

const PRIMES_100 = new Set([
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
  73, 79, 83, 89, 97,
])

const bnNumber = new Intl.NumberFormat('bn-BD')

function NumberClassificationDiagram() {
  return (
    <svg
      className="diagramSvg"
      viewBox="0 0 820 490"
      role="img"
      aria-label="বাস্তব ও জটিল সংখ্যার শ্রেণিবিন্যাস চিত্র"
    >
      <defs>
        <marker
          id="arrow-head"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#7c6c9c" />
        </marker>
      </defs>

      {/* Connector Lines */}
      <g fill="none" stroke="#8b7ba8" strokeWidth="1.8" strokeLinecap="round">
        {/* সংখ্যা -> বাস্তব, জটিল */}
        <path d="M 410 52 V 76 H 310 V 96" markerEnd="url(#arrow-head)" />
        <path d="M 410 76 H 680 V 96" markerEnd="url(#arrow-head)" />

        {/* বাস্তব -> মূলদ, অমূলদ */}
        <path d="M 310 138 V 162 H 215 V 182" markerEnd="url(#arrow-head)" />
        <path d="M 310 162 H 505 V 182" markerEnd="url(#arrow-head)" />

        {/* অমূলদ -> অসীম অনাবৃত */}
        <path d="M 505 224 V 264" markerEnd="url(#arrow-head)" />

        {/* মূলদ -> পূর্ণ, ভগ্নাংশ */}
        <path d="M 215 224 V 248 H 130 V 268" markerEnd="url(#arrow-head)" />
        <path d="M 215 248 H 355 V 268" markerEnd="url(#arrow-head)" />

        {/* পূর্ণ -> ধনাত্মক, শূন্য, ঋণাত্মক */}
        <path d="M 130 310 V 332 H 60 V 352" markerEnd="url(#arrow-head)" />
        <path d="M 130 332 V 352" markerEnd="url(#arrow-head)" />
        <path d="M 130 332 H 200 V 352" markerEnd="url(#arrow-head)" />

        {/* ধনাত্মক -> মৌলিক, এক, যৌগিক */}
        <path d="M 60 392 V 414 H 28 V 434" markerEnd="url(#arrow-head)" />
        <path d="M 60 414 H 88 V 434" markerEnd="url(#arrow-head)" />
        <path d="M 60 414 H 152 V 434" markerEnd="url(#arrow-head)" />

        {/* ভগ্নাংশ -> সাধারণ, দশমিক */}
        <path d="M 355 310 V 332 H 295 V 352" markerEnd="url(#arrow-head)" />
        <path d="M 355 332 H 445 V 352" markerEnd="url(#arrow-head)" />

        {/* সাধারণ -> প্রকৃত, অপ্রকৃত -> মিশ্র */}
        <path d="M 295 392 V 414 H 255 V 434" markerEnd="url(#arrow-head)" />
        <path d="M 295 414 H 335 V 434" markerEnd="url(#arrow-head)" />
        <path d="M 372 454 H 390" markerEnd="url(#arrow-head)" />

        {/* দশমিক -> সসীম, অসীম আবৃত */}
        <path d="M 445 392 V 414 H 472 V 434" markerEnd="url(#arrow-head)" />
        <path d="M 445 414 H 566 V 434" markerEnd="url(#arrow-head)" />
      </g>

      {/* Level 0: সংখ্যা */}
      <g>
        <rect x="342" y="10" width="136" height="42" rx="12" fill="#6442c6" />
        <text x="410" y="37" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="700">
          সংখ্যা
        </text>
      </g>

      {/* Level 1: বাস্তব সংখ্যা & জটিল সংখ্যা */}
      <g>
        <rect x="232" y="96" width="156" height="42" rx="11" fill="#24765f" />
        <text x="310" y="123" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="700">
          বাস্তব সংখ্যা
        </text>

        <rect x="572" y="96" width="216" height="94" rx="12" fill="#fdf2f6" stroke="#c96488" strokeWidth="1.6" />
        <text x="680" y="121" textAnchor="middle" fill="#8a2c4f" fontSize="15" fontWeight="700">
          জটিল সংখ্যা
        </text>
        <text x="680" y="144" textAnchor="middle" fill="#5e3a4b" fontSize="12.5">
          ঋণাত্মক সংখ্যার বর্গমূল
        </text>
        <text x="680" y="168" textAnchor="middle" fill="#8a2c4f" fontSize="14" fontWeight="700">
          √−1 = i,  5i + 2
        </text>
      </g>

      {/* Level 2: মূলদ & অমূলদ */}
      <g>
        <rect x="155" y="182" width="120" height="42" rx="10" fill="#e7f5f0" stroke="#24765f" strokeWidth="1.5" />
        <text x="215" y="208" textAnchor="middle" fill="#175241" fontSize="15" fontWeight="700">
          মূলদ (p/q)
        </text>

        <rect x="445" y="182" width="120" height="42" rx="10" fill="#fff5e6" stroke="#b97524" strokeWidth="1.5" />
        <text x="505" y="208" textAnchor="middle" fill="#7c4b11" fontSize="15" fontWeight="700">
          অমূলদ
        </text>

        <rect x="435" y="264" width="140" height="54" rx="10" fill="#fffaf2" stroke="#d49c52" strokeWidth="1.4" />
        <text x="505" y="287" textAnchor="middle" fill="#7c4b11" fontSize="13.5" fontWeight="700">
          অসীম অনাবৃত
        </text>
        <text x="505" y="306" textAnchor="middle" fill="#685f79" fontSize="12">
          যেমন: √২, √৩, π
        </text>
      </g>

      {/* Level 3: পূর্ণ & ভগ্নাংশ */}
      <g>
        <rect x="75" y="268" width="110" height="42" rx="10" fill="#f1ebff" stroke="#6442c6" strokeWidth="1.5" />
        <text x="130" y="294" textAnchor="middle" fill="#432697" fontSize="14.5" fontWeight="700">
          পূর্ণসংখ্যা
        </text>

        <rect x="298" y="268" width="114" height="42" rx="10" fill="#eaf3fb" stroke="#36758b" strokeWidth="1.5" />
        <text x="355" y="294" textAnchor="middle" fill="#1e4e60" fontSize="14.5" fontWeight="700">
          ভগ্নাংশ
        </text>
      </g>

      {/* Level 4: ধনাত্মক, শূন্য, ঋণাত্মক & সাধারণ, দশমিক */}
      <g>
        <rect x="22" y="352" width="76" height="40" rx="9" fill="#fff" stroke="#6442c6" strokeWidth="1.4" />
        <text x="60" y="377" textAnchor="middle" fill="#211936" fontSize="13" fontWeight="700">ধনাত্মক</text>

        <rect x="104" y="352" width="52" height="40" rx="9" fill="#fff" stroke="#6442c6" strokeWidth="1.4" />
        <text x="130" y="377" textAnchor="middle" fill="#211936" fontSize="13" fontWeight="700">শূন্য</text>

        <rect x="164" y="352" width="72" height="40" rx="9" fill="#fff" stroke="#6442c6" strokeWidth="1.4" />
        <text x="200" y="377" textAnchor="middle" fill="#211936" fontSize="13" fontWeight="700">ঋণাত্মক</text>

        <rect x="255" y="352" width="80" height="40" rx="9" fill="#fff" stroke="#36758b" strokeWidth="1.4" />
        <text x="295" y="377" textAnchor="middle" fill="#1e4e60" fontSize="13" fontWeight="700">সাধারণ</text>

        <rect x="405" y="352" width="80" height="40" rx="9" fill="#fff" stroke="#36758b" strokeWidth="1.4" />
        <text x="445" y="377" textAnchor="middle" fill="#1e4e60" fontSize="13" fontWeight="700">দশমিক</text>
      </g>

      {/* Level 5: Leaves */}
      <g>
        <rect x="4" y="434" width="54" height="38" rx="8" fill="#f7f4ff" stroke="#8965e8" strokeWidth="1.2" />
        <text x="31" y="458" textAnchor="middle" fill="#432697" fontSize="12.5" fontWeight="700">মৌলিক</text>

        <rect x="64" y="434" width="48" height="38" rx="8" fill="#f7f4ff" stroke="#8965e8" strokeWidth="1.2" />
        <text x="88" y="458" textAnchor="middle" fill="#432697" fontSize="12.5" fontWeight="700">এক (১)</text>

        <rect x="118" y="434" width="66" height="38" rx="8" fill="#f7f4ff" stroke="#8965e8" strokeWidth="1.2" />
        <text x="151" y="458" textAnchor="middle" fill="#432697" fontSize="12.5" fontWeight="700">যৌগিক</text>

        <rect x="225" y="434" width="60" height="38" rx="8" fill="#f1f8fc" stroke="#4f8da3" strokeWidth="1.2" />
        <text x="255" y="458" textAnchor="middle" fill="#1e4e60" fontSize="12.5" fontWeight="700">প্রকৃত</text>

        <rect x="295" y="434" width="76" height="38" rx="8" fill="#f1f8fc" stroke="#4f8da3" strokeWidth="1.2" />
        <text x="333" y="458" textAnchor="middle" fill="#1e4e60" fontSize="12.5" fontWeight="700">অপ্রকৃত</text>

        <rect x="392" y="434" width="52" height="38" rx="8" fill="#eaf3fb" stroke="#4f8da3" strokeWidth="1.2" />
        <text x="418" y="458" textAnchor="middle" fill="#1e4e60" fontSize="12.5" fontWeight="700">মিশ্র</text>

        <rect x="454" y="434" width="62" height="38" rx="8" fill="#f1f8fc" stroke="#4f8da3" strokeWidth="1.2" />
        <text x="485" y="458" textAnchor="middle" fill="#1e4e60" fontSize="12.5" fontWeight="700">সসীম</text>

        <rect x="524" y="434" width="96" height="38" rx="8" fill="#f1f8fc" stroke="#4f8da3" strokeWidth="1.2" />
        <text x="572" y="458" textAnchor="middle" fill="#1e4e60" fontSize="12.5" fontWeight="700">অসীম আবৃত</text>
      </g>
    </svg>
  )
}

function PlaceValueDiagram() {
  return (
    <div className="visualCardGrid">
      <div className="placeValueVisual">
        <div className="placeDigits" aria-label="৫৫৫ সংখ্যার স্থানীয় মান">
          <div className="placeDigitBox hundred">
            <span className="placeLabel">শতক (×১০০)</span>
            <strong>৫</strong>
            <span className="placeCalc">৫ × ১০০ = ৫০০</span>
          </div>
          <div className="placeDigitBox ten">
            <span className="placeLabel">দশক (×১০)</span>
            <strong>৫</strong>
            <span className="placeCalc">৫ × ১০ = ৫০</span>
          </div>
          <div className="placeDigitBox one">
            <span className="placeLabel">একক (×১)</span>
            <strong>৫</strong>
            <span className="placeCalc">৫ × ১ = ৫</span>
          </div>
        </div>
        <div className="placeFormulaBar">
          <span>একক = x, দশক = y, শতক = z হলে সংখ্যাটি</span>
          <strong>100z + 10y + x</strong>
        </div>
      </div>
    </div>
  )
}

function LargestSmallestDiagram() {
  return (
    <div className="visualCompare">
      <div className="compareSource">
        <span className="compareBadge">প্রদত্ত অঙ্ক</span>
        <div className="digitChips">
          <span className="digitChip zero">০</span>
          <span className="digitChip">১</span>
          <span className="digitChip">২</span>
          <span className="digitChip">৩</span>
        </div>
      </div>
      <div className="compareColumns">
        <div className="compareBox maxBox">
          <h3>বৃহত্তম সংখ্যা</h3>
          <p className="compareNote">বড় থেকে ছোট ক্রমে সাজাও</p>
          <div className="digitRow">
            <span>৩</span><span>২</span><span>১</span><span>০</span>
          </div>
          <strong>৩২১০</strong>
        </div>
        <div className="compareBox minBox">
          <h3>ক্ষুদ্রতম সংখ্যা</h3>
          <p className="compareNote">০ শুরুতে বসে না, তাই ১ আগে, তারপর ০</p>
          <div className="digitRow">
            <span className="highlight">১</span><span className="zeroSlot">০</span><span>২</span><span>৩</span>
          </div>
          <strong>১০২৩</strong>
        </div>
      </div>
      <div className="compareResult">
        পার্থক্য = ৩২১০ − ১০২৩ = <strong>২১৮৭</strong> <small>(৩৭তম বিসিএস)</small>
      </div>
    </div>
  )
}

function PrimeGridDiagram() {
  const numbers = Array.from({ length: 100 }, (_, i) => i + 1)
  return (
    <div className="primeVisualWrap">
      <div className="primeCodeBar">
        <div>
          <span className="primeCodeLabel">১ থেকে ১০০ পর্যন্ত মোট মৌলিক সংখ্যা: <strong>২৫টি</strong></span>
          <span className="primeCodeHint">প্রতি দশকে মৌলিক সংখ্যার সংখ্যা মনে রাখার কোড:</span>
        </div>
        <div className="primeCodeDigits" aria-label="৪৪২২, ৩২২৩, ২১">
          <span>৪৪২২</span>
          <span>৩২২৩</span>
          <span>২১</span>
        </div>
      </div>
      <div className="primeGrid" role="grid" aria-label="১ থেকে ১০০ পর্যন্ত মৌলিক সংখ্যার ছক">
        {numbers.map(n => {
          const isPrime = PRIMES_100.has(n)
          const isOne = n === 1
          return (
            <span
              key={n}
              className={isPrime ? 'primeCell isPrime' : isOne ? 'primeCell isOne' : 'primeCell'}
              title={isPrime ? `${bnNumber.format(n)}: মৌলিক সংখ্যা` : isOne ? '১: মৌলিকও নয়, যৌগিকও নয়' : `${bnNumber.format(n)}: যৌগিক সংখ্যা`}
            >
              {bnNumber.format(n)}
            </span>
          )
        })}
      </div>
      <div className="primeLegend">
        <span><i className="swatch prime" /> মৌলিক সংখ্যা (২৫টি)</span>
        <span><i className="swatch one" /> ১ (মৌলিকও নয়, যৌগিকও নয়)</span>
        <span><i className="swatch composite" /> যৌগিক সংখ্যা</span>
      </div>
    </div>
  )
}

function ParityRulesDiagram() {
  return (
    <div className="parityGrid">
      <div className="parityCard">
        <h3>যোগ / বিয়োগের নিয়ম</h3>
        <div className="parityRow">
          <span className="pill even">জোড়</span> ± <span className="pill even">জোড়</span> = <span className="pill even strong">জোড়</span>
        </div>
        <div className="parityRow">
          <span className="pill odd">বিজোড়</span> ± <span className="pill odd">বিজোড়</span> = <span className="pill even strong">জোড়</span>
        </div>
        <div className="parityRow">
          <span className="pill even">জোড়</span> ± <span className="pill odd">বিজোড়</span> = <span className="pill odd strong">বিজোড়</span>
        </div>
      </div>
      <div className="parityCard">
        <h3>গুণের নিয়ম</h3>
        <div className="parityRow">
          <span className="pill odd">বিজোড়</span> × <span className="pill odd">বিজোড়</span> = <span className="pill odd strong">বিজোড়</span>
        </div>
        <div className="parityRow">
          <span className="pill even">জোড়</span> × <span className="pill any">যেকোনো</span> = <span className="pill even strong">জোড়</span>
        </div>
        <div className="parityShortcut">
          <strong>বীজগাণিতিক রূপ:</strong> <code>2x</code> সর্বদা জোড়, <code>2x + 1</code> সর্বদা বিজোড়
        </div>
      </div>
    </div>
  )
}

function RationalIrrationalCompareDiagram() {
  return (
    <div className="parityGrid">
      <div className="parityCard riRationalCard">
        <h3>মূলদ সংখ্যা (Rational)</h3>
        <p className="riSub">a / b আকারে প্রকাশ করা যায় (b ≠ ০)</p>
        <div className="riChipList">
          <span className="pill even">সকল পূর্ণসংখ্যা (০, ৫, −৩)</span>
          <span className="pill even">সকল ভগ্নাংশ (২/৫, −১/৪)</span>
          <span className="pill even">সসীম দশমিক (১.২৫, ০.৫)</span>
          <span className="pill even">অসীম আবৃত (০.৩̇, ৩.২৪̇)</span>
          <span className="pill even">পূর্ণবর্গ ও পূর্ণঘন মূল (√১৬, ∛৮)</span>
        </div>
      </div>
      <div className="parityCard riIrrationalCard">
        <h3>অমূলদ সংখ্যা (Irrational)</h3>
        <p className="riSub">a / b আকারে প্রকাশ করা যায় না</p>
        <div className="riChipList">
          <span className="pill odd">অসীম অনাবৃত দশমিক (১.১০১০০১...)</span>
          <span className="pill odd">অপূর্ণবর্গ বর্গমূল (√২, √৩, √৫, √৭)</span>
          <span className="pill odd">অপূর্ণঘন ঘনমূল (∛২, ∛৩, ∛৭)</span>
          <span className="pill odd">বিশেষ ধ্রুবক (π = ৩.১৪১৫..., e = ২.৭১৮...)</span>
        </div>
        <div className="parityShortcut">
          <strong>মনে রাখো:</strong> সসীম আবৃত বলে কিছু নেই; মূলদ মানে সসীম অথবা অসীম আবৃত।
        </div>
      </div>
    </div>
  )
}

function RationalOpsDiagram() {
  return (
    <div className="parityGrid">
      <div className="parityCard">
        <h3>সর্বদা অমূলদ হয়</h3>
        <div className="parityRow">
          <span className="pill even">মূলদ</span> + <span className="pill odd">অমূলদ</span> = <span className="pill odd strong">অমূলদ</span>
        </div>
        <div className="riExNote">উদাহরণ: ৫ + √৭ = অমূলদ</div>
        <div className="parityRow">
          <span className="pill even">মূলদ (≠০)</span> × <span className="pill odd">অমূলদ</span> = <span className="pill odd strong">অমূলদ</span>
        </div>
        <div className="riExNote">উদাহরণ: √৫ ÷ ২ = অমূলদ</div>
      </div>
      <div className="parityCard">
        <h3>মূলদ হতে পারে (সাবধান!)</h3>
        <div className="parityRow">
          <span className="pill odd">অমূলদ</span> × <span className="pill odd">অমূলদ</span> = <span className="pill any strong">মূলদ / অমূলদ</span>
        </div>
        <div className="riExNote">√২ × √৮ = √১৬ = ৪ (মূলদ), কিন্তু √২ × √৩ = √৬ (অমূলদ)</div>
        <div className="parityRow">
          <span className="pill odd">অমূলদ</span> ÷ <span className="pill odd">অমূলদ</span> = <span className="pill any strong">মূলদ / অমূলদ</span>
        </div>
        <div className="riExNote">√২ ÷ √১৮ = √(১/৯) = ১/৩ (মূলদ)</div>
      </div>
    </div>
  )
}

function ComplexNumberAnatomyDiagram() {
  return (
    <div className="complexVisual">
      <div className="complexFormulaRow">
        <span className="complexVar">z</span>
        <span className="complexEq">=</span>
        <div className="complexPart realPart">
          <strong>x</strong>
          <span>বাস্তব অংশ</span>
        </div>
        <span className="complexEq">+</span>
        <div className="complexPart imagPart">
          <strong>i · y</strong>
          <span>অবাস্তব / কাল্পনিক অংশ</span>
        </div>
      </div>
      <div className="complexIdentityGrid">
        <div className="complexIdCard">
          <span>কাল্পনিক একক</span>
          <strong>i = √−1</strong>
        </div>
        <div className="complexIdCard">
          <span>বর্গের মান</span>
          <strong>i² = −1</strong>
        </div>
        <div className="complexIdCard">
          <span>উদাহরণ</span>
          <strong>√−3 = √3 i</strong>
        </div>
      </div>
    </div>
  )
}

function ConsecutiveRulesDiagram() {
  return (
    <div className="parityGrid">
      <div className="parityCard riRationalCard">
        <h3>মাঝের সংখ্যা = গড়</h3>
        <p className="riSub">৫টি ক্রমিক সংখ্যার যোগফল ১০০ হলে</p>
        <div className="seqRow">
          <span>১৮</span>
          <span>১৯</span>
          <span className="seqMid">২০</span>
          <span>২১</span>
          <span>২২</span>
        </div>
        <div className="riExNote">গড় = ১০০ ÷ ৫ = ২০ (ঠিক মাঝের সংখ্যা)</div>
      </div>
      <div className="parityCard riIrrationalCard">
        <h3>২n সংখ্যার দ্রুত শর্টকাট</h3>
        <div className="parityShortcut">
          <strong>শেষ n-টির যোগফল:</strong> প্রথম n-টির যোগফল + <code>n²</code>
        </div>
        <div className="riExNote">পরপর ১০টি সংখ্যার প্রথম ৫টির যোগফল ৫৬০ হলে, শেষ ৫টির যোগফল = ৫৬০ + ৫² = ৫৮৫</div>
        <div className="parityShortcut">
          <strong>বিপরীত যোগফল:</strong> <code>1/x + 1/y = (x + y) / xy</code>
        </div>
      </div>
    </div>
  )
}

function DivisorPowerRuleDiagram() {
  return (
    <div className="complexVisual">
      <div className="complexFormulaRow">
        <div className="complexPart realPart">
          <strong>৭২ = ২³ × ৩²</strong>
          <span>মৌলিক উৎপাদকে বিশ্লেষণ</span>
        </div>
        <span className="complexEq">=</span>
        <div className="complexPart imagPart">
          <strong>(৩ + ১) × (২ + ১)</strong>
          <span>প্রতিটি পাওয়ারের সাথে ১ যোগ</span>
        </div>
        <span className="complexEq">=</span>
        <div className="complexPart realPart">
          <strong>১২টি</strong>
          <span>মোট ভাজক সংখ্যা</span>
        </div>
      </div>
      <div className="complexIdentityGrid">
        <div className="complexIdCard">
          <span>ভাগ প্রক্রিয়ার মূল সূত্র</span>
          <strong>ভাজ্য = ভাজক × ভাগফল + ভাগশেষ</strong>
        </div>
        <div className="complexIdCard">
          <span>বিশেষ ধর্ম</span>
          <strong>পূর্ণবর্গ সংখ্যার ভাজক সর্বদা বিজোড়</strong>
        </div>
        <div className="complexIdCard">
          <span>উদাহরণ</span>
          <strong>৯ (৩টি), ১৬ (৫টি), ১৪৪ (১৫টি)</strong>
        </div>
      </div>
    </div>
  )
}

function EquationShortcutsDiagram() {
  return (
    <div className="complexIdentityGrid">
      <div className="complexIdCard eqCard">
        <span>ক্রমিক সংখ্যার বর্গের অন্তর (d)</span>
        <strong>বড় = (d + ১) ÷ ২</strong>
        <small>ছোট = (d − ১) ÷ ২</small>
      </div>
      <div className="complexIdCard eqCard">
        <span>যত বড়, তত ছোট (a ও b)</span>
        <strong>সংখ্যাটি = (a + b) ÷ ২</strong>
        <small>দুই সংখ্যার ঠিক মাঝের গড়</small>
      </div>
      <div className="complexIdCard eqCard">
        <span>যোগফল (S) ও বিয়োগফল (D)</span>
        <strong>বড় = (S + D) ÷ ২</strong>
        <small>ছোট = (S − D) ÷ ২</small>
      </div>
    </div>
  )
}

function TwoDigitSwapDiagram() {
  return (
    <div className="complexVisual">
      <div className="complexFormulaRow">
        <div className="complexPart realPart">
          <strong>মূল সংখ্যা: ৭২</strong>
          <span>১০ × ৭ + ২</span>
        </div>
        <span className="complexEq">−</span>
        <div className="complexPart imagPart">
          <strong>স্থান বিনিময়: ২৭</strong>
          <span>১০ × ২ + ৭</span>
        </div>
        <span className="complexEq">=</span>
        <div className="complexPart realPart">
          <strong>৪৫ (৯ × ৫)</strong>
          <span>সর্বদা ৯-এর গুণিতক</span>
        </div>
      </div>
      <div className="placeFormulaBar">
        <span>অঙ্কদ্বয়ের পার্থক্য বের করার শর্টকাট</span>
        <strong>পার্থক্য = সংখ্যাদ্বয়ের পার্থক্য ÷ ৯</strong>
      </div>
    </div>
  )
}

function DiagramSwitch({ id }: { id: LessonVisualId }) {
  switch (id) {
    case 'number-classification':
      return <NumberClassificationDiagram />
    case 'place-value':
      return <PlaceValueDiagram />
    case 'largest-smallest':
      return <LargestSmallestDiagram />
    case 'prime-grid-100':
      return <PrimeGridDiagram />
    case 'parity-rules':
      return <ParityRulesDiagram />
    case 'rational-irrational-compare':
      return <RationalIrrationalCompareDiagram />
    case 'rational-ops':
      return <RationalOpsDiagram />
    case 'complex-number-anatomy':
      return <ComplexNumberAnatomyDiagram />
    case 'consecutive-rules':
      return <ConsecutiveRulesDiagram />
    case 'divisor-power-rule':
      return <DivisorPowerRuleDiagram />
    case 'equation-shortcuts':
      return <EquationShortcutsDiagram />
    case 'two-digit-swap':
      return <TwoDigitSwapDiagram />
  }
}

export function LessonVisualBlock({ visual }: { visual: LessonVisual }) {
  if (visual.type === 'motion') {
    return (
      <figure className="lessonVisualFigure">
        <MotionPlayer id={visual.id} src={visual.src} title={visual.title} />
        {visual.caption && <figcaption>{visual.caption}</figcaption>}
      </figure>
    )
  }

  if (visual.type === 'diagram') {
    return (
      <figure className="lessonVisualFigure">
        <div className="lessonVisualFrame">
          <DiagramSwitch id={visual.id} />
        </div>
        {visual.caption && <figcaption>{visual.caption}</figcaption>}
      </figure>
    )
  }

  if (visual.type === 'table') {
    return (
      <figure className="lessonVisualFigure">
        <div className="lessonTableWrap">
          <table className="lessonDataTable">
            <thead>
              <tr>
                {visual.headers.map(header => (
                  <th key={header} scope="col">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visual.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {visual.caption && <figcaption>{visual.caption}</figcaption>}
        {visual.footnote && <p className="lessonTableFootnote">{visual.footnote}</p>}
      </figure>
    )
  }

  return (
    <aside className={`lessonCallout ${visual.tone ?? 'info'}`}>
      <h3>{visual.title}</h3>
      <ul>
        {visual.items.map(item => (
          <li key={item}>{renderRichText(item)}</li>
        ))}
      </ul>
    </aside>
  )
}
