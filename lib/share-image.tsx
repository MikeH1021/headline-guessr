import fs from 'fs/promises'
import path from 'path'
import { ImageResponse } from 'next/og'
import { readShare, shareView } from './share'

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 }

const PAPER = '#f4efe6'
const INK = '#1b1916'
const RED = '#c4301f'
const GREEN = '#1f6b3a'
const WRONG = '#a8322a'

let fonts: Promise<{ name: string; data: Buffer; weight: 600 | 700 | 800; style: 'normal' | 'italic' }[]> | null = null

function loadFonts() {
  if (!fonts) {
    const dir = path.join(process.cwd(), 'public', 'fonts')
    const read = (file: string) => fs.readFile(path.join(dir, file))
    fonts = Promise.all([
      read('newsreader-latin-700-normal.ttf'),
      read('newsreader-latin-700-italic.ttf'),
      read('outfit-latin-800-normal.ttf'),
      read('outfit-latin-600-normal.ttf'),
    ]).then(([serif, serifItalic, sansHeavy, sans]) => [
      { name: 'Newsreader', data: serif, weight: 700 as const, style: 'normal' as const },
      { name: 'Newsreader', data: serifItalic, weight: 700 as const, style: 'italic' as const },
      { name: 'Outfit', data: sansHeavy, weight: 800 as const, style: 'normal' as const },
      { name: 'Outfit', data: sans, weight: 600 as const, style: 'normal' as const },
    ]).catch((err) => {
      fonts = null
      throw err
    })
  }
  return fonts
}

function Logo({ size }: { size: number }) {
  const cell = size * 0.36
  const gap = size * 0.08
  const colors = [RED, '#ffffff', '#ffffff', GREEN]
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', width: size, height: size, padding: size * 0.1, gap, background: INK, borderRadius: size * 0.22 }}>
      {colors.map((color, index) => (
        <div key={index} style={{ width: cell, height: cell, background: color, borderRadius: cell * 0.22 }} />
      ))}
    </div>
  )
}

function Mark({ right, size }: { right: boolean; size: number }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: size * 0.18,
        background: right ? GREEN : WRONG,
        boxShadow: `0 ${Math.round(size * 0.08)}px 0 ${right ? '#134726' : '#6f1f19'}`,
      }}
    >
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24">
        {right
          ? <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#ffffff" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
          : <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="#ffffff" strokeWidth={3.6} strokeLinecap="round" />}
      </svg>
    </div>
  )
}

export async function shareImage(id: string) {
  const share = readShare(id)
  const loaded = await loadFonts()
  if (!share) {
    return new ImageResponse(
      (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: PAPER, color: INK, gap: 28 }}>
          <Logo size={120} />
          <div style={{ display: 'flex', fontFamily: 'Newsreader', fontWeight: 700, fontSize: 96 }}>
            Headline <span style={{ color: RED, fontStyle: 'italic', marginLeft: 22 }}>Guessr</span>
          </div>
        </div>
      ),
      { ...SHARE_IMAGE_SIZE, fonts: loaded },
    )
  }
  const { tier, label, sweep, pace } = shareView(share)
  const perRow = share.total > 5 ? Math.ceil(share.total / 2) : share.total
  const tile = perRow > 4 ? 76 : 92
  const gap = 14
  const extras = [pace ? `in ${pace}` : '', share.streak > 1 ? `${share.streak}-day streak` : ''].filter(Boolean).join('   ·   ')
  const rows: boolean[][] = []
  for (let index = 0; index < share.marks.length; index += perRow) rows.push(share.marks.slice(index, index + perRow))
  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', width: 1200, height: 630, background: PAPER, color: INK, position: 'relative' }}>
        <div style={{ position: 'absolute', top: -220, left: -120, width: 820, height: 820, borderRadius: 820, background: sweep ? 'radial-gradient(circle, rgba(232,182,50,0.32), rgba(232,182,50,0) 66%)' : 'radial-gradient(circle, rgba(196,48,31,0.15), rgba(196,48,31,0) 66%)', display: 'flex' }} />
        <div style={{ display: 'flex', height: 12, background: RED }} />
        <div style={{ display: 'flex', height: 526, padding: '40px 64px 36px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: 520 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Logo size={60} />
              <div style={{ display: 'flex', marginLeft: 18, fontFamily: 'Newsreader', fontWeight: 700, fontSize: 44 }}>
                Headline<span style={{ color: RED, fontStyle: 'italic', marginLeft: 12 }}>Guessr</span>
              </div>
            </div>
            <div style={{ display: 'flex', marginTop: 22, fontFamily: 'Outfit', fontWeight: 800, fontSize: 22, letterSpacing: 4, color: '#5b554c' }}>
              {label.toUpperCase()}
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', height: 250, marginTop: 6 }}>
              <div style={{ display: 'flex', fontFamily: 'Newsreader', fontWeight: 700, fontSize: 270, lineHeight: 0.8, letterSpacing: -10, color: sweep ? RED : INK }}>
                {String(share.score)}
              </div>
              <div style={{ display: 'flex', fontFamily: 'Newsreader', fontWeight: 700, fontSize: 92, lineHeight: 1, color: '#6b645a', marginLeft: 12, marginBottom: 6 }}>
                /{share.total}
              </div>
            </div>
            {sweep ? (
              <div style={{ display: 'flex', marginTop: 22 }}>
                <div style={{ display: 'flex', padding: '10px 24px', borderRadius: 40, background: GREEN, color: '#fff', fontFamily: 'Outfit', fontWeight: 800, fontSize: 26, letterSpacing: 3 }}>CLEAN SWEEP</div>
              </div>
            ) : extras ? (
              <div style={{ display: 'flex', marginTop: 26, fontFamily: 'Outfit', fontWeight: 600, fontSize: 26, color: '#5b554c' }}>{extras}</div>
            ) : null}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1, paddingLeft: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: gap + 6 }}>
              {rows.map((row, rowIndex) => (
                <div key={rowIndex} style={{ display: 'flex', gap }}>
                  {row.map((right, index) => <Mark key={index} right={right} size={tile} />)}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', marginTop: 34, fontFamily: 'Outfit', fontWeight: 800, fontSize: 20, letterSpacing: 4, color: '#5b554c' }}>RANK</div>
            <div style={{ display: 'flex', marginTop: 6, fontFamily: 'Newsreader', fontWeight: 700, fontSize: tier.title.length > 20 ? 44 : 54, lineHeight: 1.05, color: RED }}>{tier.title}</div>
            {sweep && extras ? <div style={{ display: 'flex', marginTop: 10, fontFamily: 'Outfit', fontWeight: 600, fontSize: 22, color: '#5b554c' }}>{extras}</div> : null}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 92, padding: '0 64px', background: INK }}>
          <div style={{ display: 'flex', fontFamily: 'Newsreader', fontStyle: 'italic', fontWeight: 700, fontSize: 42, color: PAPER }}>{sweep ? 'Can you match it?' : 'Can you beat it?'}</div>
          <div style={{ display: 'flex', fontFamily: 'Outfit', fontWeight: 800, fontSize: 32, color: '#ff6a55' }}>headlineguessr.com</div>
        </div>
      </div>
    ),
    { ...SHARE_IMAGE_SIZE, fonts: loaded, headers: { 'Cache-Control': 'public, max-age=86400, immutable' } },
  )
}
