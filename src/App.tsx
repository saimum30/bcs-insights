import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import studyDesk from './assets/study-desk.webp?inline'
import { pomodoroSets, useStudyTimer } from './useStudyTimer'
import type { FocusSegment } from './useStudyTimer'
import { syllabusTopics } from './syllabusTopics'
import type { SyllabusTopic } from './syllabusTopics'
import { banglaGrammarBook } from './banglaGrammarBook'
import { basicMathBook } from './basicMathBook'
import { LessonVisualBlock, renderRichText } from './LessonVisuals'
import { PracticePanel } from './PracticePanel'
import type { BookLocation, BookSection, StudyBook } from './studyBook'
import './App.css'

type SubjectId = keyof typeof syllabusTopics
const subjectBooks: Partial<Record<SubjectId, StudyBook>> = {
  bangla: { ...banglaGrammarBook, titleLang: 'bn' },
  math: { ...basicMathBook, titleLang: 'en' },
}

const subjects = [
  { id: 'bangla', name: 'বাংলা ভাষা ও সাহিত্য', marks: 30, color: '#24765f' },
  { id: 'english', name: 'English Language and Literature', marks: 30, color: '#5269a7' },
  { id: 'bangladesh', name: 'বাংলাদেশ বিষয়াবলি', marks: 25, color: '#8a4262' },
  { id: 'international', name: 'আন্তর্জাতিক বিষয়াবলি', marks: 25, color: '#36758b' },
  { id: 'geography', name: 'ভূগোল (বাংলাদেশ ও বিশ্ব), পরিবেশ ও দুর্যোগ ব্যবস্থাপনা', marks: 10, color: '#5c7130' },
  { id: 'science', name: 'সাধারণ বিজ্ঞান', marks: 15, color: '#963e42' },
  { id: 'ict', name: 'কম্পিউটার ও তথ্য প্রযুক্তি', marks: 15, color: '#6844a0' },
  { id: 'math', name: 'গাণিতিক যুক্তি', marks: 20, color: '#945e29' },
  { id: 'mental-ability', name: 'মানসিক দক্ষতা', marks: 15, color: '#86497d' },
  { id: 'ethics', name: 'নৈতিকতা, মূল্যবোধ ও সু-শাসন', marks: 15, color: '#596378' },
] satisfies { id: SubjectId; name: string; marks: number; color: string }[]

const marksFormatter = new Intl.NumberFormat('bn-BD')

const pages = [
  { label: 'Dashboard', short: 'Home', icon: 'home' },
  { label: 'Subjects', short: 'Subjects', icon: 'book' },
  { label: 'Study Sessions', short: 'Focus', icon: 'clock' },
  { label: 'Progress', short: 'Progress', icon: 'chart' },
] as const

const icons = {
  home: 'M3 10l9-7 9 7v10H3z M9 20v-7h6v7',
  book: 'M3 5h6c2 0 3 1 3 2 0-1 1-2 3-2h6v14h-6c-2 0-3 1-3 2 0-1-1-2-3-2H3z M12 7v14',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v5l3 2',
  chart: 'M4 4v16h16 M8 16v-4 M13 16V8 M18 16v-6',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M8 3v4m8-4v4M3 10h18',
  right: 'M4 12h15m-6-6 6 6-6 6',
  left: 'M20 12H5m6-6-6 6 6 6',
  audio: 'M9 18V6l11-2v12M9 18a3 2 0 1 1-3-2c1.66 0 3 .9 3 2Zm11-2a3 2 0 1 1-3-2c1.66 0 3 .9 3 2Z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  chevron: 'm6 9 6 6 6-6',
  bangla: 'm15 3 6 6-5 5-6-6 5-5ZM11 9l-6 2-2 10 10-2 2-6M3 21l6-6m0 0a1 1 0 1 0 2 0 1 1 0 0 0-2 0Z',
  english: 'M5 3h10l4 4v14H5V3Zm10 0v5h4M8 12h2v3H8v-2c0-1 .5-2 1-2.5m4 1.5h2v3h-2v-2c0-1 .5-2 1-2.5',
  international: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c-4.5 4.5-4.5 13.5 0 18m0-18c4.5 4.5 4.5 13.5 0 18',
  geography: 'M2 20 8.5 8l4 7 3.5-5 6 10H2Zm4.1-7.5L8.5 15l2.3-2.5M16.5 6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  science: 'M9 3h6m-5 0v7l-5.6 8.5A1.6 1.6 0 0 0 5.7 21h12.6a1.6 1.6 0 0 0 1.3-2.5L14 10V3M7 15h10m-6 3h.01m3-1h.01',
  ict: 'M3 4h18v13H3V4Zm9 13v4m-4 0h8M9 8l-2 2 2 2m6-4 2 2-2 2',
  math: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm2 4h8v3H8V7Zm0 7h1m3 0h1m3 0h.01M8 17h1m3 0h1m3 0h.01',
  'mental-ability': 'M12 5c-1.4-2.8-5.7-2.3-6.2 1C3 6.7 2.3 9.3 3.9 11.1c-1.6 2.4-.5 5.5 2.2 6.2C6 20.7 10.1 22 12 19m0-14c1.4-2.8 5.7-2.3 6.2 1 2.8.7 3.5 3.3 1.9 5.1 1.6 2.4.5 5.5-2.2 6.2.1 3.4-4 4.7-5.9 1.7V5ZM6 9c.9 0 1.7.5 2 1.3m10-1.3c-.9 0-1.7.5-2 1.3M7 15c1.1 0 2 .6 2.4 1.4m7.6-1.4c-1.1 0-2 .6-2.4 1.4',
  ethics: 'M12 3v18m-4 0h8M4 7h16M6 7l-4 8h8L6 7Zm12 0-4 8h8l-4-8ZM2 15a4 4 0 0 0 8 0m4 0a4 4 0 0 0 8 0',
}

