import type { Metadata } from 'next'
import { BootScripts } from '@/components/boot-scripts'
import { liveRound, resultForDay } from '@/lib/roundview'
import { currentSession } from '@/lib/session'
import { readShare, shareView, marksOf } from '@/lib/share'
import { readArchive } from '@/lib/store'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const share = readShare(id)
  if (!share) return { title: 'Headline Guessr' }
  const { tier, label, sweep } = shareView(share)
  const title = sweep
    ? `Clean sweep! ${share.score}/${share.total} on Headline Guessr — can you match it?`
    : `${share.score}/${share.total} on Headline Guessr — can you beat it?`
  const description = `${label} · ${tier.title}. Same ${share.total} headlines, no spoilers. Take the challenge.`
  return {
    title,
    description,
    openGraph: { title, description, type: 'website', url: `/s/${share.id}`, siteName: 'Headline Guessr' },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: false },
  }
}

function challengeHref(day: string, id: string) {
  const live = liveRound()
  if (live?.refreshedOn === day) return `/game?vs=${id}`
  if (readArchive(day)?.cards.length) return `/game?day=${day}&vs=${id}`
  return ''
}

export default async function SharePage({ params }: Props) {
  const { id } = await params
  const share = readShare(id)
  if (!share) {
    return (
      <div className="frame">
        <header className="topbar">
          <a className="mark" href="/">Headline <em>Guessr</em></a>
        </header>
        <main id="main" className="vs-page">
          <div className="vs-card">
            <p className="kicker">Challenge</p>
            <h1 className="vs-title">That link has expired.</h1>
            <div className="actions"><a className="play-btn" href="/">Play today’s round</a></div>
          </div>
        </main>
      </div>
    )
  }
  const { data } = await currentSession()
  const { tier, label, sweep, pace } = shareView(share)
  const href = challengeHref(share.day, share.id)
  const mine = resultForDay(data, share.day)
  const myMarks = mine ? marksOf(mine) : null
  const myScore = myMarks && myMarks.length === share.total ? myMarks.filter(Boolean).length : null
  const diff = myScore == null ? 0 : myScore - share.score
  const verdict = myScore == null
    ? ''
    : diff > 0 ? `You beat them by ${diff}` : diff < 0 ? `They beat you by ${-diff}` : 'Dead heat'
  return (
    <div className="frame">
      <header className="topbar">
        <a className="mark" href="/">Headline <em>Guessr</em></a>
        <p className="dateline">{label}</p>
      </header>
      <main id="main" className="vs-page">
        <div className={`vs-card${sweep ? ' is-sweep' : ''}`} data-score={share.score} data-total={share.total}>
          <div className="vs-rays" aria-hidden="true" />
          <p className="kicker vs-kicker">{sweep ? 'A clean sweep was shared with you' : 'You’ve been challenged'}</p>
          <p className="vs-score" aria-label={`${share.score} out of ${share.total}`}>
            <span className="vs-num">{share.score}</span><span className="vs-of">/{share.total}</span>
          </p>
          {sweep && <p className="perfect">Clean sweep</p>}
          <div className="share vs-tiles" aria-hidden="true">
            {share.marks.map((right, index) => (
              <span
                key={index}
                className={`share-tile ${right ? 'is-right' : 'is-wrong'}${sweep ? ' is-sweep' : ''}`}
                style={{ animationDelay: `calc(var(--intro, 0s) + ${300 + index * 80}ms)` }}
              />
            ))}
          </div>
          <p className="vs-rank">They’re a <strong className={`is-${tier.id}`}>{tier.title}</strong></p>
          {(pace || share.streak > 1) && (
            <p className="vs-meta">
              {pace && <span>⏱ {pace}</span>}
              {share.streak > 1 && <span>🔥 {share.streak}-day streak</span>}
            </p>
          )}
          {verdict && (
            <p className={`vs-verdict ${diff > 0 ? 'is-win' : diff < 0 ? 'is-loss' : 'is-tie'}`}>
              {verdict} · you got {myScore}/{share.total}
            </p>
          )}
          <div className="actions vs-actions">
            {href ? (
              <a className="play-btn vs-go" href={href}>
                {myScore == null ? (sweep ? 'Challenge their sweep' : 'Challenge their score') : 'Rematch'}
              </a>
            ) : (
              <a className="play-btn" href="/">Play today’s round</a>
            )}
            {myScore != null && <a className="btn btn-ghost" href={`/results?day=${share.day}`}>Your result</a>}
          </div>
          <p className="vs-note">
            {href ? `Same ${share.total} headlines they played. Answers stay hidden until you finish.` : 'That round has closed, but today’s is live.'}
          </p>
        </div>
      </main>
      <BootScripts src="/sound.js?v=10,/share-link.js?v=1" />
    </div>
  )
}
