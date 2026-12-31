import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export const pomodoroSets = [
  { id: 'short', name: 'Short', focus: 15, rest: 3, longRest: 10 },
  { id: 'classic', name: 'Classic', focus: 25, rest: 5, longRest: 15 },
  { id: 'extended', name: 'Extended', focus: 45, rest: 10, longRest: 20 },
  { id: 'deep', name: 'Deep focus', focus: 60, rest: 10, longRest: 25 },
] as const

const IDLE_PAUSE_MS = 60_000

type Preset = (typeof pomodoroSets)[number]
export type FocusSegment = { subject: string; seconds: number }
type Cycle = {
  preset: Preset
  focusLeft: number
  subjects: Map<string, number>
  completed: number
  paused: boolean
  breakUntil: number
}
type Runtime = {
  cycle: Cycle | null
  checkedAt: number
  lastActivityAt: number
  idle: boolean
  foreground: boolean
  subjectId?: string | null
  inactiveSince?: number
  preset: Preset
}
type Timer = {
  status: 'studying' | 'idle' | 'waiting' | 'paused' | 'break'
  remaining: number
  total: number
  completed: number
}

function breakLength(cycle: Cycle) {
  return (cycle.completed % 4 === 0 ? cycle.preset.longRest : cycle.preset.rest) * 60_000
}

function newCycle(preset: Preset, completed = 0): Cycle {
  return { preset, focusLeft: preset.focus * 60_000, subjects: new Map(), completed, paused: false, breakUntil: 0 }
}

function focusSegments(subjects: Map<string, number>): FocusSegment[] {
  // Round the combined time once while preserving each subject's share.
  let total = 0
  return Array.from(subjects, ([subject, elapsed]) => {
    const previous = Math.floor(total / 1000)
    total += elapsed
    return { subject, seconds: Math.floor(total / 1000) - previous }
  }).filter(segment => segment.seconds > 0)
}

function snapshot(runtime: Runtime): Timer | null {
  const cycle = runtime.cycle
  if (!cycle) return null
  if (cycle.breakUntil) {
    return {
      status: 'break',
      remaining: Math.ceil(Math.max(0, cycle.breakUntil - runtime.checkedAt) / 1000),
      total: breakLength(cycle) / 1000,
      completed: cycle.completed,
    }
  }
  const status = cycle.paused
    ? 'paused'
    : !runtime.foreground || !runtime.subjectId
      ? 'waiting'
      : runtime.idle
        ? 'idle'
        : 'studying'
  return { status, remaining: Math.ceil(cycle.focusLeft / 1000), total: cycle.preset.focus * 60, completed: cycle.completed }
}

