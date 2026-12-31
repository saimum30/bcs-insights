export type LessonVisualId =
  | 'number-classification'
  | 'place-value'
  | 'largest-smallest'
  | 'prime-grid-100'
  | 'parity-rules'
  | 'rational-irrational-compare'
  | 'rational-ops'
  | 'complex-number-anatomy'
  | 'consecutive-rules'
  | 'divisor-power-rule'
  | 'equation-shortcuts'
  | 'two-digit-swap'

export type MotionGraphicId =
  | 'number-classification'
  | 'place-value'
  | 'largest-smallest'
  | 'prime-numbers'
  | 'even-odd-rules'

export type LessonVisual =
  | {
      type: 'motion'
      id: MotionGraphicId
      src: string
      title: string
      caption?: string
    }
  | {
      type: 'diagram'
      id: LessonVisualId
      caption?: string
    }
  | {
      type: 'table'
      caption?: string
      headers: readonly string[]
      rows: readonly (readonly string[])[]
      footnote?: string
    }
  | {
      type: 'callout'
      tone?: 'info' | 'tip' | 'warn'
      title: string
      items: readonly string[]
    }

export type VisualTile = {
  text: string
  tone?: 'neutral' | 'accent' | 'good' | 'warn'
}

export type InstantPatternCard = {
  title: string
  trigger: string
  instantMove: string
  kidExplain: string
  visualBoxes: readonly VisualTile[]
}

export type ExerciseVisualStep = {
  label: string
  value: string
  highlight?: boolean
}

export type LessonExercise = {
  question: string
  exam?: string
  options: readonly string[]
  correctIndex?: number
  answer: string
  shortcutTitle?: string
  formula?: string
  visualSteps?: readonly ExerciseVisualStep[]
  tip?: string
  instantTrick?: string
}

export type BookLessonSection = {
  heading: string
  paragraphs: readonly string[]
  visuals?: readonly LessonVisual[]
}

export type BookLesson = {
  id: string
  title: string
  sections: readonly BookLessonSection[]
  instantPatterns?: readonly InstantPatternCard[]
  exercise?: LessonExercise
  exercises?: readonly LessonExercise[]
}

export type BookSection = {
  id: string
  title: string
  lessons: readonly BookLesson[]
}

export type StudyBook = {
  title: string
  titleLang: 'bn' | 'en'
  level: string
  chapters: readonly { title: string; sections: readonly (string | BookSection)[] }[]
}

export type BookLocation = 'book' | { sectionId: string; lessonId?: string }
