import { QUEUE_TARGET, ROUND_SIZE, SWEEP_EVERY_HOURS, SWEEP_SLOW_HOURS } from './constants'

export type SearchPace = 'fast' | 'slow' | 'paused'

// How hard to look for new headlines, given how many confirmed ones are already queued.
// Fast while the queue can't fill a round, slow until it holds QUEUE_TARGET, then paused so
// Grok tokens aren't spent on headlines that would sit in the queue for days.
export function searchPace(queued: number): SearchPace {
  if (queued >= QUEUE_TARGET) return 'paused'
  if (queued >= ROUND_SIZE) return 'slow'
  return 'fast'
}

export function sweepEveryHours(queued: number) {
  const pace = searchPace(queued)
  if (pace === 'paused') return null
  return pace === 'slow' ? SWEEP_SLOW_HOURS : SWEEP_EVERY_HOURS
}