export function useStudyTimer(subjectId: string | null, preset: Preset, saveFocus: (segments: FocusSegment[]) => void) {
  const state = useRef<Runtime>({
    cycle: null,
    checkedAt: 0,
    lastActivityAt: 0,
    idle: false,
    foreground: false,
    preset,
  })
  const [timer, setTimer] = useState<Timer | null>(null)

  const publish = useCallback(() => {
    const next = snapshot(state.current)
    setTimer(previous => previous?.status === next?.status && previous?.remaining === next?.remaining &&
      previous?.total === next?.total && previous?.completed === next?.completed ? previous : next)
  }, [])

  const advance = useCallback((at: number) => {
    at = Math.floor(at)
    const runtime = state.current
    const previous = runtime.checkedAt
    runtime.checkedAt = at
    const cycle = runtime.cycle
    if (!cycle) return

    if (cycle.breakUntil) {
      if (at >= cycle.breakUntil) {
        runtime.cycle = newCycle(runtime.preset, cycle.completed)
        runtime.inactiveSince = undefined
        runtime.lastActivityAt = at
        runtime.idle = false
      }
      return
    }

    const subject = runtime.subjectId
    if (!cycle.paused && runtime.foreground && subject && !runtime.idle) {
      if (at - runtime.lastActivityAt >= IDLE_PAUSE_MS) {
        runtime.idle = true
      }
    }

    if (cycle.paused || !runtime.foreground || !subject || runtime.idle) {
      runtime.inactiveSince ??= previous
      if (at - runtime.inactiveSince > 300_000 && (cycle.subjects.size || cycle.completed)) {
        const segments = focusSegments(cycle.subjects)
        if (segments.length) saveFocus(segments)
        runtime.cycle = newCycle(runtime.preset)
        runtime.cycle.paused = cycle.paused
      }
      return
    }

    runtime.inactiveSince = undefined
    const elapsed = Math.min(cycle.focusLeft, Math.max(0, at - previous))
    cycle.subjects.set(subject, (cycle.subjects.get(subject) ?? 0) + elapsed)
    cycle.focusLeft -= elapsed
    if (cycle.focusLeft === 0) {
      saveFocus(focusSegments(cycle.subjects))
      cycle.completed++
      cycle.breakUntil = at + breakLength(cycle)
    }
  }, [saveFocus])

  useLayoutEffect(() => {
    const at = performance.now()
    advance(at)
    const runtime = state.current
    const enteredLesson = Boolean(subjectId && !runtime.subjectId)
    runtime.preset = preset
    runtime.subjectId = subjectId
    if (enteredLesson) {
      runtime.lastActivityAt = at
      runtime.idle = false
    }
    if (subjectId && !runtime.cycle) {
      runtime.cycle = newCycle(preset)
      runtime.foreground = document.visibilityState === 'visible' && document.hasFocus()
      runtime.lastActivityAt = at
      runtime.idle = false
    }
    publish()
  }, [advance, preset, publish, subjectId])

  const running = timer !== null
  useEffect(() => {
    if (!running) return

    function syncForeground(event?: Event) {
      const now = performance.now()
      advance(now)
      const active = event?.type !== 'blur' && document.visibilityState === 'visible' && document.hasFocus()
      state.current.foreground = active
      if (active) {
        state.current.lastActivityAt = now
        state.current.idle = false
      }
      publish()
    }

    function recordActivity() {
      const runtime = state.current
      const now = Math.floor(performance.now())
      runtime.lastActivityAt = now
      if (runtime.idle) {
        runtime.idle = false
        runtime.checkedAt = now
        publish()
      }
    }

    function tick() {
      advance(performance.now())
      publish()
    }

    syncForeground()
    const interval = window.setInterval(tick, 250)
    document.addEventListener('visibilitychange', syncForeground)
    window.addEventListener('focus', syncForeground)
    window.addEventListener('blur', syncForeground)
    const activityEvents = ['scroll', 'wheel', 'keydown', 'pointerdown', 'pointermove', 'touchstart', 'click', 'study-activity'] as const
    activityEvents.forEach(eventName => window.addEventListener(eventName, recordActivity, { passive: true }))
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', syncForeground)
      window.removeEventListener('focus', syncForeground)
      window.removeEventListener('blur', syncForeground)
      activityEvents.forEach(eventName => window.removeEventListener(eventName, recordActivity))
    }
  }, [advance, publish, running])

  function togglePause() {
    const now = performance.now()
    advance(now)
    const runtime = state.current
    if (!runtime.cycle && runtime.subjectId) {
      runtime.cycle = newCycle(runtime.preset)
      runtime.lastActivityAt = now
      runtime.idle = false
    } else if (runtime.cycle && !runtime.cycle.breakUntil) {
      runtime.cycle.paused = !runtime.cycle.paused
      if (!runtime.cycle.paused) {
        runtime.lastActivityAt = now
        runtime.idle = false
      }
    }
    publish()
  }

  function finish() {
    advance(performance.now())
    const cycle = state.current.cycle
    if (!cycle) return false
    const segments = cycle.breakUntil ? [] : focusSegments(cycle.subjects)
    if (segments.length) saveFocus(segments)
    state.current.cycle = null
    state.current.inactiveSince = undefined
    state.current.idle = false
    publish()
    return cycle.completed > 0 || segments.length > 0
  }

  function canNavigate() {
    advance(performance.now())
    publish()
    return true
  }

  return { timer, finish, togglePause, canNavigate }
}
