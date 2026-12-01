import { NextResponse } from 'next/server'
import { clientKey, tooMany } from '@/lib/limit'
import { publicUrl } from '@/lib/public-url'
import { currentResult, playableDay, resultForDay } from '@/lib/roundview'
import { currentSession } from '@/lib/session'
import { createShare } from '@/lib/share'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Makes (or reuses) a share link for this player's result. The result comes from the server-side
// session, so a link can't claim a score that wasn't played.
export async function POST(request: Request) {
  if (tooMany(`share:${clientKey(request)}`, 30, 60_000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 })
  }
  let body: Record<string, unknown> = {}
  try {
    const raw = await request.text()
    if (raw.length > 2000) return NextResponse.json({ error: 'Bad request.' }, { status: 400 })
    body = raw ? JSON.parse(raw) : {}
  } catch {
    body = {}
  }
  const { id, data } = await currentSession()
  const day = playableDay(body.day)
  const result = day ? resultForDay(data, day) : currentResult(data)
  if (!result) return NextResponse.json({ error: 'Finish a round first.' }, { status: 404 })
  const shareId = createShare(id, result, { paceMs: body.paceMs, streak: body.streak })
  if (!shareId) return NextResponse.json({ error: 'That result cannot be shared.' }, { status: 404 })
  return NextResponse.json({ id: shareId, url: publicUrl(request, `/s/${shareId}`).toString() })
}
