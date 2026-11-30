import crypto from 'crypto'
import { db } from './db'
import { rankForScore } from './scoring'
import { roundLabel } from './time'
import type { LastResult } from './types'

// A shared score: the day, the score and the right/wrong pattern only. Never the guesses or answers.
export type Share = {
  id: string
  day: string
  score: number
  total: number
  marks: boolean[]
  paceMs: number
  streak: number
}

const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'

function newId() {
  const bytes = crypto.randomBytes(8)
  let id = ''
  for (const byte of bytes) id += ALPHABET[byte % ALPHABET.length]
  return id
}

export function validShareId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]{6,12}$/.test(value)
}

export function resultDay(result: LastResult | null | undefined) {
  if (!result) return ''
  const day = result.roundDay || result.roundKey.split(':')[0] || ''
  return roundLabel(day).roundDay
}

export function marksOf(result: LastResult) {
  const answers = result.answers || []
  const guesses = result.userAnswers || []
  if (!answers.length || guesses.length !== answers.length) return null
  return guesses.map((guess, index) => guess === answers[index])
}

function clampInt(value: unknown, min: number, max: number) {
  const number = Math.trunc(Number(value))
  if (!Number.isFinite(number)) return 0
  return Math.min(max, Math.max(min, number))
}

// One link per player, day and result. Sharing the same result again returns the same link.
export function createShare(owner: string, result: LastResult, extra: { paceMs?: unknown; streak?: unknown } = {}) {
  const day = resultDay(result)
  const marks = marksOf(result)
  if (!day || !marks) return null
  const score = marks.filter(Boolean).length
  const pattern = marks.map((mark) => (mark ? 'r' : 'w')).join('')
  const paceMs = clampInt(extra.paceMs, 0, 60 * 60 * 1000)
  const streak = clampInt(extra.streak, 0, 10000)
  const database = db()
  const existing = database.prepare(
    'SELECT id FROM shares WHERE owner = ? AND day = ? AND marks = ? ORDER BY created_at DESC LIMIT 1',
  ).get(owner, day, pattern) as { id: string } | undefined
  if (existing) {
    if (paceMs || streak) {
      database.prepare('UPDATE shares SET pace_ms = CASE WHEN ? > 0 THEN ? ELSE pace_ms END, streak = MAX(streak, ?) WHERE id = ?')
        .run(paceMs, paceMs, streak, existing.id)
    }
    return existing.id
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const id = newId()
    try {
      database.prepare(
        'INSERT INTO shares (id, owner, day, score, total, marks, pace_ms, streak, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ).run(id, owner, day, score, marks.length, pattern, paceMs, streak, Date.now())
      return id
    } catch {
      /* Id collision: try another. */
    }
  }
  return null
}

export function readShare(id: string): Share | null {
  if (!validShareId(id)) return null
  const row = db().prepare('SELECT id, day, score, total, marks, pace_ms, streak FROM shares WHERE id = ?').get(id) as
    | { id: string; day: string; score: number; total: number; marks: string; pace_ms: number; streak: number }
    | undefined
  if (!row) return null
  return {
    id: row.id,
    day: row.day,
    score: row.score,
    total: row.total,
    marks: Array.from(row.marks).map((mark) => mark === 'r'),
    paceMs: row.pace_ms,
    streak: row.streak,
  }
}

export function shareView(share: Share) {
  const tier = rankForScore(share.score, share.total)
  const label = roundLabel(share.day).label
  const sweep = share.total > 0 && share.score === share.total
  const seconds = share.paceMs ? Math.max(1, Math.round(share.paceMs / 1000)) : 0
  const pace = seconds ? (seconds >= 60 ? `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s` : `${seconds}s`) : ''
  return { tier, label, sweep, pace }
}
