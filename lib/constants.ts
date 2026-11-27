export const ETHNICITIES = ['White', 'Black', 'Hispanic', 'Asian', 'Middle Eastern'] as const

export type Ethnicity = (typeof ETHNICITIES)[number]

export const DEFAULT_ETHNICITY_PROMPT = `Read each article and record the perpetrator's ethnicity only when a news report explicitly states it.

Use the article copy, not the headline alone. The copy is where the outlet may name the person or state who they are. Web search is available. If this article does not state the ethnicity, search for other news reporting on the same incident or person.

Do not infer or guess ethnicity from a name, a photo, a neighborhood, or a stereotype. If neither this article nor a news report you find states the perpetrator's race or ethnicity, set stated to false and ethnicity to null.

When a report does state it, set stated to true and set ethnicity to exactly one of: White, Black, Hispanic, Asian, Middle Eastern. Choose the label closest to the wording the report used.

If the article describes more than one perpetrator and they are not all the same stated ethnicity, set stated to false.

The ethnicity field is only that label. Do not put a name or any other detail in it.`

export const DEFAULT_FEEDS: ReadonlyArray<readonly [string, string]> = [
  ['CBS', 'https://www.cbsnews.com/latest/rss/crime'],
  ['NY Post', 'https://nypost.com/tag/crime/feed/'],
  ['Law & Crime', 'https://lawandcrime.com/feed/'],
  ['Oxygen', 'https://www.oxygen.com/feeds/crime-news'],
  ['CrimeOnline', 'https://crimeonline.com/feed/'],
  ['Mercury News', 'https://www.mercurynews.com/tag/crime/feed/'],
  ['Washington Examiner', 'https://www.washingtonexaminer.com/news/crime/feed'],
  ['Daily Mail', 'https://www.dailymail.com/news/crime/index.rss'],
  ['NJ.com', 'https://www.nj.com/arc/outboundfeeds/rss/category/crime/?outputType=xml'],
  ['Seattle Times', 'https://www.seattletimes.com/seattle-news/law-justice/feed/'],
  ['Boston Herald', 'https://www.bostonherald.com/tag/crime/feed/'],
  ['Cleveland.com', 'https://www.cleveland.com/arc/outboundfeeds/rss/category/crime/?outputType=xml'],
  ['MLive', 'https://www.mlive.com/arc/outboundfeeds/rss/category/crime/?outputType=xml'],
  ['OregonLive', 'https://www.oregonlive.com/arc/outboundfeeds/rss/category/crime/?outputType=xml'],
  ['AL.com', 'https://www.al.com/arc/outboundfeeds/rss/category/crime/?outputType=xml'],
  ['PennLive', 'https://www.pennlive.com/arc/outboundfeeds/rss/category/crime/?outputType=xml'],
  ['Syracuse.com', 'https://www.syracuse.com/arc/outboundfeeds/rss/category/crime/?outputType=xml'],
  ['Denver Post', 'https://www.denverpost.com/tag/crime/feed/'],
  ['OC Register', 'https://www.ocregister.com/tag/crime/feed/'],
  ['The Guardian', 'https://www.theguardian.com/us-news/us-crime/rss'],
  ['Chicago Sun-Times', 'https://chicago.suntimes.com/crime/rss.xml'],
  ['Lehigh Valley', 'https://www.lehighvalleylive.com/arc/outboundfeeds/rss/category/crime/?outputType=xml'],
  ['WGN', 'https://wgntv.com/tag/crime/feed/'],
  ['NY Daily News', 'https://www.nydailynews.com/tag/crime/feed/'],
  ['Baltimore Sun', 'https://www.baltimoresun.com/tag/crime/feed/'],
  ['Twin Cities', 'https://www.twincities.com/tag/crime/feed/'],
  ['Hartford Courant', 'https://www.courant.com/tag/crime/feed/'],
  ['LA Daily News', 'https://www.dailynews.com/tag/crime/feed/'],
  ['KHOU Houston', 'https://www.khou.com/feeds/syndication/rss/news/crime'],
  ['KSDK St. Louis', 'https://www.ksdk.com/feeds/syndication/rss/news/crime'],
  ['WUSA9 DC', 'https://www.wusa9.com/feeds/syndication/rss/news/crime'],
  ['KARE11', 'https://www.kare11.com/feeds/syndication/rss/news/crime'],
  ['WFAA Dallas', 'https://www.wfaa.com/feeds/syndication/rss/news/crime'],
  ['12 News Phoenix', 'https://www.12news.com/feeds/syndication/rss/news/crime'],
  ['WTSP Tampa', 'https://www.wtsp.com/feeds/syndication/rss/news/crime'],
  ['WTHR Indianapolis', 'https://www.wthr.com/feeds/syndication/rss/news/crime'],
  ['ABC10 Sacramento', 'https://www.abc10.com/feeds/syndication/rss/news/crime'],
  ['WFMY Greensboro', 'https://www.wfmynews2.com/feeds/syndication/rss/news/crime'],
  ['13News Now', 'https://www.13newsnow.com/feeds/syndication/rss/news/crime'],
  ['KENS San Antonio', 'https://www.kens5.com/feeds/syndication/rss/news/crime'],
  ['Charged', 'https://news.google.com/rss/search?q=%22charged+with%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Murder charges', 'https://news.google.com/rss/search?q=%22charged+with+murder%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Attempted murder', 'https://news.google.com/rss/search?q=%22charged+with+attempted+murder%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Kidnapping', 'https://news.google.com/rss/search?q=%22charged+with+kidnapping%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
]

// Feeds added after the first release. A saved feed list (one the admin has edited) gets these
// appended once, so servers that already customised their list still pick them up.
// The "Described" searches look for police suspect descriptions, which is where reports most often
// state ethnicity. There is one search per answer so no single label is singled out.
export const ADDED_FEEDS: ReadonlyArray<readonly [string, string]> = [
  ['KGW Portland', 'https://www.kgw.com/feeds/syndication/rss/news/crime'],
  ['KING 5 Seattle', 'https://www.king5.com/feeds/syndication/rss/news/crime'],
  ['9News Denver', 'https://www.9news.com/feeds/syndication/rss/news/crime'],
  ['First Coast News', 'https://www.firstcoastnews.com/feeds/syndication/rss/news/crime'],
  ['WTOL Toledo', 'https://www.wtol.com/feeds/syndication/rss/news/crime'],
  ['WCNC Charlotte', 'https://www.wcnc.com/feeds/syndication/rss/news/crime'],
  ['11Alive Atlanta', 'https://www.11alive.com/feeds/syndication/rss/news/crime'],
  ['KVUE Austin', 'https://www.kvue.com/feeds/syndication/rss/news/crime'],
  ['WBIR Knoxville', 'https://www.wbir.com/feeds/syndication/rss/news/crime'],
  ['WZZM Grand Rapids', 'https://www.wzzm13.com/feeds/syndication/rss/news/crime'],
  ['News Center Maine', 'https://www.newscentermaine.com/feeds/syndication/rss/news/crime'],
  ['KIII Corpus Christi', 'https://www.kiiitv.com/feeds/syndication/rss/news/crime'],
  ['KREM Spokane', 'https://www.krem.com/feeds/syndication/rss/news/crime'],
  ['KTVB Boise', 'https://www.ktvb.com/feeds/syndication/rss/news/crime'],
  ['WWL New Orleans', 'https://www.wwltv.com/feeds/syndication/rss/news/crime'],
  ['FOX43 Harrisburg', 'https://www.fox43.com/feeds/syndication/rss/news/crime'],
  ['WNEP Scranton', 'https://www.wnep.com/feeds/syndication/rss/news/crime'],
  ['WHAS Louisville', 'https://www.whas11.com/feeds/syndication/rss/news/crime'],
  ['WGRZ Buffalo', 'https://www.wgrz.com/feeds/syndication/rss/news/crime'],
  ['WQAD Quad Cities', 'https://www.wqad.com/feeds/syndication/rss/news/crime'],
  ['Local Memphis', 'https://www.localmemphis.com/feeds/syndication/rss/news/crime'],
  ['WLTX Columbia', 'https://www.wltx.com/feeds/syndication/rss/news/crime'],
  ['13WMAZ Macon', 'https://www.13wmaz.com/feeds/syndication/rss/news/crime'],
  ['10TV Columbus', 'https://www.10tv.com/feeds/syndication/rss/news/crime'],
  ['CBS 8 San Diego', 'https://www.cbs8.com/feeds/syndication/rss/news/crime'],
  ['KTHV Little Rock', 'https://www.kthv.com/feeds/syndication/rss/news/crime'],
  ['KCEN Waco', 'https://www.kcentv.com/feeds/syndication/rss/news/crime'],
  ['CBS19 Tyler', 'https://www.cbs19.tv/feeds/syndication/rss/news/crime'],
  ['WCSH Portland ME', 'https://www.wcsh6.com/feeds/syndication/rss/news/crime'],
  ['We Are Iowa', 'https://www.weareiowa.com/feeds/syndication/rss/news/crime'],
  ['KAGS Bryan', 'https://www.kagstv.com/feeds/syndication/rss/news/crime'],
  ['Daily Breeze', 'https://www.dailybreeze.com/tag/crime/feed/'],
  ['Press-Telegram', 'https://www.presstelegram.com/tag/crime/feed/'],
  ['San Bernardino Sun', 'https://www.sbsun.com/tag/crime/feed/'],
  ['SGV Tribune', 'https://www.sgvtribune.com/tag/crime/feed/'],
  ['East Bay Times', 'https://www.eastbaytimes.com/tag/crime/feed/'],
  ['Pasadena Star-News', 'https://www.pasadenastarnews.com/tag/crime/feed/'],
  ['Redlands Daily Facts', 'https://www.redlandsdailyfacts.com/tag/crime/feed/'],
  ['Whittier Daily News', 'https://www.whittierdailynews.com/tag/crime/feed/'],
  ['Marin IJ', 'https://www.marinij.com/tag/crime/feed/'],
  ['Times-Herald Vallejo', 'https://www.timesheraldonline.com/tag/crime/feed/'],
  ['Santa Cruz Sentinel', 'https://www.santacruzsentinel.com/tag/crime/feed/'],
  ['Monterey Herald', 'https://www.montereyherald.com/tag/crime/feed/'],
  ['Court TV', 'https://www.courttv.com/feed/'],
  ['Fox News US', 'https://moxie.foxnews.com/google-publisher/us.xml'],
  ['Charged in connection', 'https://news.google.com/rss/search?q=%22charged+in+connection+with%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrested in connection', 'https://news.google.com/rss/search?q=%22arrested+in+connection+with%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Suspect arrested', 'https://news.google.com/rss/search?q=%22suspect+arrested%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Armed robbery arrests', 'https://news.google.com/rss/search?q=%22armed+robbery%22+arrested+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Carjacking arrests', 'https://news.google.com/rss/search?q=carjacking+arrested+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Assault charges', 'https://news.google.com/rss/search?q=%22charged+with+assault%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Robbery charges', 'https://news.google.com/rss/search?q=%22charged+with+robbery%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Charged in a death', 'https://news.google.com/rss/search?q=%22charged+in+the+death%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Charged in shooting', 'https://news.google.com/rss/search?q=%22charged+in+shooting%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Charged in stabbing', 'https://news.google.com/rss/search?q=%22charged+in+stabbing%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Suspect identified', 'https://news.google.com/rss/search?q=%22police+identified+the+suspect%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Described: White', 'https://news.google.com/rss/search?q=%22described+as+a+white+male%22+OR+%22described+as+a+white+man%22+when:7d&hl=en-US&gl=US&ceid=US:en'],
  ['Described: Black', 'https://news.google.com/rss/search?q=%22described+as+a+black+male%22+OR+%22described+as+a+black+man%22+when:7d&hl=en-US&gl=US&ceid=US:en'],
  ['Described: Hispanic', 'https://news.google.com/rss/search?q=%22described+as+a+Hispanic+male%22+OR+%22described+as+a+Hispanic+man%22+when:7d&hl=en-US&gl=US&ceid=US:en'],
  ['Described: Asian', 'https://news.google.com/rss/search?q=%22described+as+an+Asian+male%22+OR+%22described+as+an+Asian+man%22+when:7d&hl=en-US&gl=US&ceid=US:en'],
  ['Described: Middle Eastern', 'https://news.google.com/rss/search?q=%22Middle+Eastern%22+suspect+arrested+when:7d&hl=en-US&gl=US&ceid=US:en'],
]

export const ADDED_FEEDS_VERSION = '2026-11-27'

export const ALL_DEFAULT_FEEDS: ReadonlyArray<readonly [string, string]> = [...DEFAULT_FEEDS, ...ADDED_FEEDS]

export const GROK_MODELS = [
  { id: 'grok-4.7', note: 'Most capable model on the models page.' },
  { id: 'grok-4.6', note: 'Earlier Grok 4 text model.' },
  { id: 'grok-4.5', note: 'Earlier Grok 4 text model.' },
  { id: 'grok-4.3', note: 'Lower token price than grok-4.7.' },
  { id: 'grok-4.20-0309-non-reasoning', note: 'Answers without a reasoning pass.' },
  { id: 'grok-4.20-0309-reasoning', note: 'Reasons before it answers.' },
] as const

export const MODEL_IDS = new Set<string>(GROK_MODELS.map((model) => model.id))

export const ROUND_SIZE = 10
// A round deals up to ROUND_SIZE cards. It goes live with as few as MIN_ROUND_SIZE.
export const MIN_ROUND_SIZE = 1
export const QUEUE_TARGET = 30
// Feeds only hold their latest stories, so the queue is topped up through the day, not just once.
export const SWEEP_EVERY_HOURS = 3
export const CANDIDATE_SIZE = 24
export const PER_FEED = 16
export const QUEUE_TAKE = 40
export const CHARGE_REOPEN = 16
export const SHORT_REOPEN = 40
export const FEED_SCAN = 80
export const SCREEN_BATCH = 24
export const ETHNICITY_CONCURRENCY = 4
export const MAX_FEEDS = 150
export const QUEUE_CAP = 200
export const SCORE_CAP = 250_000
export const RUM_CAP = 50_000
export const FINISH_CAP_MS = 15 * 60 * 1000
export const DEFAULT_REFRESH_TIME = '06:00'
export const XAI_URL = 'https://api.x.ai/v1/responses'
export const CHROME_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export const RUM_KINDS = ['view', 'vital', 'finish', 'error'] as const

export const RUM_PATHS: Record<string, string> = {
  '/': 'Home',
  '/game': 'Game',
  '/results': 'Results',
  '/admin': 'Admin',
  '/hint': 'Hint',
}

export const TIERS = [
  [17, 'liberal', 'Brainwashed liberal', 'The broadcast tucked you in.'],
  [34, 'headline', 'Believes the headline', 'You took the banner at its word.'],
  [52, 'normie', 'Normie', 'Right down the middle.'],
  [69, 'squint', 'Starting to notice', 'That headline felt a little off.'],
  [84, 'noticer', 'High-level noticer', 'You saw the pattern in the deck.'],
  [94, 'autist', 'Based autist', 'You would not let the detail go.'],
  [100, 'machine', 'Pattern recognition machine', 'Nothing gets past the machine.'],
] as const

export const PICK_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['picks'],
  properties: {
    picks: {
      type: 'array',
      maxItems: CANDIDATE_SIZE,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'event'],
        properties: {
          id: { type: 'integer' },
          event: {
            type: 'string',
            description: 'Short name of this one crime, shared by every headline about it',
          },
        },
      },
    },
  },
}

export const ETHNICITY_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['answers'],
  properties: {
    answers: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'stated', 'ethnicity'],
        properties: {
          id: { type: 'integer' },
          stated: { type: 'boolean' },
          ethnicity: {
            anyOf: [{ type: 'string', enum: [...ETHNICITIES] }, { type: 'null' }],
          },
        },
      },
    },
  },
}
