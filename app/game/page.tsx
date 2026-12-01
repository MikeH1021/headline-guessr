import { BootScripts } from '@/components/boot-scripts'
import { ETHNICITIES } from '@/lib/constants'
import { HeadlineError } from '@/lib/errors'
import { buildRound, liveRound, playableDay, resultForDay, roundContext, storiesFor } from '@/lib/roundview'
import { currentSession } from '@/lib/session'
import { readShare } from '@/lib/share'
import { readArchive, saveSession } from '@/lib/store'
import { isBanner } from '@/lib/text'

export const metadata = { title: 'Play — Headline Guessr' }

export default async function GamePage({ searchParams }: { searchParams: Promise<{ day?: string; vs?: string }> }) {
  const params = await searchParams
  const day = playableDay(params.day)
  const { id, data } = await currentSession()
  const saved = day ? readArchive(day) : liveRound()
  const round = roundContext(saved)
  const challenge = params.vs ? readShare(params.vs) : null
  let rival: { id: string; score: number } | null = null
  let error = ''
  let priorScore: number | null = null
  let cards: { source: string; headline: string; answer: string }[] = []
  try {
    const dealt = buildRound(day)
    const playKey = saved?.refreshedOn || day
    const last = playKey ? resultForDay(data, playKey) : null
    const lastTotal = last && Array.isArray(last.answers) && last.answers.length
      ? last.answers.length
      : last && Array.isArray(last.userAnswers) ? last.userAnswers.length : 0
    if (last && lastTotal === dealt.length && last.score >= 0 && last.score <= dealt.length) priorScore = last.score
    data.stories = storiesFor(dealt)
    data.correctAnswers = dealt.map((card) => card.ethnicity)
    data.playDay = saved?.refreshedOn || day
    saveSession(id, data)
    cards = dealt.map((card) => ({ source: card.source, headline: card.headline, answer: card.ethnicity }))
    // Only chase a friend's score on the same round they played.
    if (challenge && playKey && challenge.day === playKey && challenge.total === dealt.length) {
      rival = { id: challenge.id, score: challenge.score }
      priorScore = challenge.score >= 1 ? challenge.score : null
    }
  } catch (err) {
    error = err instanceof HeadlineError ? err.message : 'Today’s round is not ready yet.'
  }
  return (
    <div className="frame play">
      <header className="topbar">
        <a className="mark" href="/">Headline <em>Guessr</em></a>
        {cards.length > 0 && <p className="count" id="count" aria-live="polite">1 of {cards.length}</p>}
      </header>
      <main id="main" className="stage-wrap">
        <div className="board">
          {round.roundLabel && <p className="dateline">{round.roundLabel}</p>}
          {error && (
            <div className="panel">
              <p>{error}</p>
            </div>
          )}
          {cards.length > 0 && (
            <>
              <p className="instructions">Guess the ethnicity of the perpetrator. <span className="keys">Keys 1–5, then Enter.</span></p>
              {priorScore != null && priorScore >= 1 && (
                <p className="chase" id="chase" aria-live="polite">
                  {rival
                    ? (priorScore === cards.length ? 'Match their sweep' : `Beat their ${priorScore}`)
                    : (priorScore === cards.length ? 'Hold the sweep' : `Beat ${priorScore}`)}
                </p>
              )}
              <div className="progress">
                <ol className="pips" aria-hidden="true">
                  {cards.map((card, index) => (
                    <li key={`${card.headline}-${index}`} className={`pip${index === 0 ? ' is-current' : ''}`} />
                  ))}
                </ol>
                <p className="pace-live" id="pace-live" hidden></p>
                <p className="tally" id="tally" aria-live="polite"></p>
              </div>
              <form
                method="post"
                action="/play"
                id="game-form"
                autoComplete="off"
                tabIndex={-1}
                data-prior={priorScore == null ? undefined : String(priorScore)}
                data-vs={rival ? rival.id : undefined}
                data-vs-score={rival ? String(rival.score) : undefined}
              >
                {/* Which round these answers are for, so scoring never depends on the last page this session loaded. */}
                <input type="hidden" name="day" value={day} />
                <input type="hidden" name="round" value={saved?.refreshedOn || day} />
                <div className="stage" id="stage">
                  {cards.map((card, index) => (
                    <section
                      key={`${card.source}-${index}`}
                      className={`card${index === 0 ? ' is-active' : ''}`}
                      data-answer={card.answer}
                    >
                      <div className="story">
                        <div className="story-mast">
                          <p className="source">{card.source}</p>
                          <p className="folio" aria-hidden="true">{String(index + 1).padStart(2, '0')}</p>
                        </div>
                        <h2 className={`headline${isBanner(card.headline) ? ' is-banner' : ''}`} tabIndex={-1}>{card.headline}</h2>
                      </div>
                      <div className="choices" role="group" aria-label="Ethnicity">
                        {ETHNICITIES.map((choice, choiceIndex) => (
                          <button key={choice} type="button" className="choice" data-value={choice} aria-pressed="false">
                            <span>{choice}</span>
                            <kbd aria-hidden="true">{choiceIndex + 1}</kbd>
                          </button>
                        ))}
                      </div>
                      <p className="miss" aria-live="polite"></p>
                      <button
                        type={index === cards.length - 1 ? 'submit' : 'button'}
                        className="lock"
                        data-label={index === cards.length - 1 ? 'Finish' : 'Lock in'}
                      >
                        {index === cards.length - 1 ? 'Finish' : 'Lock in'}
                      </button>
                      <select className="fallback" name="answer" aria-label="Ethnicity" defaultValue="">
                        <option value="">Select ethnicity</option>
                        {ETHNICITIES.map((choice) => (
                          <option key={choice} value={choice}>{choice}</option>
                        ))}
                      </select>
                    </section>
                  ))}
                </div>
                <button className="play-btn finish-fallback" type="submit">Finish</button>
              </form>
            </>
          )}
        </div>
      </main>
      {cards.length > 0 && (
        <>
          <BootScripts src="/sound.js?v=10,/game.js?v=27,/play-fx.js?v=3,/play-juice.js?v=2" />
        </>
      )}
    </div>
  )
}
