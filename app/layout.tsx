import type { Metadata, Viewport } from 'next'
import { Newsreader, Outfit } from 'next/font/google'
import { headers } from 'next/headers'
import { BootScripts } from '@/components/boot-scripts'
import { roundContext } from '@/lib/roundview'
import './globals.css'
import './play-fx.css'
import './results-fx.css'
import './home-fx.css'
import './skins.css'
import './share-link.css'
import './vault.css'
import './skin-fx.css'

const sans = Outfit({ subsets: ['latin'], display: 'swap', variable: '--font-sans' })
const serif = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-serif',
})

export async function generateMetadata(): Promise<Metadata> {
  const configured = (process.env.PUBLIC_ORIGIN || 'https://headlineguessr.com').trim()
  let metadataBase = new URL('https://headlineguessr.com')
  try { metadataBase = new URL(configured) } catch { metadataBase = new URL('https://headlineguessr.com') }
  const description = 'A daily round of crime headlines. Guess the perpetrator’s ethnicity, one card at a time.'
  return {
    title: 'Headline Guessr',
    description,
    icons: { icon: '/favicon.svg' },
    metadataBase,
    openGraph: {
      title: 'Headline Guessr',
      description,
      url: metadataBase.origin,
      siteName: 'Headline Guessr',
      type: 'website',
      images: [{ url: '/og.png', width: 2400, height: 1260, alt: 'Headline Guessr' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Headline Guessr',
      description,
      images: ['/og.png'],
    },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4efe6' },
    { media: '(prefers-color-scheme: dark)', color: '#141311' },
  ],
}

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

function bodyClass(path: string) {
  if (path.startsWith('/game')) return 'page-game'
  if (path.startsWith('/results') || path.startsWith('/hint')) return 'page-results'
  if (path.startsWith('/admin')) return 'page-admin'
  if (path.startsWith('/s/')) return 'page-share'
  return 'page-home'
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers()
  const path = headerList.get('x-pathname') || '/'
  const round = roundContext()
  const requested = headerList.get('x-round-day') || ''
  const roundDay = /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : round.roundDay
  return (
    <html lang="en" className={`js ${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <body className={bodyClass(path)} data-round-day={roundDay} suppressHydrationWarning>
        {/* First page of a visit plays the full intro; later pages get a quick wipe. CSS hides the curtain on its own. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{var d=document.documentElement;if(sessionStorage.getItem('hg-intro'))d.classList.add('hg-quick');sessionStorage.setItem('hg-intro','1')}catch(e){}try{var k=localStorage.getItem('hg-skin');if(k&&/^[a-z]{3,12}$/.test(k)&&k!=='classic')document.body.setAttribute('data-skin',k)}catch(e){}",
          }}
        />
        <div className="curtain" aria-hidden="true">
          <div className="curtain-half is-top" />
          <div className="curtain-half is-bottom" />
          <div className="curtain-core">
            <div className="curtain-bug"><span /><span /><span /><span /></div>
            <p className="curtain-word">Headline <em>Guessr</em></p>
            <div className="curtain-ink"><span /></div>
            <p className="curtain-line">Setting today’s edition</p>
          </div>
        </div>
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <div className="sheet" id="stats-sheet" hidden>
          <div className="sheet-card" role="dialog" aria-modal="true" aria-labelledby="stats-title">
            <div className="sheet-head">
              <h2 id="stats-title">Your desk</h2>
              <button type="button" className="quiet" id="stats-close">Close</button>
            </div>
            <p className="sheet-empty" id="stats-empty" hidden>Finish a round and this desk fills in.</p>
            <div id="stats-body" hidden>
              <div className="hx-level" id="desk-level" hidden>
                <div className="hx-level-disc" aria-hidden="true"><span id="desk-level-num">1</span></div>
                <div className="hx-level-text">
                  <p className="hx-level-kicker">Level <span id="desk-level-label">1</span> · <span id="desk-xp">0</span> XP</p>
                  <p className="hx-level-title" id="desk-level-title">Intern</p>
                  <div className="hx-bar" aria-hidden="true"><span className="hx-bar-fill" id="desk-level-bar" /></div>
                  <p className="hx-level-next" id="desk-level-next"></p>
                </div>
              </div>
              <div className="stat-row">
                <p><strong id="stat-played">0</strong><span>Played</span></p>
                <p><strong id="stat-streak">0</strong><span>Streak</span></p>
                <p><strong id="stat-best">0</strong><span>Best</span></p>
                <p><strong id="stat-sweeps">0</strong><span>Sweeps</span></p>
              </div>
              <section className="px-weekbox" id="desk-week" aria-label="This week" hidden></section>
            </div>
            <section className="hx-badges" id="desk-badges" aria-labelledby="desk-badges-title" hidden>
              <div className="hx-badges-head">
                <h3 id="desk-badges-title">Badges</h3>
                <p className="hx-badges-count" id="desk-badges-count"></p>
              </div>
              <p className="hx-badges-next" id="desk-badges-next"></p>
              <ul className="hx-badge-grid" id="desk-badge-grid"></ul>
            </section>
            <section className="px-skins" id="desk-skins" aria-labelledby="desk-skins-title" hidden></section>
            <div id="stats-more" hidden>
              <p className="most" id="stats-most"></p>
              <ol className="career-ranks" id="career-ranks"></ol>
              <div className="editions" id="editions"></div>
            </div>
            <p className="colophon">Kept on this browser.</p>
          </div>
        </div>
        <BootScripts src="/rum.js,/desk.js?v=5,/fx.js?v=4,/vault.js?v=4,/home-fx.js?v=7" />
      </body>
    </html>
  )
}
