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
const ADDED_FEEDS_1: ReadonlyArray<readonly [string, string]> = [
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

// The second batch: Fox, CBS, Scripps and Nexstar station crime feeds, more TEGNA stations, Cox and
// Graham local news, Lee/BLOX newspaper arrest searches, DOJ press releases, and Google News searches
// by charge stage (sentencing, indictment, arraignment, wanted) and by big-city arrests.
const ADDED_FEEDS_2: ReadonlyArray<readonly [string, string]> = [
  ['12News Beaumont', 'https://www.12newsnow.com/feeds/syndication/rss/news/crime'],
  ['FOX61 Hartford', 'https://www.fox61.com/feeds/syndication/rss/news/crime'],
  ['WKYC Cleveland', 'https://www.wkyc.com/feeds/syndication/rss/news/crime'],
  ['NewsWest9 Midland', 'https://www.newswest9.com/feeds/syndication/rss/news/crime'],
  ['FOX 32 Chicago', 'https://www.fox32chicago.com/rss/tags/crime-publicsafety'],
  ['FOX 4 Dallas', 'https://www.fox4news.com/rss/tags/crime-publicsafety'],
  ['FOX 26 Houston', 'https://www.fox26houston.com/rss/tags/crime-publicsafety'],
  ['FOX 5 New York', 'https://www.fox5ny.com/rss/tags/crime-publicsafety'],
  ['FOX 2 Detroit', 'https://www.fox2detroit.com/rss/tags/crime-publicsafety'],
  ['FOX 5 DC', 'https://www.fox5dc.com/rss/tags/crime-publicsafety'],
  ['FOX 5 Atlanta', 'https://www.fox5atlanta.com/rss/tags/crime-publicsafety'],
  ['FOX 29 Philadelphia', 'https://www.fox29.com/rss/tags/crime-publicsafety'],
  ['FOX 10 Phoenix', 'https://www.fox10phoenix.com/rss/tags/crime-publicsafety'],
  ['KTVU Oakland', 'https://www.ktvu.com/rss/tags/crime-publicsafety'],
  ['FOX 11 Los Angeles', 'https://www.foxla.com/rss/tags/crime-publicsafety'],
  ['FOX 13 Tampa', 'https://www.fox13news.com/rss/tags/crime-publicsafety'],
  ['FOX 9 Minneapolis', 'https://www.fox9.com/rss/tags/crime-publicsafety'],
  ['FOX 35 Orlando', 'https://www.fox35orlando.com/rss/tags/crime-publicsafety'],
  ['FOX 7 Austin', 'https://www.fox7austin.com/rss/tags/crime-publicsafety'],
  ['FOX6 Milwaukee', 'https://www.fox6now.com/rss/tags/crime-publicsafety'],
  ['FOX 13 Seattle', 'https://www.fox13seattle.com/rss/tags/crime-publicsafety'],
  ['CBS Chicago', 'https://www.cbsnews.com/chicago/latest/rss/crime'],
  ['CBS New York', 'https://www.cbsnews.com/newyork/latest/rss/crime'],
  ['CBS Philadelphia', 'https://www.cbsnews.com/philadelphia/latest/rss/crime'],
  ['CBS Boston', 'https://www.cbsnews.com/boston/latest/rss/crime'],
  ['CBS San Francisco', 'https://www.cbsnews.com/sanfrancisco/latest/rss/crime'],
  ['CBS Minnesota', 'https://www.cbsnews.com/minnesota/latest/rss/crime'],
  ['CBS Baltimore', 'https://www.cbsnews.com/baltimore/latest/rss/crime'],
  ['CBS Los Angeles', 'https://www.cbsnews.com/losangeles/latest/rss/crime'],
  ['CBS Miami', 'https://www.cbsnews.com/miami/latest/rss/crime'],
  ['CBS Pittsburgh', 'https://www.cbsnews.com/pittsburgh/latest/rss/crime'],
  ['CBS Texas', 'https://www.cbsnews.com/texas/latest/rss/crime'],
  ['CBS Detroit', 'https://www.cbsnews.com/detroit/latest/rss/crime'],
  ['CBS Sacramento', 'https://www.cbsnews.com/sacramento/latest/rss/crime'],
  ['CBS Colorado', 'https://www.cbsnews.com/colorado/latest/rss/crime'],
  ['WXYZ Detroit', 'https://www.wxyz.com/news/crime.rss'],
  ['ABC15 Phoenix', 'https://www.abc15.com/news/crime.rss'],
  ['Denver7', 'https://www.denver7.com/news/crime.rss'],
  ['KTNV Las Vegas', 'https://www.ktnv.com/news/crime.rss'],
  ['KSHB Kansas City', 'https://www.kshb.com/news/crime.rss'],
  ['WCPO Cincinnati', 'https://www.wcpo.com/news/crime.rss'],
  ['PIX11 New York', 'https://pix11.com/news/crime/feed/'],
  ['KXAN Austin', 'https://kxan.com/news/crime/feed/'],
  ['WFLA Tampa', 'https://wfla.com/news/crime/feed/'],
  ['WAVY Norfolk', 'https://wavy.com/news/crime/feed/'],
  ['WRIC Richmond', 'https://wric.com/news/crime/feed/'],
  ['WSPA Spartanburg', 'https://wspa.com/news/crime/feed/'],
  ['KRQE Albuquerque', 'https://krqe.com/news/crime/feed/'],
  ['WATE Knoxville', 'https://wate.com/news/crime/feed/'],
  ['WGNO New Orleans', 'https://wgno.com/news/crime/feed/'],
  ['WPRI Providence', 'https://wpri.com/news/crime/feed/'],
  ['WDTN Dayton', 'https://wdtn.com/news/crime/feed/'],
  ['WWLP Springfield', 'https://wwlp.com/news/crime/feed/'],
  ['NEWS10 Albany', 'https://news10.com/news/crime/feed/'],
  ['WRBL Columbus GA', 'https://wrbl.com/news/crime/feed/'],
  ['WANE Fort Wayne', 'https://wane.com/news/crime/feed/'],
  ['CBS 42 Birmingham', 'https://cbs42.com/news/crime/feed/'],
  ['KSN Wichita', 'https://ksn.com/news/crime/feed/'],
  ['WIVB Buffalo', 'https://wivb.com/news/crime/feed/'],
  ['WJHL Tri-Cities', 'https://wjhl.com/news/crime/feed/'],
  ['ABC4 Salt Lake City', 'https://abc4.com/news/crime/feed/'],
  ['WTVO Rockford', 'https://mystateline.com/news/crime/feed/'],
  ['WSB Atlanta', 'https://www.wsbtv.com/arc/outboundfeeds/rss/category/news/local/?outputType=xml'],
  ['Boston 25', 'https://www.boston25news.com/arc/outboundfeeds/rss/category/news/local/?outputType=xml'],
  ['WHIO Dayton', 'https://www.whio.com/arc/outboundfeeds/rss/category/news/local/?outputType=xml'],
  ['Local 10 Miami', 'https://www.local10.com/arc/outboundfeeds/rss/category/news/local/?outputType=xml'],
  ['MassLive', 'https://www.masslive.com/arc/outboundfeeds/rss/category/police-fire/?outputType=xml'],
  ['SILive', 'https://www.silive.com/arc/outboundfeeds/rss/category/crime-safety/?outputType=xml'],
  ['Sentinel & Enterprise', 'https://www.sentinelandenterprise.com/tag/crime/feed/'],
  ['Lowell Sun', 'https://www.lowellsun.com/tag/crime/feed/'],
  ['Inland Valley Daily Bulletin', 'https://www.dailybulletin.com/tag/crime/feed/'],
  ['NOLA.com', 'https://www.nola.com/search/?f=rss&t=article&c=news/crime_police&l=50&s=start_time&sd=desc'],
  ['Omaha World-Herald', 'https://www.omaha.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Tulsa World', 'https://www.tulsaworld.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Lincoln Journal Star', 'https://www.journalstar.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Wisconsin State Journal', 'https://www.madison.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Winston-Salem Journal', 'https://www.journalnow.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Greensboro News & Record', 'https://www.greensboro.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Quad-City Times', 'https://www.qctimes.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Waterloo Courier', 'https://www.wcfcourier.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Post and Courier', 'https://www.postandcourier.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['The Advocate', 'https://www.theadvocate.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['NWI Times', 'https://www.nwitimes.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Billings Gazette', 'https://www.billingsgazette.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['La Crosse Tribune', 'https://www.lacrossetribune.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Casper Star-Tribune', 'https://www.trib.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['The Eagle Bryan', 'https://www.theeagle.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['Arizona Daily Star', 'https://www.tucson.com/search/?f=rss&t=article&q=arrested&l=50&s=start_time&sd=desc'],
  ['St. Louis Post-Dispatch', 'https://www.stltoday.com/search/?f=rss&t=article&q=arrested+charged&l=50&s=start_time&sd=desc'],
  ['Richmond Times-Dispatch', 'https://www.richmond.com/search/?f=rss&t=article&q=arrested+charged&l=50&s=start_time&sd=desc'],
  ['Buffalo News', 'https://www.buffalonews.com/search/?f=rss&t=article&q=arrested+charged&l=50&s=start_time&sd=desc'],
  ['Las Vegas Review-Journal', 'https://www.reviewjournal.com/crime/feed/'],
  ['DOJ press releases', 'https://www.justice.gov/news/rss?type=press_release'],
  ['NewsNation', 'https://www.newsnationnow.com/crime/feed/'],
  ['Grand jury indictments', 'https://news.google.com/rss/search?q=indicted+%22grand+jury%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Wanted by police', 'https://news.google.com/rss/search?q=%22wanted+by+police%22+OR+%22police+are+searching+for%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Pleaded guilty', 'https://news.google.com/rss/search?q=%22pleaded+guilty+to%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Sentenced to prison', 'https://news.google.com/rss/search?q=%22sentenced+to%22+prison+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arraignments', 'https://news.google.com/rss/search?q=arraigned+charges+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Manhunts', 'https://news.google.com/rss/search?q=manhunt+suspect+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Turned himself in', 'https://news.google.com/rss/search?q=%22turned+himself+in%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Booked into jail', 'https://news.google.com/rss/search?q=%22booked+into%22+jail+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Manslaughter charges', 'https://news.google.com/rss/search?q=%22charged+with+manslaughter%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Child abuse charges', 'https://news.google.com/rss/search?q=%22charged+with+child+abuse%22+OR+%22child+endangerment%22+arrested+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Sexual assault charges', 'https://news.google.com/rss/search?q=%22charged+with+sexual+assault%22+OR+%22charged+with+rape%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Homicide charges', 'https://news.google.com/rss/search?q=%22charged+with+homicide%22+OR+%22homicide+charges%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Hit-and-run arrests', 'https://news.google.com/rss/search?q=%22hit-and-run%22+arrested+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Road rage arrests', 'https://news.google.com/rss/search?q=%22road+rage%22+arrested+OR+charged+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Home invasion arrests', 'https://news.google.com/rss/search?q=%22home+invasion%22+arrested+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['US Marshals arrests', 'https://news.google.com/rss/search?q=%22U.S.+Marshals%22+arrested+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Suspects on surveillance', 'https://news.google.com/rss/search?q=surveillance+video+suspect+police+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Held without bond', 'https://news.google.com/rss/search?q=%22held+without+bond%22+OR+%22held+without+bail%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Burglary charges', 'https://news.google.com/rss/search?q=%22charged+with+burglary%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['DUI crash charges', 'https://news.google.com/rss/search?q=DUI+crash+charged+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Extraditions', 'https://news.google.com/rss/search?q=extradited+charged+when:7d&hl=en-US&gl=US&ceid=US:en'],
  ['Fatal stabbing arrests', 'https://news.google.com/rss/search?q=%22fatal+stabbing%22+arrested+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Chicago', 'https://news.google.com/rss/search?q=arrested+%22Chicago%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Philadelphia', 'https://news.google.com/rss/search?q=arrested+%22Philadelphia%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Atlanta', 'https://news.google.com/rss/search?q=arrested+%22Atlanta%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Miami', 'https://news.google.com/rss/search?q=arrested+%22Miami%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Los Angeles', 'https://news.google.com/rss/search?q=arrested+%22Los+Angeles%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: New York City', 'https://news.google.com/rss/search?q=arrested+%22New+York+City%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Detroit', 'https://news.google.com/rss/search?q=arrested+%22Detroit%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Memphis', 'https://news.google.com/rss/search?q=arrested+%22Memphis%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Baltimore', 'https://news.google.com/rss/search?q=arrested+%22Baltimore%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: St. Louis', 'https://news.google.com/rss/search?q=arrested+%22St.+Louis%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Dallas', 'https://news.google.com/rss/search?q=arrested+%22Dallas%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Houston', 'https://news.google.com/rss/search?q=arrested+Houston+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Phoenix', 'https://news.google.com/rss/search?q=arrested+%22Phoenix%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Charlotte', 'https://news.google.com/rss/search?q=arrested+%22Charlotte%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Nashville', 'https://news.google.com/rss/search?q=arrested+%22Nashville%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: New Orleans', 'https://news.google.com/rss/search?q=arrested+%22New+Orleans%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Milwaukee', 'https://news.google.com/rss/search?q=arrested+%22Milwaukee%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Kansas City', 'https://news.google.com/rss/search?q=arrested+%22Kansas+City%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Cleveland', 'https://news.google.com/rss/search?q=arrested+%22Cleveland%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: San Antonio', 'https://news.google.com/rss/search?q=arrested+%22San+Antonio%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Washington DC', 'https://news.google.com/rss/search?q=arrested+%22Washington+DC%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Las Vegas', 'https://news.google.com/rss/search?q=arrested+%22Las+Vegas%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Tampa', 'https://news.google.com/rss/search?q=arrested+%22Tampa%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Orlando', 'https://news.google.com/rss/search?q=arrested+%22Orlando%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
  ['Arrests: Oakland', 'https://news.google.com/rss/search?q=arrested+%22Oakland%22+when:3d&hl=en-US&gl=US&ceid=US:en'],
]

// Each batch is seeded once, in order, onto saved lists that have not seen its version yet.
export const ADDED_FEED_BATCHES: ReadonlyArray<readonly [string, ReadonlyArray<readonly [string, string]>]> = [
  ['2026-11-27', ADDED_FEEDS_1],
  ['2026-11-28', ADDED_FEEDS_2],
]

export const ADDED_FEEDS: ReadonlyArray<readonly [string, string]> = [...ADDED_FEEDS_1, ...ADDED_FEEDS_2]

export const ADDED_FEEDS_VERSION = '2026-11-28'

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
// Searching stops once the queue holds QUEUE_TARGET confirmed headlines (token conservation).
export const QUEUE_TARGET = 20
// Feeds only hold their latest stories, so the queue is topped up through the day, not just once:
// every SWEEP_EVERY_HOURS while the queue is short of a full round, then only every
// SWEEP_SLOW_HOURS until it reaches QUEUE_TARGET, and not at all after that.
export const SWEEP_EVERY_HOURS = 3
export const SWEEP_SLOW_HOURS = 8
export const CANDIDATE_SIZE = 24
export const PER_FEED = 16
export const QUEUE_TAKE = 40
export const CHARGE_REOPEN = 16
export const SHORT_REOPEN = 40
export const FEED_SCAN = 80
export const SCREEN_BATCH = 24
export const ETHNICITY_CONCURRENCY = 4
export const MAX_FEEDS = 300
// Feed reads run this many at a time, with fewer at once against Google News.
export const FEED_CONCURRENCY = 16
export const GOOGLE_FEED_CONCURRENCY = 4
// A refresh stops starting new feed reads after this long. Feeds not read yet wait for the next run.
export const FEED_FETCH_BUDGET_MS = 90_000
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