type Page = (typeof pages)[number]['label']
type OpenView = { page: Page; studySubjectId: SubjectId | null; bookLocation: BookLocation | null }
const defaultView: OpenView = { page: 'Dashboard', studySubjectId: null, bookLocation: null }
const viewKey = 'bcs-insights-open-view'

function loadView(): OpenView {
  try {
    const saved = JSON.parse(sessionStorage.getItem(viewKey) ?? 'null') as Partial<OpenView> | null
    const page = pages.find(item => item.label === saved?.page)?.label ?? defaultView.page
    const studySubjectId = subjects.find(subject => subject.id === saved?.studySubjectId)?.id ?? null
    const bookLocation = studySubjectId && subjectBooks[studySubjectId] ? saved?.bookLocation ?? null : null
    return { page, studySubjectId, bookLocation }
  } catch {
    return defaultView
  }
}

type Entry = FocusSegment & { at: number; pomodoro?: string }
type Position = { x: number; y: number }
type Data = {
  entries: Entry[]
  dock?: Position
  preset?: string
  recentSubjectId?: SubjectId
  studyPlaces?: Partial<Record<SubjectId, 'subject' | BookLocation>>
}

const initial: Data = { entries: [] }
const storageKey = 'bcs-insights-v1'

function load(): Data {
  try {
    return { ...initial, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }
  } catch {
    return initial
  }
}

function dayKey(time: number) {
  const date = new Date(time)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-')
}

function duration(seconds: number) {
  if (seconds < 60) return seconds + 's'
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm'
  return Math.floor(seconds / 3600) + 'h ' + Math.floor(seconds % 3600 / 60) + 'm'
}

function clock(seconds: number) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0')
}

function Icon({ name }: { name: keyof typeof icons | 'bangladesh' }) {
  if (name === 'bangladesh') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
        <rect x="2" y="6" width="20" height="12" rx="1" fill="#006a4e" />
        <circle cx="11" cy="12" r="4" fill="#f42a41" />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none"
      stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  )
}

function TopicList({ topics }: { topics: readonly SyllabusTopic[] }) {
  return (
    <ul className="topicList" role="list">
      {topics.map(topic => typeof topic === 'string' ? (
        <li key={topic}>{topic}</li>
      ) : (
        <li key={topic.title}><strong>{topic.title}</strong><TopicList topics={topic.children} /></li>
      ))}
    </ul>
  )
}

