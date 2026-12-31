import { useState } from 'react'
import { renderRichText } from './LessonVisuals'
import type { InstantPatternCard, LessonExercise } from './studyBook'

const bnNum = new Intl.NumberFormat('bn-BD')

export function PracticePanel({
  lessonTitle,
  exercises,
  instantPatterns,
}: {
  lessonTitle: string
  exercises: readonly LessonExercise[]
  instantPatterns?: readonly InstantPatternCard[]
}) {
  const [selected, setSelected] = useState<Record<number, number>>({})
  const [openAll, setOpenAll] = useState(false)
  const [patternsOpen, setPatternsOpen] = useState(true)

  const answeredCount = Object.keys(selected).length
  const correctCount = exercises.reduce((sum, ex, idx) => {
    if (typeof ex.correctIndex === 'number' && selected[idx] === ex.correctIndex) return sum + 1
    return sum
  }, 0)

  function handleSelect(qIdx: number, optIdx: number) {
    setSelected(prev => ({ ...prev, [qIdx]: optIdx }))
  }

  function resetAll() {
    setSelected({})
    setOpenAll(false)
  }

  return (
    <section className="practicePanel" aria-label={lessonTitle + ' অনুশীলন'}>
      <div className="practiceSummaryBar">
        <div className="practiceMeta">
          <h2>অনুশীলন ও শর্টকাট সমাধান</h2>
          <p>
            মোট প্রশ্ন <strong>{bnNum.format(exercises.length)}টি</strong>
            {answeredCount > 0 && (
              <>
                {' '}· উত্তর দিয়েছ <strong>{bnNum.format(answeredCount)}টি</strong> · সঠিক{' '}
                <strong className="scoreGood">{bnNum.format(correctCount)}টি</strong>
              </>
            )}
          </p>
        </div>
        <div className="practiceSummaryActions">
          <button type="button" className="practiceActionBtn" onClick={() => setOpenAll(v => !v)}>
            {openAll ? 'সব সমাধান লুকাও' : 'সব শর্টকাট দেখো'}
          </button>
          {answeredCount > 0 && (
            <button type="button" className="practiceActionBtn subtle" onClick={resetAll}>
              রিসেট
            </button>
          )}
        </div>
      </div>

      {instantPatterns && instantPatterns.length > 0 && (
        <section className="instantGuideWrap" aria-label="ইনস্ট্যান্ট প্যাটার্ন গাইড">
          <div className="instantGuideHead">
            <div>
              <h3>ইনস্ট্যান্ট প্যাটার্ন গাইড</h3>
              <p>বড় হিসাব ছাড়াই সহজ ভিজ্যুয়াল ও ব্যাখ্যায় দ্রুত উত্তর করার কৌশল</p>
            </div>
            <button
              type="button"
              className="practiceActionBtn"
              onClick={() => setPatternsOpen(v => !v)}
            >
              {patternsOpen ? 'লুকাও' : 'গাইড দেখো'}
            </button>
          </div>
          {patternsOpen && (
            <div className="instantGuideGrid">
              {instantPatterns.map(card => (
                <article className="instantCard" key={card.title}>
                  <h4>{card.title}</h4>
                  <div className="instantTriggerRow">
                    <span className="instantLabel">প্রশ্নে যা দেখবে</span>
                    <p>{card.trigger}</p>
                  </div>
                  <div className="instantVisualStrip" aria-label="ভিজ্যুয়াল ধাপ">
                    {card.visualBoxes.map((box, idx) => (
                      <span className={'instantBox tone-' + (box.tone ?? 'neutral')} key={idx}>
                        {box.text}
                      </span>
                    ))}
                  </div>
                  <div className="instantKidBox">
                    <strong>একদম সহজ ভাষায়:</strong> {card.kidExplain}
                  </div>
                  <div className="instantMoveBar">
                    <strong>দ্রুত যা করবে:</strong> {card.instantMove}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="practiceList">
        {exercises.map((ex, qIdx) => {
          const picked = selected[qIdx]
          const hasCorrectIndex = typeof ex.correctIndex === 'number'
          const isAnswered = typeof picked === 'number'
          const isCorrect = hasCorrectIndex && picked === ex.correctIndex
          const showSolution = openAll || isAnswered

          return (
            <article className="practiceCard" key={ex.question}>
              <div className="practiceCardHead">
                <p className="practiceQuestion">{renderRichText(ex.question)}</p>
                {ex.exam && <span className="practiceExamBadge">{ex.exam}</span>}
              </div>

              <div className="practiceOptions" role="group" aria-label="অপশনসমূহ">
                {ex.options.map((option, optIdx) => {
                  const isPicked = picked === optIdx
                  const isRightOpt = hasCorrectIndex && optIdx === ex.correctIndex
                  let stateClass = ''
                  if (isAnswered && hasCorrectIndex) {
                    if (isRightOpt) stateClass = ' isRight'
                    else if (isPicked) stateClass = ' isWrong'
                  } else if (openAll && isRightOpt) {
                    stateClass = ' isRight'
                  }
                  return (
                    <button
                      type="button"
                      key={option}
                      className={'practiceOptBtn' + stateClass}
                      onClick={() => handleSelect(qIdx, optIdx)}
                    >
                      <span>{option}</span>
                    </button>
                  )
                })}
              </div>

              {isAnswered && hasCorrectIndex && (
                <div className={'practiceFeedback' + (isCorrect ? ' ok' : ' bad')}>
                  {isCorrect ? 'সঠিক উত্তর!' : 'ভুল হয়েছে, নিচের শর্টকাট সমাধানটি দেখে নাও।'}
                </div>
              )}

              <details className="practiceSolutionBox" open={showSolution}>
                <summary>{ex.shortcutTitle ?? 'সমাধান দেখুন'}</summary>
                <div className="practiceSolutionBody">
                  {ex.instantTrick && (
                    <div className="practiceInstantBox">
                      <strong>ইনস্ট্যান্ট কৌশল (এই ধরনের যেকোনো প্রশ্নে):</strong> {renderRichText(ex.instantTrick)}
                    </div>
                  )}

                  {ex.formula && (
                    <div className="practiceFormulaPill">
                      <span>মূল সূত্র</span>
                      <strong>{ex.formula}</strong>
                    </div>
                  )}

                  {ex.visualSteps && ex.visualSteps.length > 0 && (
                    <div className="practiceFlowGrid" aria-label="ধাপে ধাপে ভিজ্যুয়াল সমাধান">
                      {ex.visualSteps.map((step, sIdx) => (
                        <div className={'practiceFlowStep' + (step.highlight ? ' isFinal' : '')} key={sIdx}>
                          <span className="flowStepLabel">{step.label}</span>
                          <strong className="flowStepValue">{step.value}</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="practiceAnswerText">{renderRichText(ex.answer)}</p>

                  {ex.tip && (
                    <div className="practiceTipBox">
                      <strong>মনে রাখার কৌশল:</strong> {renderRichText(ex.tip)}
                    </div>
                  )}
                </div>
              </details>
            </article>
          )
        })}
      </div>
    </section>
  )
}
