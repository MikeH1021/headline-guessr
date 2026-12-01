import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { ETHNICITIES } from '@/lib/constants'
import { clientKey, tooMany } from '@/lib/limit'
import { ordinal } from '@/lib/scoring'
import { liveRound, playableDay, storiesFor } from '@/lib/roundview'
import { loadSession, readArchive, recordPercentile, saveSession, type StoredRound } from '@/lib/store'
import { publicUrl } from '@/lib/public-url'
import { SESSION_COOKIE } from '@/lib/session'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const jar = await cookies()
  const id = jar.get(SESSION_COOKIE)?.value || ''
  const session = id ? loadSession(id) : null
  const form = await request.formData()
  const answers = form.getAll('answer').map((value) => String(value))
  const allowed = new Set<string>(ETHNICITIES)
  // The form names its round. A session only remembers the last game page it loaded, and
  // another tab or a browser preload of /game can swap that for today's round mid-play.
  const day = playableDay(form.get('day'))
  const roundKey = playableDay(form.get('round')) || day
  const replay = day ? `/game?day=${day}` : '/game'
  if (session && roundKey && (session.playDay !== roundKey || session.correctAnswers.length !== answers.length)) {
    let saved: StoredRound | null = null
    if (day) saved = readArchive(day)
    else {
      const live = liveRound()
      saved = live?.refreshedOn === roundKey ? live : readArchive(roundKey)
    }
    if (saved?.cards.length) {
      session.correctAnswers = saved.cards.map((card) => card.ethnicity)
      session.stories = storiesFor(saved.cards)
      session.playDay = saved.refreshedOn || roundKey
    }
  }
  const correct = session?.correctAnswers || []
  if (!session || !id || !correct.length || answers.length !== correct.length || answers.some((guess) => !allowed.has(guess))) {
    return NextResponse.redirect(publicUrl(request, replay), 303)
  }
  if (tooMany(`play:${id}`, 8, 10 * 60 * 1000) || tooMany(`play:${clientKey(request)}`, 300, 10 * 60 * 1000)) {
    return NextResponse.redirect(publicUrl(request, replay), 303)
  }
  const score = answers.reduce((sum, guess, index) => sum + (guess === correct[index] ? 1 : 0), 0)
  const recorded = recordPercentile(score, correct.length, id, session.playDay || '')
  const roundDay = recorded.roundKey.split(':')[0]
  const result = {
    score,
    percentile: recorded.percentile,
    ordinal: ordinal(recorded.percentile),
    plays: recorded.plays,
    counts: recorded.counts,
    userAnswers: answers,
    answers: correct,
    stories: session.stories,
    roundKey: recorded.roundKey,
    roundDay,
  }
  session.plays = { ...(session.plays || {}), [roundDay]: result }
  // Only today's round is "the" result; an old round lives under its own day.
  if (!day) session.lastResult = result
  saveSession(id, session)
  return NextResponse.redirect(publicUrl(request, day ? `/results?day=${day}` : '/results'), 303)
}