function App() {
  const [data, setData] = useState<Data>(load)
  const [initialView] = useState(loadView)
  const [page, setPage] = useState(initialView.page)
  const [studySubjectId, setStudySubjectId] = useState(initialView.studySubjectId)
  const [bookLocation, setBookLocation] = useState(initialView.bookLocation)
  const current = subjects.find(subject => subject.id === studySubjectId)
  const currentBook = studySubjectId ? subjectBooks[studySubjectId] : undefined
  const lessonLocation = typeof bookLocation === 'object' ? bookLocation : null
  const currentSection = lessonLocation && currentBook?.chapters.flatMap(chapter => chapter.sections)
    .find((section): section is BookSection => typeof section !== 'string' && section.id === lessonLocation.sectionId)
  const currentLessonIndex = currentSection ? currentSection.lessons.findIndex(lesson => lesson.id === lessonLocation?.lessonId) : -1
  const currentLesson = currentSection && currentLessonIndex >= 0 ? currentSection.lessons[currentLessonIndex] : undefined
  const nextLesson = currentSection && currentLessonIndex >= 0 ? currentSection.lessons[currentLessonIndex + 1] : undefined
  const currentExercises = currentLesson
    ? (currentLesson.exercises ?? (currentLesson.exercise ? [currentLesson.exercise] : []))
    : []
  const [lessonTab, setLessonTab] = useState<'lesson' | 'practice'>('lesson')
  const [pinned, setPinned] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [opensUp, setOpensUp] = useState(false)
  const open = pinned || hovered
  const [position, setPosition] = useState(data.dock)
  const drag = useRef<{ x: number; y: number; left: number; top: number; next?: Position } | null>(null)
  const skipDockClick = useRef(false)
  const dockButton = useRef<HTMLButtonElement>(null)
  const [now, setNow] = useState(Date.now)
  const [sound, setSound] = useState<{ url: string; name: string } | null>(null)
  const [notice, setNotice] = useState('')
  const [timerControlsOpen, setTimerControlsOpen] = useState(false)
  const [syllabusSubjectId, setSyllabusSubjectId] = useState<SubjectId | null>(null)
  const syllabusDialog = useRef<HTMLDialogElement>(null)
  const syllabusSubject = subjects.find(subject => subject.id === syllabusSubjectId)
  const preset = pomodoroSets.find(option => option.id === data.preset) ?? pomodoroSets[1]
  const activeLessonSubjectId = currentLesson && currentSection && studySubjectId ? studySubjectId : null
  const saveFocus = useCallback((segments: FocusSegment[]) => {
    const at = Date.now()
    setData(previous => {
      const pomodoro = at + ':' + previous.entries.length
      const entries = segments.map(segment => ({ ...segment, at, pomodoro }))
      return { ...previous, entries: [...previous.entries, ...entries] }
    })
    setNow(at)
  }, [])
  const { timer, finish, togglePause, canNavigate } = useStudyTimer(activeLessonSubjectId, preset, saveFocus)
  const onBreak = timer?.status === 'break'
  const isIdle = timer?.status === 'idle'

  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(data)) }, [data])
  useEffect(() => {
    sessionStorage.setItem(viewKey, JSON.stringify({ page, studySubjectId, bookLocation }))
  }, [page, studySubjectId, bookLocation])
  useLayoutEffect(() => {
    const dialog = syllabusDialog.current
    if (!syllabusSubject || !dialog) return
    const root = document.documentElement
    root.classList.add('syllabusOpen')
    dialog.showModal()
    return () => {
      dialog.close()
      root.classList.remove('syllabusOpen')
    }
  }, [syllabusSubject])
  useEffect(() => () => { if (sound) URL.revokeObjectURL(sound.url) }, [sound])
  useEffect(() => {
    if (!open) return
    function dismiss(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setPinned(false)
      setHovered(false)
      dockButton.current?.focus()
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [open])

  const remaining = timer?.remaining ?? preset.focus * 60
  const portion = timer ? remaining / timer.total : 1
  const timerStatus = {
    studying: 'Focusing',
    idle: 'Paused (no activity)',
    paused: 'Paused',
    waiting: 'Paused · Open a lesson to resume',
    break: timer && timer.completed % 4 === 0 ? 'Long break' : 'Break time',
  }
  const today = new Date(now)
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(date.getDate() - 6 + index)
    const time = date.getTime()
    const totals = subjects.map(subject => data.entries
      .filter(entry => entry.subject === subject.id && dayKey(entry.at) === dayKey(time))
      .reduce((total, entry) => total + entry.seconds, 0))
    return {
      label: date.toLocaleDateString('en', { weekday: 'short' }),
      time,
      totals,
      total: totals.reduce((sum, seconds) => sum + seconds, 0),
      today: index === 6,
    }
  })
  const weekly = days.reduce((sum, day) => sum + day.total, 0)
  const recentSubjectId = data.recentSubjectId ?? data.entries.at(-1)?.subject ?? Object.keys(data.studyPlaces ?? {}).at(-1)
  const recentSubject = subjects.find(subject => subject.id === recentSubjectId)
  const loggedSubjects = new Set(data.entries.map(entry => entry.subject))
  const groups = new Map<string | number, Entry[]>()
  data.entries.forEach((entry, index) => {
    const id = entry.pomodoro ?? index
    const group = groups.get(id)
    if (group) group.push(entry)
    else groups.set(id, [entry])
  })
  const history = Array.from(groups.values()).reverse()
  const chartMax = Math.max(3600, Math.ceil(Math.max(...days.map(day => day.total)) / 3600) * 3600)

  function closeSyllabus() {
    syllabusDialog.current?.close()
    setSyllabusSubjectId(null)
  }

  function go(destination: Page) {
    if (!canNavigate()) return
    setTimerControlsOpen(false)
    setNow(Date.now())
    setPage(destination)
    setStudySubjectId(null)
    setBookLocation(null)
    setPinned(false)
    setHovered(false)
    window.scrollTo(0, 0)
  }

  function study(id: SubjectId, resume = false) {
    if (!canNavigate()) return
    setNotice('')
    setStudySubjectId(id)
    const savedPlace = data.studyPlaces?.[id]
    setBookLocation(resume && subjectBooks[id] && savedPlace && savedPlace !== 'subject' ? savedPlace : null)
    setData(previous => ({
      ...previous,
      recentSubjectId: id,
      studyPlaces: { ...previous.studyPlaces, [id]: previous.studyPlaces?.[id] ?? 'subject' },
    }))
    setPinned(false)
    setHovered(false)
    window.scrollTo(0, 0)
  }

  function navigateBook(destination: BookLocation | null, remember = true) {
    if (!studySubjectId || !currentBook || !canNavigate()) return
    setLessonTab('lesson')
    setBookLocation(destination)
    if (remember && destination) {
      setData(previous => ({ ...previous, studyPlaces: { ...previous.studyPlaces, [studySubjectId]: destination } }))
    }
    window.scrollTo(0, 0)
  }

  function endFocus() {
    setNotice(finish() ? 'Study time saved.' : 'Session ended before one second elapsed.')
    setTimerControlsOpen(false)
  }

  function grabDock(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return
    const box = event.currentTarget.getBoundingClientRect()
    drag.current = { x: event.clientX, y: event.clientY, left: box.left, top: box.top }
    skipDockClick.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function updateDockDirection(bottom: number) {
    setOpensUp(innerHeight - bottom < Math.min(232, innerHeight * 0.42) + 8)
  }

  function moveDock(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!start.next && Math.hypot(dx, dy) < 5) return
    start.next = {
      x: Math.min(innerWidth - 50, Math.max(8, start.left + dx)),
      y: Math.min(innerHeight - 112, Math.max(8, start.top + dy)),
    }
    setPosition(start.next)
    updateDockDirection(start.next.y + event.currentTarget.offsetHeight)
  }

  function releaseDock() {
    const next = drag.current?.next
    if (next) {
      skipDockClick.current = true
      setData(previous => ({ ...previous, dock: next }))
    }
    drag.current = null
  }

  const statistics = [
    { icon: 'book', accent: 'violet', label: 'Subjects', value: subjects.length, detail: 'BCS Preliminary syllabus' },
    { icon: 'clock', accent: 'blue', label: 'Study time', value: duration(weekly), detail: 'Last 7 days' },
    { icon: 'chart', accent: 'amber', label: 'Sessions logged', value: history.length, detail: 'All saved sessions' },
  ] as const

  const chart = (
    <section className="panel chart" aria-labelledby="study-time-title">
      <div className="sectionHead">
        <div>
          <h2 id="study-time-title">Study time</h2>
          <p className="muted">Last 7 days</p>
        </div>
        <div className="chartTotal"><strong>{duration(weekly)}</strong><span>total</span></div>
      </div>
      <div className="chartGrid">
        <div className="axis" aria-hidden="true">
          <span>{chartMax / 3600}h</span><span>{duration(chartMax / 2)}</span><span>0</span>
        </div>
        <div className="plot">
          {days.map(day => (
            <div className={'day' + (day.today ? ' today' : '')} key={day.time}>
              <div className="column" role="img" aria-label={day.label + ', ' + duration(day.total)}>
                {day.totals.map((seconds, index) => seconds > 0 && (
                  <div className="bar" key={subjects[index].id}
                    style={{ height: seconds / chartMax * 100 + '%', background: subjects[index].color }}
                    title={subjects[index].name + ' · ' + duration(seconds)} />
                ))}
              </div>
              <span>{day.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="legend">{subjects.map(subject => (
        <span key={subject.id}><i style={{ background: subject.color }} />{subject.name}</span>
      ))}</div>
      {weekly === 0 && <p className="chartHint muted">Finish a study session to see your time here.</p>}
    </section>
  )

  const progressRing = (
    <svg viewBox="0 0 124 124" aria-hidden="true">
      <circle className="ringTrack" cx="62" cy="62" r="55" />
      <circle className="ringFill" cx="62" cy="62" r="55" pathLength="100" strokeDasharray="100"
        strokeDashoffset={100 * (1 - portion)} />
    </svg>
  )

  const focusPanel = (
    <section className={'panel session' + (onBreak ? ' isBreak' : isIdle ? ' isIdle' : '')} aria-labelledby="focus-title">
      <div className="sectionHead">
        <div>
          <h2 id="focus-title">{onBreak ? 'Break timer' : 'Focus timer'}</h2>
          <p className="muted">{onBreak ? (timer && timer.completed % 4 === 0 ? 'Long break' : 'Short break') : 'Pomodoro study sessions'}</p>
        </div>
        <span className={'iconTile ' + (onBreak ? 'breakTile' : 'violet')}><Icon name="clock" /></span>
      </div>
      <div className={'timerRing' + (onBreak ? ' isBreak' : isIdle ? ' isIdle' : '')} role="img" aria-label={'Time remaining ' + clock(remaining)}>
        {progressRing}
        <span className="timerText"><strong>{clock(remaining)}</strong></span>
      </div>
      <p className="timerCaption muted" role="status">{timer ? timerStatus[timer.status] : 'Focus time'}</p>
      {page === 'Study Sessions' ? (
        <div className="sessionSetup">
          <label>Pomodoro set
            <span className="selectWrap"><select value={preset.id}
              onChange={event => {
                const selected = event.target.value
                setData(previous => ({ ...previous, preset: selected }))
              }}>
              {pomodoroSets.map(option => <option key={option.id} value={option.id}>
                {option.name} · {option.focus} min focus / {option.rest} min break
              </option>)}
            </select><Icon name="chevron" /></span>
          </label>
          <p className="muted">{preset.longRest} min long break after every fourth Pomodoro.{timer ? ' Set changes apply to the next Pomodoro.' : ''}</p>
        </div>
      ) : (
        <button className="textButton" onClick={() => go('Study Sessions')}>Choose Pomodoro set<Icon name="right" /></button>
      )}
      {timer && (
        <div className="sessionActions">
          <p>Pomodoro {timer.completed + (onBreak ? 0 : 1)}</p>
          <div className="actions">
            <button className="secondary" onClick={() => go('Subjects')}>Open a subject</button>
            <button className="primary" onClick={endFocus}>Finish &amp; save</button>
          </div>
        </div>
      )}
      <p className="focusHint muted">The timer runs only while you are actively studying inside a lesson. It pauses automatically on inactivity and switches to a break timer when a Pomodoro ends.</p>
      <div className="sound">
        <div className="soundInfo">
          <Icon name="audio" />
          <div><strong>Study audio</strong><span title={sound?.name}>{sound?.name ?? 'Your own background audio'}</span></div>
        </div>
        <label className="fileButton">
          {sound ? 'Change file' : 'Choose file'}
          <input type="file" accept="audio/*" aria-label={sound ? 'Change audio file' : 'Choose audio file'}
            onChange={event => {
              const file = event.target.files?.[0]
              if (file) setSound({ url: URL.createObjectURL(file), name: file.name })
            }} />
        </label>
      </div>
      <p className="notice" role="status">{notice}</p>
    </section>
  )

  const subjectCards = (
    <div className="cards">
      {subjects.map(subject => {
        const canResume = Boolean(data.studyPlaces?.[subject.id] || loggedSubjects.has(subject.id))
        return (
          <article className={'panel subject ' + subject.id} key={subject.id}
            style={{ '--subject-ink': subject.color } as CSSProperties}>
            <div className="subjectCardActions">
              {canResume ? (
                <button className="subjectActionTab resumeTab" onClick={() => study(subject.id, true)}>
                  Continue reading<Icon name="right" />
                </button>
              ) : <span />}
              <button className="subjectActionTab syllabusAction" aria-haspopup="dialog" onClick={() => setSyllabusSubjectId(subject.id)}>
                <Icon name="book" />Syllabus
              </button>
            </div>
            <div className="subjectHead">
              <span className="subjectIcon"><Icon name={subject.id} /></span>
              <div className="subjectDetails">
                <h3 lang={subject.id === 'english' ? 'en' : 'bn'}>
                  <button className="subjectOpen" onClick={() => study(subject.id)}>{subject.name}</button>
                </h3>
                <span className="subjectMarks" lang="bn">{marksFormatter.format(subject.marks)} নম্বর</span>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )

  const activePage = current ? 'Subjects' : page
  const sectionDescriptions = {
    Subjects: 'Subjects from the BCS Preliminary syllabus.',
    'Study Sessions': 'Set a focus timer and review your saved sessions.',
    Progress: 'See how much time you’ve spent studying each subject.',
  }

  return (
    <>
      <a className="skipLink" href="#main-content">Skip to content</a>
      <div className="shell">
        <div className="workspace">
          <header className="topbar">
            <button className="brand" onClick={() => go('Dashboard')}>
              <img className="brandMark" src="/favicon.svg" width="40" height="40" alt="" /><strong>BCS Insights</strong>
            </button>
            <div className="date"><Icon name="calendar" /><time dateTime={dayKey(today.getTime()).split('-').map(part => part.padStart(2, '0')).join('-')}>
              {today.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
            </time></div>
          </header>

          <main id="main-content">
            {currentBook && bookLocation ? (
              currentLesson && currentSection ? (
                <article className="panel studyView bookContents lessonReader" lang="bn">
                  <div className="studyStickyBar lessonTopBar">
                    <button className="backTab" lang="en" onClick={() => navigateBook({ sectionId: currentSection.id }, false)}>
                      <Icon name="left" />Back to lessons
                    </button>
                    {currentExercises.length > 0 && (
                      <div className="lessonTabGroup" role="tablist" aria-label="লেসন ও অনুশীলন ট্যাব">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={lessonTab === 'lesson'}
                          className={'lessonAttachTab' + (lessonTab === 'lesson' ? ' isActive' : '')}
                          onClick={() => {
                            setLessonTab('lesson')
                            window.scrollTo(0, 0)
                          }}
                        >
                          মূল পাঠ
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={lessonTab === 'practice'}
                          className={'lessonAttachTab' + (lessonTab === 'practice' ? ' isActive' : '')}
                          onClick={() => {
                            setLessonTab('practice')
                            window.scrollTo(0, 0)
                          }}
                        >
                          অনুশীলন <span className="tabCount">{marksFormatter.format(currentExercises.length)}</span>
                        </button>
                      </div>
                    )}
                  </div>
                  <header className="lessonHeader">
                    <h1>{currentLesson.title}</h1>
                  </header>
                  {lessonTab === 'practice' && currentExercises.length > 0 ? (
                    <PracticePanel
                      key={currentLesson.id}
                      lessonTitle={currentLesson.title}
                      exercises={currentExercises}
                      instantPatterns={currentLesson.instantPatterns}
                    />
                  ) : (
                    <div className="lessonBody">
                      {currentLesson.sections.map(section => (
                        <section className="lessonSection" key={section.heading}>
                          <h2>{section.heading}</h2>
                          {section.paragraphs.map(paragraph => <p key={paragraph}>{renderRichText(paragraph)}</p>)}
                          {section.visuals?.map((visual, visualIndex) => (
                            <LessonVisualBlock key={section.heading + '-' + visualIndex} visual={visual} />
                          ))}
                        </section>
                      ))}
                    </div>
                  )}
                  <p className="notice" role="status" lang="en">{notice}</p>
                  <div className="lessonBottomBar">
                    {currentExercises.length > 0 ? (
                      <button
                        type="button"
                        className="bottomAttachTab secondaryTab"
                        onClick={() => {
                          setLessonTab(prev => (prev === 'lesson' ? 'practice' : 'lesson'))
                          window.scrollTo(0, 0)
                        }}
                      >
                        {lessonTab === 'lesson' ? (
                          <>অনুশীলন ({marksFormatter.format(currentExercises.length)}টি প্রশ্ন)<Icon name="right" /></>
                        ) : (
                          <><Icon name="left" />মূল পাঠে ফিরুন</>
                        )}
                      </button>
                    ) : <span />}
                    {nextLesson && (
                      <button
                        type="button"
                        className="bottomAttachTab nextLessonTab"
                        onClick={() => navigateBook({ sectionId: currentSection.id, lessonId: nextLesson.id })}
                      >
                        পরবর্তী লেসন: {nextLesson.title}<Icon name="right" />
                      </button>
                    )}
                  </div>
                </article>
              ) : currentSection ? (
                <section className="panel studyView bookContents">
                  <div className="studyStickyBar">
                    <button className="backTab" onClick={() => navigateBook('book', false)}><Icon name="left" />Back to contents</button>
                  </div>
                  <h1 lang="bn">{currentSection.title}</h1>
                  <ol className="lessonList" lang="bn">
                    {currentSection.lessons.map((lesson, index) => (
                      <li key={lesson.id}>
                        <button className="bookCard" onClick={() => navigateBook({ sectionId: currentSection.id, lessonId: lesson.id })}>
                          <span className="iconTile violet"><Icon name="book" /></span>
                          <span><strong>{lesson.title}</strong><small>লেসন {marksFormatter.format(index + 1)}</small></span>
                          <Icon name="right" />
                        </button>
                      </li>
                    ))}
                  </ol>
                  <p className="notice" role="status">{notice}</p>
                </section>
              ) : (
                <section className="panel studyView bookContents">
                  <div className="studyStickyBar">
                    <button className="backTab" onClick={() => navigateBook(null, false)}><Icon name="left" />Back to subject</button>
                  </div>
                  <h1 lang={currentBook.titleLang}>{currentBook.title}</h1>
                  <p className="muted" lang="bn">{currentBook.level}</p>
                  <table className="contentsTable" aria-label="Book contents">
                    <thead><tr><th scope="col">Contents</th><th scope="col">Lessons</th></tr></thead>
                    {currentBook.chapters.map(chapter => (
                      <tbody key={chapter.title} lang="bn">
                        <tr className="chapterHeading"><th scope="rowgroup" colSpan={2}>{chapter.title}</th></tr>
                        {chapter.sections.map(section => typeof section === 'string' ? (
                          <tr className="chapterSection" key={section}><td>{section}</td><td>০</td></tr>
                        ) : (
                          <tr className="chapterSection chapterWithLessons" key={section.id}>
                            <td colSpan={2}><button className="chapterLink" onClick={() => navigateBook({ sectionId: section.id })}
                              aria-label={section.title + ', ' + marksFormatter.format(section.lessons.length) + ' লেসন'}>
                              <span>{section.title}</span><Icon name="right" />
                              <span className="chapterLessonCount">{marksFormatter.format(section.lessons.length)}</span>
                            </button></td>
                          </tr>
                        ))}
                      </tbody>
                    ))}
                  </table>
                  <p className="notice" role="status">{notice}</p>
                </section>
              )
            ) : current ? (
              <section className="panel studyView">
                <div className="studyStickyBar">
                  <button className="backTab" onClick={() => go('Subjects')}><Icon name="left" />All subjects</button>
                  <button className="syllabusTab" aria-haspopup="dialog" onClick={() => {
                    if (canNavigate()) setSyllabusSubjectId(current.id)
                  }}><Icon name="book" />Syllabus</button>
                </div>
                <h1 lang={current.id === 'english' ? 'en' : 'bn'}>{current.name}</h1>
                {currentBook && <button className="bookCard" onClick={() => navigateBook('book')}>
                  <span className="iconTile violet"><Icon name="book" /></span>
                  <span><strong lang={currentBook.titleLang}>{currentBook.title}</strong><small lang="bn">{currentBook.level}</small></span>
                  <Icon name="right" />
                </button>}
                <p className="notice" role="status">{notice}</p>
              </section>
            ) : (
              <>
                {page === 'Dashboard' ? (
                  <>
                    {recentSubject && <button className="panel continueReading" onClick={() => study(recentSubject.id, true)}>
                      <span className="iconTile violet"><Icon name="book" /></span>
                      <span>
                        <strong>Continue reading</strong>
                        <small lang={recentSubject.id === 'english' ? 'en' : 'bn'}>{recentSubject.name}</small>
                      </span>
                      <Icon name="right" />
                    </button>}
                    <section className="hero">
                      <img className="heroArt" src={studyDesk} alt="" />
                      <div className="heroContent">
                        <h1>Study dashboard</h1>
                        <p>Browse the syllabus, start a focus session, and track your study time.</p>
                        <button className="heroButton" onClick={() => go('Subjects')}>Browse subjects<Icon name="right" /></button>
                      </div>
                    </section>
                  </>
                ) : (
                  <div className="pageHeading"><h1>{page}</h1><p className="muted">{sectionDescriptions[page]}</p></div>
                )}

                {page === 'Dashboard' && <>
                  <div className="stats" aria-label="Study summary">
                    {statistics.map(stat => <div className="panel stat" key={stat.label}>
                      <span className={'iconTile ' + stat.accent}><Icon name={stat.icon} /></span>
                      <div className="statText">
                        <p>{stat.label}</p>
                        <strong>{stat.value}</strong>
                        <span>{stat.detail}</span>
                      </div>
                    </div>)}
                  </div>
                  <div className="dashboardGrid">{chart}{focusPanel}</div>
                  <section aria-labelledby="dashboard-subjects">
                    <div className="sectionTitle"><h2 id="dashboard-subjects">Subjects</h2>
                      <button className="textButton" onClick={() => go('Subjects')}>View syllabus<Icon name="right" /></button>
                    </div>
                    {subjectCards}
                  </section>
                </>}

                {page === 'Subjects' && subjectCards}
                {page === 'Progress' && chart}
                {page === 'Study Sessions' && <div className="sessionsGrid">
                  {focusPanel}
                  <section className="panel collection">
                    <h2>Session history</h2>
                    {history.length === 0
                      ? <div className="emptyState"><span className="iconTile blue"><Icon name="clock" /></span>
                        <p className="muted">Your finished sessions will appear here.</p></div>
                      : <ul className="entryList">{history.map((entries, index) => (
                        <li key={entries[0].pomodoro ?? index}>
                          <span>{entries.map(entry => <strong key={entry.subject}>
                            {subjects.find(subject => subject.id === entry.subject)?.name} · {duration(entry.seconds)}
                          </strong>)}
                            <small>{new Date(entries[0].at).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}</small></span>
                          <span className="entryDuration">{duration(entries.reduce((sum, entry) => sum + entry.seconds, 0))}</span>
                        </li>
                      ))}</ul>}
                  </section>
                </div>}
              </>
            )}
          </main>
        </div>
      </div>

      {sound && <div className="audioDock">
        <div><Icon name="audio" /><span title={sound.name}>{sound.name}</span></div>
        <audio src={sound.url} controls loop aria-label="Background audio" />
      </div>}

      {(currentLesson || onBreak) && <aside className={'floatingTimer' + (onBreak ? ' isBreak' : isIdle ? ' isIdle' : '')} aria-label={onBreak ? 'Break timer' : 'Study timer'}>
        <button className={'timerRing floatingRing' + (onBreak ? ' isBreak' : isIdle ? ' isIdle' : '')} aria-expanded={timerControlsOpen} aria-controls="study-timer-controls"
          aria-label={(onBreak ? 'Break timer · ' : 'Timer controls · ') + clock(remaining) + ' remaining'}
          onClick={() => setTimerControlsOpen(value => !value)}>
          {progressRing}
          <span className="timerText"><strong>{clock(remaining)}</strong>
            <span>{!timer ? 'Stopped' : timer.status === 'studying' ? 'Focus' : timer.status === 'break' ? 'Break' : timer.status === 'idle' ? 'Idle' : 'Paused'}</span>
          </span>
        </button>
        <div className="panel floatingTimerControls" id="study-timer-controls" hidden={!timerControlsOpen}>
          <p className="muted" role="status">{timer ? timerStatus[timer.status] + ' · Pomodoro ' +
            (timer.completed + (onBreak ? 0 : 1)) : 'Timer stopped'}</p>
          <div className="actions">
            {!onBreak && <button className="secondary" onClick={togglePause}>{!timer || timer.status === 'paused' ? 'Resume timer' : 'Pause'}</button>}
            {timer && <button className="textButton" onClick={endFocus}>{onBreak ? 'End session' : 'Finish & save'}</button>}
          </div>
        </div>
      </aside>}

      {syllabusSubject && <dialog className="panel syllabusDialog" ref={syllabusDialog} aria-labelledby="syllabus-title"
        onCancel={event => {
          event.preventDefault()
          closeSyllabus()
        }}
        onClick={event => {
          if (event.target === event.currentTarget) closeSyllabus()
        }}>
        <header className="syllabusHeader">
          <h2 id="syllabus-title" lang={syllabusSubject.id === 'english' ? 'en' : 'bn'}>{syllabusSubject.name}</h2>
          <button className="syllabusClose" aria-label="Close syllabus" onClick={closeSyllabus}>
            <Icon name="close" />
          </button>
        </header>
        <div className="syllabusTopics" tabIndex={0} role="region" aria-label="Topics and subtopics"
          lang={syllabusSubject.id === 'english' || syllabusSubject.id === 'ethics' ? 'en' : 'bn'}>
          <TopicList topics={syllabusTopics[syllabusSubject.id]} />
        </div>
      </dialog>}

      <nav className={'dock' + (position && position.x < 172 ? ' nearLeft' : '') + (opensUp ? ' opensUp' : '')}
        aria-label="Quick navigation"
        onPointerEnter={event => {
          if (event.pointerType !== 'mouse' || pinned) return
          updateDockDirection(event.currentTarget.getBoundingClientRect().bottom)
          setHovered(true)
        }}
        onPointerLeave={() => setHovered(false)}
        style={position ? {
          left: 'clamp(8px, ' + position.x + 'px, calc(100vw - 50px))',
          top: 'clamp(8px, ' + position.y + 'px, calc(100dvh - 112px))',
          right: 'auto',
        } : undefined}>
        <button ref={dockButton} className="dockToggle" aria-label={pinned ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open} aria-controls="quick-links" onPointerDown={grabDock} onPointerMove={moveDock} onPointerUp={releaseDock}
          onPointerCancel={() => { drag.current = null }} onClick={event => {
            if (!skipDockClick.current || event.detail === 0) {
              updateDockDirection(event.currentTarget.getBoundingClientRect().bottom)
              setHovered(false)
              setPinned(value => !value)
            }
            skipDockClick.current = false
          }}><Icon name={pinned ? 'close' : 'menu'} /></button>
        <div className="quickLinks" id="quick-links" hidden={!open}>
          <div className="quickPanel">
            {pages.map(item => (
              <button key={item.label} aria-current={activePage === item.label ? 'page' : undefined}
                onClick={() => go(item.label)}>
                <Icon name={item.icon} /><span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>
    </>
  )
}

export default App
