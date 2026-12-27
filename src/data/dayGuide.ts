export type GuideCategory = 'restaurants' | 'cafes_bars' | 'museums' | 'gardens' | 'shopping' | 'misc';

export interface GuideItem {
  id: string;
  title: string;
  category: GuideCategory;
  neighborhood: string;
  lat: number;
  lng: number;
  openHours: string;
  price: string;
  resNote: 'Walk-in' | 'Res. Rec.' | 'Res. Required';
  source: 'curated' | 'maddy' | 'dinner_idea';
  timingTip?: string;
  maddyNote?: string;
  excludeFromBounds?: boolean;
  pinIcon?: string;
  desc: string;
}

export interface DayZoneGuide {
  zoneName: string;
  zoneVibe: string;
  items: GuideItem[];
}

export interface GuideCategoryMeta {
  id: GuideCategory;
  label: string;
  shortLabel: string;
  icon: string;
  color: string;
}

export const GUIDE_CATEGORIES: GuideCategoryMeta[] = [
  { id: 'restaurants', label: 'Restaurants & Street Food', shortLabel: 'Restaurants', icon: '🍽️', color: '#b83428' },
  { id: 'cafes_bars',  label: 'Cafés, Kissaten & Vinyl Bars', shortLabel: 'Cafés & Vinyl', icon: '☕', color: '#6d28d9' },
  { id: 'museums',     label: 'Museums & Culture', shortLabel: 'Museums', icon: '🏛️', color: '#3858a8' },
  { id: 'gardens',     label: 'Parks, Temples & Gardens', shortLabel: 'Parks & Gardens', icon: '⛩️', color: '#2f6f3e' },
  { id: 'shopping',    label: 'Shopping, Markets & Craft', shortLabel: 'Shopping', icon: '🛍️', color: '#0f766e' },
  { id: 'misc',        label: 'Misc & Side Quests', shortLabel: 'Misc', icon: '✨', color: '#a06010' },
];

export const GUIDE_CATEGORY_MAP: Record<GuideCategory, GuideCategoryMeta> =
  GUIDE_CATEGORIES.reduce((acc, c) => {
    acc[c.id] = c;
    return acc;
  }, {} as Record<GuideCategory, GuideCategoryMeta>);

export const DAY_GUIDES: Record<number, DayZoneGuide> = {
  1: {
    zoneName: 'Umeda & Namba (Arrival Evening)',
    zoneVibe: 'Easy first night after landing — neon canal skewers, wagyu bowls, or a vinyl nightcap near the hotel.',
    items: [
      { id: 'd1_daruma', title: 'Dotonbori & Kushikatsu Daruma', category: 'restaurants', neighborhood: 'Dotonbori', lat: 34.6687, lng: 135.5014, openHours: '11:00 AM–10:30 PM', price: '~$25/pp', resNote: 'Walk-in', source: 'curated', desc: '10-min Midosuji ride under the Glico Running Man for crispy golden kushikatsu skewers. No double-dipping.' },
      { id: 'd1_idaten', title: 'Wagyu IDATEN', category: 'restaurants', neighborhood: 'Namba', lat: 34.6678, lng: 135.5011, openHours: '11:00 AM–10:00 PM', price: '~$30/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Sear-to-order wagyu steak rice bowls & skewers steps from Dotonbori & Hozenji.' },
      { id: 'd1_moonshine', title: 'Record Bar MOON SHINE', category: 'cafes_bars', neighborhood: 'Sonezaki / Umeda', lat: 34.7007, lng: 135.5017, openHours: '8:00 PM–2:00 AM', price: '~$20/pp', resNote: 'Walk-in', source: 'maddy', pinIcon: '🎧', desc: 'Warm analog vinyl bar spinning soul, jazz & rare pressings — 7-min walk from Osaka Station Hotel.' },
    ],
  },
  2: {
    zoneName: 'Kobe Hills & Sannomiya',
    zoneVibe: 'Around your Kobe golf round and Misono dinner — historic hillside views and sheltered shopping.',
    items: [
      { id: 'd2_kitano', title: 'Kobe Kitano Settlement', category: 'gardens', neighborhood: 'Kitano / Sannomiya', lat: 34.6979, lng: 135.1845, openHours: 'Grounds 24h · Houses 9:30 AM–5:30 PM', price: 'Free (houses ~$5)', resNote: 'Walk-in', source: 'curated', desc: 'Stroll the historic hillside foreign merchant quarter overlooking Kobe harbor before Misono.' },
      { id: 'd2_sannomiya', title: 'Sannomiya Center Gai Covered Arcade', category: 'shopping', neighborhood: 'Sannomiya', lat: 34.6915, lng: 135.1920, openHours: '10:00 AM–8:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: '600-meter covered shopping arcade lined with retro kissaten, tea salons & boutiques.' },
    ],
  },
  3: {
    zoneName: 'Osaka Castle, Nakanoshima & Shinsaibashi',
    zoneVibe: '100% flexible Osaka culture & nightlife day — castle moats, modern art, vintage denim & vinyl bars.',
    items: [
      { id: 'd3_fukutaro', title: 'Okonomiyaki at Fukutaro', category: 'restaurants', neighborhood: 'Sennichimae', lat: 34.6712, lng: 135.5084, openHours: '5:00 PM–11:00 PM (closed Tue)', price: '~$22/pp', resNote: 'Walk-in', source: 'curated', desc: 'Savory Osaka cabbage & pork belly pancake griddled live at the counter with dancing bonito flakes.' },
      { id: 'd3_moonshine', title: 'Record Bar MOON SHINE', category: 'cafes_bars', neighborhood: 'Sonezaki / Umeda', lat: 34.7007, lng: 135.5017, openHours: '8:00 PM–2:00 AM', price: '~$20/pp', resNote: 'Walk-in', source: 'maddy', pinIcon: '🎧', desc: 'Analog vinyl listening bar only a 7-min walk from The Osaka Station Hotel.' },
      { id: 'd3_ajito', title: 'Vinyl Records Only Bar AJITO', category: 'cafes_bars', neighborhood: 'Fukushima', lat: 34.6974, lng: 135.4865, openHours: '7:00 PM–1:00 AM', price: '~$20/pp', resNote: 'Walk-in', source: 'maddy', pinIcon: '🎧', desc: 'Intimate Fukushima hideout dedicated strictly to vinyl records, 1 JR stop west of Osaka Station.' },
      { id: 'd3_barjazz', title: 'Bar JAZZ | Record Bar', category: 'cafes_bars', neighborhood: 'Higashishinsaibashi', lat: 34.6733, lng: 135.5027, openHours: '8:00 PM–2:00 AM', price: '~$20/pp', resNote: 'Walk-in', source: 'maddy', pinIcon: '🎧', desc: 'Classic Shinsaibashi jazz record bar with shelves of vintage LPs and highballs.' },
      { id: 'd3_milkbar', title: 'Milk Bar Record Bar', category: 'cafes_bars', neighborhood: 'Higashishinsaibashi', lat: 34.6726, lng: 135.5045, openHours: '8:00 PM–2:00 AM', price: '~$20/pp', resNote: 'Walk-in', source: 'maddy', pinIcon: '🎧', desc: 'Cozy late-night turntable bar tucked steps from Bar JAZZ & Dotonbori.' },
      { id: 'd3_groovy', title: 'Groovy', category: 'cafes_bars', neighborhood: 'Minamisenba', lat: 34.6776, lng: 135.5066, openHours: '7:00 PM–1:00 AM', price: '~$20/pp', resNote: 'Walk-in', source: 'maddy', pinIcon: '🎧', desc: 'Laid-back Osaka vinyl bar leaning into funk, city pop & groove classics.' },
      { id: 'd3_castle', title: 'Osaka Castle & Nishinomaru Garden', category: 'museums', neighborhood: 'Chuo Ward', lat: 34.6873, lng: 135.5262, openHours: '9:00 AM–5:00 PM', price: '~$5/pp', resNote: 'Walk-in', source: 'curated', desc: 'Toyotomi Hideyoshi’s grand stone ramparts, moat gardens & panoramic views over Osaka.' },
      { id: 'd3_nakanoshima', title: 'Nakanoshima Museum of Art & River Walk', category: 'museums', neighborhood: 'Nakanoshima', lat: 34.6926, lng: 135.4918, openHours: '10:00 AM–5:00 PM (closed Mon)', price: '~$10/pp', resNote: 'Walk-in', source: 'curated', desc: 'Striking monolithic black-box contemporary art museum along the river island with cafés.' },
      { id: 'd3_amemura', title: 'Amerika-mura & Shinsaibashi', category: 'shopping', neighborhood: 'Shinsaibashi', lat: 34.6740, lng: 135.4993, openHours: '11:00 AM–8:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: 'Vintage denim hunting, indie streetwear & record shops in Osaka’s trendsetting arts quarter.' },
      { id: 'd3_karahori', title: 'Karahori Shopping Street', category: 'shopping', neighborhood: 'Chuo', lat: 34.6745, lng: 135.5137, openHours: '11:00 AM–6:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'maddy', desc: 'Pre-war sloped alleyways spared in WWII, filled with indie cafés, bakeries & crafts.' },
    ],
  },
  4: {
    zoneName: 'Nakazakicho, Kuromon, Namba Parks & Hozenji',
    zoneVibe: 'Your signature Saturday in Osaka — north-to-south from vinyl cafés to market grazing & lantern alleys.',
    items: [
      { id: 'd4_kuromon', title: 'Kuromon Ichiba Market', category: 'restaurants', neighborhood: 'Nippombashi', lat: 34.6659, lng: 135.5067, openHours: '9:00 AM–5:00 PM (peak before 2 PM)', price: '~$18/pp', resNote: 'Walk-in', source: 'curated', timingTip: 'Best before 2 PM', desc: 'Covered kitchen arcade — grilled giant scallops, fresh sea urchin, wagyu skewers & melons.' },
      { id: 'd4_hozenji', title: 'Hozenji Yokocho & Ura-Namba Alley Hopping', category: 'restaurants', neighborhood: 'Namba', lat: 34.6679, lng: 135.5028, openHours: '5:00 PM–11:30 PM', price: '~$40/pp', resNote: 'Walk-in', source: 'curated', timingTip: 'Best after 5:30 PM', desc: 'Mossy stone-paved lantern alley beside Hozenji Temple, plus intimate Ura-Namba izakayas & sake bars.' },
      { id: 'd4_yamakazu', title: 'Hozenji Yamakazu (Unagi)', category: 'restaurants', neighborhood: 'Hozenji Yokocho', lat: 34.6681, lng: 135.5024, openHours: '11:30 AM–2:30 PM, 5:00 PM–9:00 PM', price: '~$35/pp', resNote: 'Res. Rec.', source: 'maddy', desc: 'Crisp-skinned Kansai charcoal-grilled unagi tucked literally inside Hozenji Yokocho.' },
      { id: 'd4_kizu', title: 'Osaka Kizu Wholesale Market', category: 'restaurants', neighborhood: 'Namba South', lat: 34.6556, lng: 135.4976, openHours: '6:00 AM–11:00 AM (closed Wed/Sun)', price: '~$20/pp', resNote: 'Walk-in', source: 'maddy', timingTip: 'Early AM market', desc: 'Locals’ bustling early-morning wholesale market with sashimi & sushi breakfasts.' },
      { id: 'd4_nakazakicho', title: 'Nakazakicho Vinyl & Retro Cafés', category: 'cafes_bars', neighborhood: 'Nakazakicho / Umeda', lat: 34.7068, lng: 135.5048, openHours: '11:00 AM–6:00 PM', price: '~$10/pp', resNote: 'Walk-in', source: 'curated', pinIcon: '🎧', desc: 'Preserved pre-war wooden alleyway district right beside Umeda — vinyl cafés & pour-over roasters.' },
      { id: 'd4_nambaparks', title: 'Namba Parks Rooftop Garden', category: 'gardens', neighborhood: 'Namba', lat: 34.6617, lng: 135.5019, openHours: '10:00 AM–11:00 PM', price: 'Free', resNote: 'Walk-in', source: 'curated', desc: 'Terraced, tree-covered canyon rooftop garden above Namba — shaded benches & quiet mid-day unwind.' },
      { id: 'd4_yasaka', title: 'Namba Yasaka Jinja (Lion Shrine)', category: 'gardens', neighborhood: 'Namba', lat: 34.6614, lng: 135.4967, openHours: '6:30 AM–5:00 PM', price: 'Free', resNote: 'Walk-in', source: 'maddy', desc: 'Wild 12-meter giant lion-head stage believed to swallow bad luck — 5 min west of Namba Parks.' },
      { id: 'd4_minoh', title: 'Minoh Park & YUZUYA CAFE', category: 'gardens', neighborhood: 'North Hills', lat: 34.8471, lng: 135.4723, openHours: 'Trail 24h · Café 11:00 AM–5:00 PM', price: 'Free (café ~$10)', resNote: 'Walk-in', source: 'maddy', excludeFromBounds: true, timingTip: '30-min side trip north', desc: 'Forested waterfall gorge trail and serene riverside yuzu café if you crave nature.' },
      { id: 'd4_doguyasuji', title: 'Sennichimae Doguyasuji Cookware', category: 'shopping', neighborhood: 'Namba', lat: 34.6656, lng: 135.5038, openHours: '10:00 AM–6:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'maddy', desc: 'Chef knives, takoyaki pans, ceramics & noren curtains right between Kuromon and Namba Parks.' },
      { id: 'd4_tenjinbashi', title: 'Tenjinbashi-suji Arcade', category: 'shopping', neighborhood: 'Kita', lat: 34.7048, lng: 135.5117, openHours: '10:00 AM–8:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'maddy', desc: 'Japan’s longest covered shotengai arcade — 2.6 km of old-school snacks, tea & wares.' },
    ],
  },
  5: {
    zoneName: 'Central & South Kyoto (Arrival Afternoon)',
    zoneVibe: 'Easy landing day after Yamazaki whisky — casual bites near Hyatt Place & dusk torii gates.',
    items: [
      { id: 'd5_obanzai', title: 'Obanzai Dinner, Higashiyama', category: 'restaurants', neighborhood: 'Higashiyama', lat: 35.0050, lng: 135.7655, openHours: '5:30 PM–10:00 PM', price: '~$42/pp', resNote: 'Res. Rec.', source: 'curated', desc: 'Kyoto’s traditional home cooking — small seasonal plates of pickles, simmered tofu & river fish.' },
      { id: 'd5_toriyasu', title: 'Toriyasu (Kyoto Oyakodon)', category: 'restaurants', neighborhood: 'Marutamachi', lat: 35.0123, lng: 135.7599, openHours: '11:30 AM–2:00 PM, 5:00 PM–8:30 PM (closed Wed)', price: '~$12/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Historic Kyoto chicken specialty shop famed for silky oyakodon — 3 blocks south of Hyatt Place.' },
      { id: 'd5_sugari', title: 'Sugari (Hidden Machiya Ramen)', category: 'restaurants', neighborhood: 'Karasuma', lat: 35.0073, lng: 135.7623, openHours: '11:30 AM–3:00 PM, 6:00 PM–10:00 PM', price: '~$12/pp', resNote: 'Walk-in', source: 'maddy', desc: 'No-signage courtyard townhouse serving yuzu-scented tsukemen — 5 min from Hyatt Place.' },
      { id: 'd5_inari', title: 'Fushimi Inari Taisha', category: 'gardens', neighborhood: 'Fushimi', lat: 34.9671, lng: 135.7727, openHours: 'Open 24 hrs (lit at dusk)', price: 'Free', resNote: 'Walk-in', source: 'curated', timingTip: 'Best at dusk ~5 PM', desc: '10,000 vermillion torii gates winding up Mt. Inari — upper paths empty into lantern-lit silence.' },
    ],
  },
  6: {
    zoneName: 'East Kyoto — Ginkaku-ji, Nanzen-ji & Higashiyama',
    zoneVibe: 'Moss gardens, canal walks, calm Monday Higashiyama lanes & your first Kyoto dinner options.',
    items: [
      { id: 'd6_junsei', title: 'Yudofu at Junsei', category: 'restaurants', neighborhood: 'Nanzen-ji', lat: 35.0116, lng: 135.7915, openHours: '11:00 AM–3:30 PM, 5:00 PM–9:30 PM', price: '~$45/pp', resNote: 'Res. Rec.', source: 'curated', desc: 'Silken Kyoto tofu gently simmered in kombu dashi inside Nanzen-ji’s historic temple garden.' },
      { id: 'd6_mishimatei', title: 'Mishima-tei (Est. 1873 Wagyu Sukiyaki)', category: 'restaurants', neighborhood: 'Teramachi', lat: 35.0085, lng: 135.7671, openHours: '11:00 AM–9:30 PM (closed Tue/Wed — open Mon!)', price: '~$110/pp', resNote: 'Res. Required', source: 'dinner_idea', timingTip: 'Open Mondays', desc: 'Iconic 1873 wooden machiya serving Kyoto-style sugar-and-soy Wagyu sukiyaki tableside.' },
      { id: 'd6_hiro', title: 'Kyo-Yakiniku Hiro Kiyamachi (Kawayuka)', category: 'restaurants', neighborhood: 'Kamo River', lat: 35.0091, lng: 135.7711, openHours: '5:00 PM–11:00 PM', price: '~$70/pp', resNote: 'Res. Required', source: 'dinner_idea', desc: 'Open-air wooden kawayuka summer deck directly over the Kamo River grilling Kyoto Wagyu.' },
      { id: 'd6_kibunejaya', title: 'Kibunejaya (Waterfall Kawadoko)', category: 'restaurants', neighborhood: 'Kibune North', lat: 35.1234, lng: 135.7639, openHours: '11:00 AM–8:00 PM (May–Sep kawadoko)', price: '~$55/pp', resNote: 'Res. Required', source: 'maddy', excludeFromBounds: true, timingTip: '~45 min north of Kyoto', desc: 'Tatami platforms suspended directly over the rushing Kibune mountain river & waterfall.' },
      { id: 'd6_inoichi', title: 'Men-ya Inoichi', category: 'restaurants', neighborhood: 'Kawaramachi', lat: 35.0013, lng: 135.7670, openHours: '11:00 AM–2:30 PM, 5:30 PM–9:00 PM', price: '~$14/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Michelin Bib Gourmand crystal-clear bonito dashi ramen — great casual dinner backup.' },
      { id: 'd6_hikiniku', title: 'Hikiniku to Come (Kyoto)', category: 'restaurants', neighborhood: 'Kiyamachi', lat: 35.0063, lng: 135.7704, openHours: '11:00 AM–3:00 PM, 5:00 PM–9:00 PM (closed Wed)', price: '~$18/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Charcoal-grilled wagyu hamburg steaks served over hot clay-pot rice.' },
      { id: 'd6_inoda', title: 'Inoda Coffee Honten (1940)', category: 'cafes_bars', neighborhood: 'Nakagyo', lat: 35.0079, lng: 135.7606, openHours: '7:00 AM–6:00 PM', price: '~$12/pp', resNote: 'Walk-in', source: 'curated', desc: 'Legendary 1940 Kyoto kissaten — flannel-drip coffee & classic morning toast.' },
      { id: 'd6_hario', title: 'HARIO CAFE Kyoto Store', category: 'cafes_bars', neighborhood: 'Gion / Higashiyama', lat: 35.0011, lng: 135.7774, openHours: '10:00 AM–6:00 PM', price: '~$8/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Precision pour-over coffee & Japanese glass-brewing flagship inside a quiet townhouse.' },
      { id: 'd6_ginkakuji', title: 'Ginkaku-ji Silver Pavilion', category: 'gardens', neighborhood: 'Sakyo', lat: 35.0270, lng: 135.7982, openHours: '8:30 AM–5:00 PM', price: '~$7/pp', resNote: 'Walk-in', source: 'curated', desc: 'Iconic Zen temple with raked white sand cone & shaded hillside moss gardens.' },
      { id: 'd6_philosopher', title: "Philosopher's Path", category: 'gardens', neighborhood: 'Sakyo', lat: 35.0180, lng: 135.7930, openHours: 'Open 24 hrs', price: 'Free', resNote: 'Walk-in', source: 'curated', desc: 'Two kilometres of tranquil canal path lined with trees & early hydrangeas to Nanzen-ji.' },
      { id: 'd6_nanzenji', title: 'Nanzen-ji Temple & Aqueduct', category: 'gardens', neighborhood: 'Sakyo', lat: 35.0116, lng: 135.7937, openHours: '8:40 AM–5:00 PM', price: 'Free (sub-temples ~$4)', resNote: 'Walk-in', source: 'curated', desc: 'Grand Zen complex featuring an 1890 red-brick Roman aqueduct wrapped in pines & moss.' },
      { id: 'd6_higashiyama', title: 'Higashiyama — Sannen-zaka & Ninenzaka', category: 'gardens', neighborhood: 'Higashiyama', lat: 34.9990, lng: 135.7790, openHours: 'Lanes 24h · Shops 10:00 AM–5:30 PM', price: 'Free to stroll', resNote: 'Walk-in', source: 'curated', timingTip: 'Calmer on Monday afternoon', desc: 'Stone-paved lanes, wooden machiya, Kyo-yaki ceramics & Yasaka Pagoda views.' },
    ],
  },
  7: {
    zoneName: 'Ancient Nara & Pontocho Night',
    zoneVibe: '100% flexible Kintetsu daytrip from Hyatt Place Kyoto — bowing deer, giant Buddha, then rest & Pontocho.',
    items: [
      { id: 'd7_pontocho', title: 'Pontocho Alley & Kamo River Dinner', category: 'restaurants', neighborhood: 'Pontocho', lat: 35.0059, lng: 135.7711, openHours: '5:00 PM–11:00 PM', price: '~$45/pp', resNote: 'Res. Rec.', source: 'curated', timingTip: 'Evening riverside', desc: 'Lantern-lit riverside alley for yakitori, grilled river fish & local Kyoto craft sake.' },
      { id: 'd7_nakatanidou', title: 'Nakatanidou (High-Speed Mochi)', category: 'restaurants', neighborhood: 'Nara · Sanjo-dori', lat: 34.6818, lng: 135.8295, openHours: '10:00 AM–6:00 PM (often closed Tue — verify!)', price: '~$2/pc', resNote: 'Walk-in', source: 'maddy', timingTip: 'Check Tue closure', desc: 'Famous warm mugwort mochi pounded at blistering speed right on the walk to Todai-ji.' },
      { id: 'd7_ganko', title: 'Tonkatsu Ganko Nara', category: 'restaurants', neighborhood: 'Nara · Higashimuki', lat: 34.6815, lng: 135.8286, openHours: '11:30 AM–9:00 PM', price: '~$18/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Crisp pork cutlet lunch sets right by Kintetsu-Nara Station.' },
      { id: 'd7_goodmorning', title: 'GOOD morning RECORD BAR', category: 'cafes_bars', neighborhood: 'Kyoto · Kiyamachi', lat: 35.0034, lng: 135.7703, openHours: '6:00 PM–12:00 AM', price: '~$20/pp', resNote: 'Walk-in', source: 'maddy', pinIcon: '🎧', desc: 'Soulful analog vinyl bar packed with records & craft highballs — 3-min walk from Pontocho.' },
      { id: 'd7_todaiji', title: 'Nara: Todai-ji & Great Buddha', category: 'museums', neighborhood: 'Nara Park', lat: 34.6895, lng: 135.8398, openHours: '7:30 AM–5:30 PM', price: '~$4/pp', resNote: 'Walk-in', source: 'curated', desc: 'World’s largest wooden temple building housing the colossal 15-meter bronze Daibutsu.' },
      { id: 'd7_kasuga', title: 'Kasuga Taisha Shrine', category: 'museums', neighborhood: 'Nara Park', lat: 34.6814, lng: 135.8477, openHours: '6:30 AM–5:30 PM', price: 'Free (inner ~$3)', resNote: 'Walk-in', source: 'curated', desc: 'Thousands of bronze and stone lanterns tucked inside ancient Nara forest quietude.' },
      { id: 'd7_naramuseum', title: 'Nara National Museum', category: 'museums', neighborhood: 'Nara Park', lat: 34.6836, lng: 135.8364, openHours: '9:30 AM–5:00 PM (closed Mon)', price: '~$5/pp', resNote: 'Walk-in', source: 'maddy', desc: 'World-class Buddhist sculpture galleries — great A/C break across from Todai-ji.' },
      { id: 'd7_deer', title: 'Nara Park — Bowing Sika Deer', category: 'gardens', neighborhood: 'Nara Park', lat: 34.6851, lng: 135.8430, openHours: 'Open 24 hrs', price: 'Free (crackers ~$1.50)', resNote: 'Walk-in', source: 'curated', desc: '1,200 free-roaming sacred sika deer that bow for shika senbei rice crackers.' },
      { id: 'd7_yoshikien', title: 'Yoshikien Garden', category: 'gardens', neighborhood: 'Nara Park', lat: 34.6856, lng: 135.8371, openHours: '9:00 AM–5:00 PM', price: 'Free w/ passport', resNote: 'Walk-in', source: 'maddy', desc: 'Quiet pond, moss & tea gardens right beside Todai-ji — free for foreign visitors.' },
      { id: 'd7_rokuen', title: 'Rokuen (Deer Rescue Center)', category: 'gardens', neighborhood: 'Kasuga Forest', lat: 34.6810, lng: 135.8431, openHours: '10:00 AM–2:00 PM', price: 'Free', resNote: 'Walk-in', source: 'maddy', desc: 'Peaceful sanctuary caring for injured, pregnant & newborn sacred sika deer.' },
    ],
  },
  8: {
    zoneName: 'Arashiyama, Central Kyoto & Gion',
    zoneVibe: 'Early bamboo & Zen stones, midday Nishiki Market, unhurried tea recharge & Gion farewell evening.',
    items: [
      { id: 'd8_uokeya', title: 'Gion Uokeya U (1★ Cedar-Tub Unagi)', category: 'restaurants', neighborhood: 'Gion', lat: 35.0052, lng: 135.7746, openHours: '11:30 AM–2:00 PM, 5:00 PM–8:00 PM L.O. (closed Mon)', price: '~$65/pp', resNote: 'Res. Required', source: 'dinner_idea', timingTip: 'Open Wednesdays!', desc: '1-Michelin-star Gion eel specialist famous for oke-mabushi in a wooden cedar tub for two.' },
      { id: 'd8_endo', title: 'Tempura Endo Yasaka', category: 'restaurants', neighborhood: 'Gion', lat: 35.0005, lng: 135.7759, openHours: '11:30 AM–2:30 PM, 5:00 PM–9:30 PM', price: '~$120/pp', resNote: 'Res. Required', source: 'dinner_idea', desc: '100-year-old former Gion teahouse frying feather-light Kyoto veggies & seafood piece by piece.' },
      { id: 'd8_sugari', title: 'Sugari (Hidden Machiya Ramen)', category: 'restaurants', neighborhood: 'Karasuma', lat: 35.0073, lng: 135.7623, openHours: '11:30 AM–3:00 PM, 6:00 PM–10:00 PM (open Wed)', price: '~$12/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Hidden courtyard Kyoto machiya serving rich yuzu tsukemen — open Wednesdays right near Hyatt Place & Nishiki (note: Sarasa Nishijin is closed Wed).' },
      { id: 'd8_arabica', title: '% ARABICA Kyoto Arashiyama', category: 'cafes_bars', neighborhood: 'Arashiyama', lat: 35.0138, lng: 135.6766, openHours: '9:00 AM–6:00 PM', price: '~$6/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Iconic riverside espresso bar looking straight at Katsura River right after the Bamboo Grove.' },
      { id: 'd8_ippodo', title: 'Ippodo Tea Main Store (1717)', category: 'cafes_bars', neighborhood: 'Teramachi', lat: 35.0135, lng: 135.7689, openHours: '10:00 AM–5:00 PM (Tearoom L.O. 4:30 PM)', price: '~$10/pp', resNote: 'Walk-in', source: 'curated', desc: 'Whisk fresh ceremonial matcha inside Kyoto’s historic 1717 tea house — calm afternoon recharge.' },
      { id: 'd8_arashiyama', title: 'Arashiyama Bamboo Grove & Tenryu-ji', category: 'gardens', neighborhood: 'Arashiyama', lat: 35.0171, lng: 135.6711, openHours: 'Grove 24h · Tenryu-ji 8:30 AM–5:00 PM', price: 'Free / ~$5 garden', resNote: 'Walk-in', source: 'curated', timingTip: 'Best early ~8 AM', desc: 'Beat the crowds under towering morning bamboo, followed by Tenryu-ji’s 14th-century garden.' },
      { id: 'd8_ryoanji', title: 'Ryoan-ji Zen Garden', category: 'gardens', neighborhood: 'Ukyo Ward', lat: 35.0345, lng: 135.7186, openHours: '8:00 AM–5:00 PM', price: '~$4/pp', resNote: 'Walk-in', source: 'curated', desc: '500-year-old masterpiece: fifteen stones in raked white gravel where one always hides.' },
      { id: 'd8_kinkakuji', title: 'Kinkaku-ji Golden Pavilion', category: 'gardens', neighborhood: 'Kita Ward', lat: 35.0394, lng: 135.7292, openHours: '9:00 AM–5:00 PM', price: '~$7/pp', resNote: 'Walk-in', source: 'curated', desc: 'Pure gold-leaf pavilion reflected across Kyoko-chi mirror pond.' },
      { id: 'd8_gion', title: 'Gion & Shirakawa Canal Evening Walk', category: 'gardens', neighborhood: 'Gion', lat: 35.0037, lng: 135.7765, openHours: 'Open 24 hrs (lanterns ~6:00–9:00 PM)', price: 'Free', resNote: 'Walk-in', source: 'curated', timingTip: 'Best at dusk', desc: 'Stone-paved lanes & glowing canal lanterns as geiko hurry to evening appointments.' },
      { id: 'd8_nishiki', title: 'Nishiki Market', category: 'shopping', neighborhood: 'Nakagyo', lat: 35.0050, lng: 135.7649, openHours: '9:30 AM–5:00 PM (stalls wind down ~4:30 PM)', price: '~$15/pp grazing', resNote: 'Walk-in', source: 'curated', timingTip: 'Midday peak — closes ~4:30 PM', desc: '400-year covered food alley at full swing — fresh yuba, tamagoyaki, pickles & Aritsugu knives.' },
      { id: 'd8_teramachi', title: 'Teramachi & Shinkyogoku Arcades', category: 'shopping', neighborhood: 'Nakagyo', lat: 35.0095, lng: 135.7678, openHours: '10:00 AM–8:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: 'Shaded covered streets linking Nishiki, Ippodo Tea & antique/incense shops.' },
    ],
  },
  9: {
    zoneName: 'Hakone Arrival — Gora Kadan',
    zoneVibe: 'Travel light (forward bags Kyoto → Tokyo), grab soba in Hakone-Yumoto, then melt into your private onsen.',
    items: [
      { id: 'd9_soba', title: 'Hakone-Yumoto Buckwheat Soba', category: 'restaurants', neighborhood: 'Hakone-Yumoto', lat: 35.2335, lng: 139.1038, openHours: '11:00 AM–4:00 PM', price: '~$14/pp', resNote: 'Walk-in', source: 'curated', desc: 'Quick mountain buckwheat soba lunch right outside the station before heading up to Gora.' },
      { id: 'd9_rotemburo', title: 'Private Suzukake Rotemburo & Steam Sauna', category: 'misc', neighborhood: 'Gora Kadan', lat: 35.2466, lng: 139.0671, openHours: '24 hrs (private in-suite)', price: 'Included', resNote: 'Walk-in', source: 'curated', desc: 'Your private open-air volcanic stone bath, terrace & steam sauna inside Suzukake Suite.' },
    ],
  },
  10: {
    zoneName: 'Hakone Mountain Loop',
    zoneVibe: 'All daytime hours are 100% open — volcanic ropeway, sculpture park, and moss garden next door to Gora Kadan.',
    items: [
      { id: 'd10_eggs', title: 'Owakudani Black Eggs & Mountain Soba', category: 'restaurants', neighborhood: 'Owakudani', lat: 35.2495, lng: 139.0226, openHours: '9:00 AM–4:00 PM', price: '~$12/pp', resNote: 'Walk-in', source: 'curated', desc: 'Sulfuric volcanic black eggs (kuro-tamago) boiled right in the steaming hot springs.' },
      { id: 'd10_openair', title: 'Hakone Open-Air Museum', category: 'museums', neighborhood: 'Ninotaira', lat: 35.2467, lng: 139.0898, openHours: '9:00 AM–5:00 PM (last entry 4:30 PM)', price: '~$12/pp', resNote: 'Walk-in', source: 'curated', desc: '17 mountain acres of Henry Moore sculptures, Picasso pavilion & walk-in stained-glass tower.' },
      { id: 'd10_hakoneart', title: 'Hakone Museum of Art', category: 'museums', neighborhood: 'Gora', lat: 35.2478, lng: 139.0428, openHours: '9:30 AM–4:30 PM (closed Thu — open Fri!)', price: '~$8/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Velvet-green moss garden studded with maples & ancient ceramics — 5-min walk from Gora Kadan!' },
      { id: 'd10_owakudani', title: 'Owakudani Volcanic Vents & Ropeway', category: 'gardens', neighborhood: 'Owakudani', lat: 35.2442, lng: 139.0196, openHours: 'Ropeway 9:00 AM–4:45 PM', price: '~$15/pp', resNote: 'Walk-in', source: 'curated', timingTip: 'Clear morning for Mt. Fuji', desc: 'Ride the Hakone Ropeway over steaming sulfuric crater vents with dramatic Mt. Fuji views.' },
      { id: 'd10_onsen', title: 'Morning Onsen at Gora Kadan', category: 'misc', neighborhood: 'Gora Kadan', lat: 35.2466, lng: 139.0671, openHours: '24 hrs (private in-suite)', price: 'Included', resNote: 'Walk-in', source: 'curated', desc: 'Dawn soak in your private steaming stone bath as mountain mist drifts across the valley.' },
    ],
  },
  11: {
    zoneName: 'Tokyo Arrival — Ginza & Marunouchi',
    zoneVibe: 'Easy afternoon settling into Tokyo before your Ginza omakase anchor tonight.',
    items: [
      { id: 'd11_hanamaru', title: 'Nemuro Hanamaru KITTE', category: 'restaurants', neighborhood: 'Marunouchi / Tokyo Sta.', lat: 35.6798, lng: 139.7647, openHours: '11:00 AM–10:00 PM', price: '~$25/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Beloved Hokkaido conveyor sushi famous for thick scallops — right across from Tokyo Station.' },
      { id: 'd11_komari', title: 'Sushi Komari', category: 'restaurants', neighborhood: 'Akasaka', lat: 35.6736, lng: 139.7366, openHours: '5:30 PM–10:30 PM', price: '~$45/pp', resNote: 'Res. Rec.', source: 'maddy', desc: 'Approachable, high-value neighborhood sushi counter near Toranomon & Akasaka.' },
      { id: 'd11_ginzasix', title: 'Ginza Six & Mitsukoshi Depachika', category: 'shopping', neighborhood: 'Ginza', lat: 35.6696, lng: 139.7640, openHours: '10:30 AM–8:30 PM (Mitsukoshi 10 AM–8 PM)', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: 'Architectural rooftop garden & Tokyo’s premier subterranean luxury food halls.' },
    ],
  },
  12: {
    zoneName: 'East Tokyo — Tsukiji, Asakusa & Ueno',
    zoneVibe: '100% open Sunday — morning market bites, oldest temple, Ueno Antique Market & river cruise.',
    items: [
      { id: 'd12_tsukiji', title: 'Tsukiji Outer Market', category: 'restaurants', neighborhood: 'Tsukiji', lat: 35.6655, lng: 139.7708, openHours: '6:00 AM–2:00 PM (best 7–11 AM; some stalls closed Sun)', price: '~$22/pp', resNote: 'Walk-in', source: 'curated', timingTip: 'Morning only — winds down ~1 PM', desc: 'Freshly rolled tamagoyaki, grilled scallops & raw uni nigiri along historic market alleys.' },
      { id: 'd12_daikokuya', title: 'Tempura Daikokuya, Asakusa (1887)', category: 'restaurants', neighborhood: 'Asakusa', lat: 35.7118, lng: 139.7958, openHours: '11:00 AM–8:00 PM', price: '~$28/pp', resNote: 'Res. Rec.', source: 'curated', desc: 'Dark sesame-oil Edo shrimp tempura bowls served steps from Senso-ji since 1887.' },
      { id: 'd12_sakurada', title: 'Sakurada Edo Cuisine', category: 'restaurants', neighborhood: 'Asakusa', lat: 35.7111, lng: 139.7934, openHours: '11:30 AM–2:30 PM, 5:00 PM–9:00 PM', price: '~$30/pp', resNote: 'Res. Rec.', source: 'maddy', desc: 'Traditional Edo-period home cooking steps from Kaminarimon Thunder Gate.' },
      { id: 'd12_kayaba', title: 'Kayaba Coffee (Est. 1938)', category: 'cafes_bars', neighborhood: 'Yanaka / Ueno', lat: 35.7212, lng: 139.7707, openHours: '8:00 AM–6:00 PM (closed Mon — open Sun!)', price: '~$12/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Historic 1938 timber kissaten behind Ueno Park famous for thick warm tamago sando.' },
      { id: 'd12_sensoji', title: 'Senso-ji Temple & Nakamise-dori', category: 'gardens', neighborhood: 'Asakusa', lat: 35.7148, lng: 139.7967, openHours: 'Grounds 24h · Hall 6 AM–5 PM · Shops 9:30 AM–6 PM', price: 'Free', resNote: 'Walk-in', source: 'curated', desc: 'Tokyo’s oldest Buddhist temple (645 AD) with Kaminarimon Gate & heritage craft stalls.' },
      { id: 'd12_ueno', title: 'Ueno Park Antique Market & Ameyoko', category: 'shopping', neighborhood: 'Ueno', lat: 35.7141, lng: 139.7741, openHours: 'Ameyoko 10 AM–8 PM · Antique stalls ~10 AM–4 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'maddy', maddyNote: 'Antique market', timingTip: 'Sundays!', desc: 'Maddy’s only personally noted pin — Sunday antique browsing & lively Ameyoko market alleys.' },
      { id: 'd12_sumida', title: 'Sumida River Water Bus Cruise', category: 'misc', neighborhood: 'Asakusa Pier', lat: 35.7126, lng: 139.7997, openHours: '10:00 AM–5:15 PM (hourly boats)', price: '~$10/pp', resNote: 'Walk-in', source: 'curated', desc: 'Scenic cruise beneath twelve bridges from Asakusa south toward Tokyo Bay.' },
    ],
  },
  13: {
    zoneName: 'Nihonbashi, Kappabashi, Kanda & Marunouchi',
    zoneVibe: 'Craft-heavy Monday after early sumo practice — knives, sake cups, soba, 1887 stationery & optional jazz.',
    items: [
      { id: 'd13_yabusoba', title: 'Kanda Yabu Soba (1880)', category: 'restaurants', neighborhood: 'Kanda', lat: 35.6941, lng: 139.7735, openHours: '11:30 AM–8:00 PM (closed Wed)', price: '~$20/pp', resNote: 'Walk-in', source: 'curated', desc: 'Handcrafted cold buckwheat zarusoba in a heritage 1880 wooden teahouse.' },
      { id: 'd13_katsukami', title: 'Ginza Katsukami (Tonkatsu Omakase)', category: 'restaurants', neighborhood: 'Ginza', lat: 35.6716, lng: 139.7659, openHours: '11:30 AM–2:30 PM, 5:30 PM–9:00 PM', price: '~$85/pp', resNote: 'Res. Required', source: 'maddy', desc: 'Michelin-listed counter tasting of rare Japanese heritage pork cuts fried to order.' },
      { id: 'd13_curry', title: 'Curry wa Nomimono', category: 'restaurants', neighborhood: 'Akihabara', lat: 35.7009, lng: 139.7758, openHours: '11:00 AM–4:00 PM, 5:30 PM–9:30 PM', price: '~$10/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Cult-favorite hearty Japanese curry counter right inside Akihabara.' },
      { id: 'd13_cottonclub', title: 'Cotton Club Jazz, Marunouchi', category: 'cafes_bars', neighborhood: 'Marunouchi', lat: 35.6814, lng: 139.7673, openHours: '5:00 PM–10:30 PM (2 evening sets)', price: '~$55/pp', resNote: 'Res. Required', source: 'curated', pinIcon: '🎷', desc: 'Sophisticated live jazz supper club beneath the Marunouchi skyline (if energized).' },
      { id: 'd13_kappabashi', title: 'Kappabashi Knife Street, Dengama & Edo Kiriko', category: 'shopping', neighborhood: 'Kappabashi', lat: 35.7135, lng: 139.7890, openHours: '10:00 AM–5:30 PM', price: 'Free (knives ~$80–250)', resNote: 'Walk-in', source: 'curated', desc: 'One easy stroll: Damascus knives & whetstones, ceramic guinomi sake cups & hand-cut crystal.' },
      { id: 'd13_bumpodo', title: 'Bumpodo (Est. 1887 Stationery)', category: 'shopping', neighborhood: 'Kanda Jinbocho', lat: 35.6954, lng: 139.7609, openHours: '10:00 AM–6:30 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'maddy', desc: 'Multi-floor 1887 fine-art supplier — Japanese watercolors, paper & pens (10 min from Yabu Soba).' },
      { id: 'd13_akiba', title: 'Akihabara Electric Town', category: 'shopping', neighborhood: 'Akihabara', lat: 35.7023, lng: 139.7715, openHours: '10:00 AM–8:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: 'Retro gaming, multi-floor collector towers & electronics — skip for a nap if tired after sumo!' },
    ],
  },
  14: {
    zoneName: 'Meiji Jingu, Omotesando, Aoyama & Shibuya',
    zoneVibe: 'Build in a calm afternoon coffee reset before your 6:00 PM Yakult Swallows game at Meiji Jingu Stadium.',
    items: [
      { id: 'd14_prettypork', title: 'Pretty Pork Factory & Katsu Pulipo', category: 'restaurants', neighborhood: 'Harajuku', lat: 35.6684, lng: 139.7049, openHours: '11:30 AM–3:00 PM, 5:00 PM–10:00 PM', price: '~$30/pp', resNote: 'Res. Rec.', source: 'maddy', desc: 'Elevated Harajuku heritage-breed pork tonkatsu — great lunch swap for Maisen.' },
      { id: 'd14_maisen', title: 'Maisen Tonkatsu, Aoyama', category: 'restaurants', neighborhood: 'Omotesando', lat: 35.6665, lng: 139.7112, openHours: '11:00 AM–10:00 PM', price: '~$25/pp', resNote: 'Walk-in', source: 'curated', desc: 'Tender crispy pork cutlet inside a restored historic Tokyo bathhouse.' },
      { id: 'd14_nonbei', title: 'Shibuya Scramble & Nonbei Yokocho', category: 'restaurants', neighborhood: 'Shibuya', lat: 35.6595, lng: 139.7004, openHours: '5:00 PM–11:30 PM', price: '~$32/pp', resNote: 'Walk-in', source: 'curated', timingTip: 'Post-game nightcap', desc: 'Iconic crossing & tiny retro yakitori bars right after the Swallows game (optional).' },
      { id: 'd14_uokin', title: 'Uokin Brewing', category: 'restaurants', neighborhood: 'Shibuya', lat: 35.6583, lng: 139.6992, openHours: '5:00 PM–11:00 PM', price: '~$30/pp', resNote: 'Res. Rec.', source: 'maddy', desc: 'Bustling seafood & house-brewed craft beer izakaya steps from Shibuya Scramble.' },
      { id: 'd14_miamia', title: 'MIA MIA Kita-sando', category: 'cafes_bars', neighborhood: 'Sendagaya', lat: 35.6787, lng: 139.7061, openHours: '8:00 AM–6:00 PM', price: '~$8/pp', resNote: 'Walk-in', source: 'maddy', timingTip: 'Ideal pre-game coffee', desc: 'Friendly neighborhood café sitting directly between Meiji Jingu & Jingu Stadium.' },
      { id: 'd14_paddlers', title: 'Paddlers Coffee', category: 'cafes_bars', neighborhood: 'Nishihara / Yoyogi', lat: 35.6725, lng: 139.6798, openHours: '7:30 AM–4:00 PM (closed Mon — open Tue!)', price: '~$8/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Calm wooden-deck neighborhood roastery west of Yoyogi Park.' },
      { id: 'd14_nezu', title: 'Nezu Museum & Iris Gardens', category: 'museums', neighborhood: 'Aoyama', lat: 35.6621, lng: 139.7161, openHours: '10:00 AM–5:00 PM (closed Mon — open Tue!)', price: '~$9/pp', resNote: 'Walk-in', source: 'curated', desc: 'Kengo Kuma architectural gem housing pre-modern art & serene lantern stroll gardens.' },
      { id: 'd14_meiji', title: 'Meiji Jingu Sanctuary & Forest', category: 'gardens', neighborhood: 'Harajuku', lat: 35.6766, lng: 139.7097, openHours: 'Sunrise ~4:30 AM–Sunset ~6:30 PM', price: 'Free (inner garden ~$3)', resNote: 'Walk-in', source: 'curated', desc: '700,000 m² evergreen cedar forest surrounding Tokyo’s grandest Shinto shrine.' },
      { id: 'd14_omotesando', title: 'Omotesando & Cat Street', category: 'shopping', neighborhood: 'Omotesando', lat: 35.6660, lng: 139.7125, openHours: '11:00 AM–8:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: 'Zelkova tree-lined luxury architecture boulevard & indie boutiques on Cat Street.' },
    ],
  },
  15: {
    zoneName: 'Mitaka, Kichijoji & Ginza',
    zoneVibe: 'Built around Ghibli Museum at 11 AM & Bar High Five at 8:30 PM — chill park & alleys in between.',
    items: [
      { id: 'd15_harmonica', title: 'Kichijoji Harmonica Yokocho', category: 'restaurants', neighborhood: 'Kichijoji', lat: 35.7042, lng: 139.5796, openHours: '11:30 AM–11:00 PM (taverns peak after 5 PM)', price: '~$18/pp', resNote: 'Walk-in', source: 'curated', desc: 'Post-war grid of narrow alleys packed with ramen counters, gyoza stalls & tiny taverns.' },
      { id: 'd15_inokashira', title: 'Inokashira Park Stroll', category: 'gardens', neighborhood: 'Mitaka / Kichijoji', lat: 35.6997, lng: 139.5739, openHours: 'Open 24 hrs · Swan boats 9:30 AM–5:30 PM', price: 'Free (boats ~$5)', resNote: 'Walk-in', source: 'curated', desc: 'Picturesque shaded swan pond linking Studio Ghibli Museum straight to Kichijoji.' },
    ],
  },
  16: {
    zoneName: 'Daikanyama, Nakameguro, Ebisu & Roppongi',
    zoneVibe: '100% open design & nightlife day — bookstores, canal cafés, sunset city views & a secret vinyl bar.',
    items: [
      { id: 'd16_robata', title: 'Robata Dining, Roppongi', category: 'restaurants', neighborhood: 'Roppongi', lat: 35.6628, lng: 139.7314, openHours: '5:00 PM–11:00 PM', price: '~$75/pp', resNote: 'Res. Rec.', source: 'curated', desc: 'Charcoal hearth robatayaki grilling fresh Hokkaido seafood & veggies over binchotan.' },
      { id: 'd16_ivy', title: 'Ivy Place Daikanyama', category: 'restaurants', neighborhood: 'Daikanyama', lat: 35.6494, lng: 139.7000, openHours: '8:00 AM–10:00 PM', price: '~$22/pp', resNote: 'Walk-in', source: 'curated', desc: 'Sunlit terrace café right inside T-Site — classic buttermilk pancakes & iced coffee.' },
      { id: 'd16_a10', title: 'A10 (Hidden Vinyl Speakeasy)', category: 'cafes_bars', neighborhood: 'Ebisu', lat: 35.6473, lng: 139.7074, openHours: '7:00 PM–2:00 AM', price: '~$30/pp', resNote: 'Res. Rec.', source: 'maddy', pinIcon: '🎧', desc: 'Secret hi-fi vinyl & cocktail speakeasy entered through a wall of coin lockers, 8 min from Daikanyama.' },
      { id: 'd16_mori', title: 'Mori Art Museum & Tokyo City View', category: 'museums', neighborhood: 'Roppongi Hills', lat: 35.6605, lng: 139.7292, openHours: '10:00 AM–10:00 PM (closed Tue — open Thu!)', price: '~$15/pp', resNote: 'Walk-in', source: 'curated', timingTip: 'Best at sunset ~5:30 PM', desc: '53rd-floor contemporary art & 52nd-floor panoramic skyline observation deck.' },
      { id: 'd16_nakameguro', title: 'Nakameguro Canal Boutiques', category: 'gardens', neighborhood: 'Nakameguro', lat: 35.6441, lng: 139.6989, openHours: '11:00 AM–7:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: 'Tree-lined Meguro River canal stroll packed with artisanal roasters & design studios.' },
      { id: 'd16_tsite', title: 'Daikanyama T-Site & Tsutaya', category: 'shopping', neighborhood: 'Daikanyama', lat: 35.6489, lng: 139.7003, openHours: '9:00 AM–10:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: 'Award-winning architectural bookstore complex with design magazines, vinyl & outdoor lounge.' },
    ],
  },
  17: {
    zoneName: 'Shimokitazawa & Shinjuku',
    zoneVibe: '100% open Friday — morning vintage/vinyl hunting, garden reset, Grand Seiko hunting & lantern alleys.',
    items: [
      { id: 'd17_omoide', title: 'Omoide Yokocho & Golden Gai', category: 'restaurants', neighborhood: 'Shinjuku', lat: 35.6928, lng: 139.7001, openHours: '5:00 PM–12:00 AM+ (Golden Gai ~7 PM–2 AM)', price: '~$35/pp', resNote: 'Walk-in', source: 'curated', timingTip: 'Best after 7 PM', desc: 'Smoky binchotan skewers in "Memory Lane" followed by microscopic bars in Golden Gai.' },
      { id: 'd17_isetan', title: 'Shinjuku Isetan B2 Food Hall', category: 'restaurants', neighborhood: 'Shinjuku-sanchome', lat: 35.6915, lng: 139.7046, openHours: '10:00 AM–8:00 PM', price: '~$20/pp', resNote: 'Walk-in', source: 'curated', desc: 'Japan’s most celebrated subterranean gourmet depachika — graze pastries, bento & sushi.' },
      { id: 'd17_posy', title: 'JazzHaus POSY', category: 'cafes_bars', neighborhood: 'Shimokitazawa', lat: 35.6559, lng: 139.6674, openHours: '6:00 PM–1:00 AM (evening jazz bar)', price: '~$18/pp', resNote: 'Walk-in', source: 'maddy', pinIcon: '🎧', desc: 'Warm analog jazz listening bar tucked right inside Shimokitazawa’s vintage backstreets.' },
      { id: 'd17_arles', title: 'Cafe Arles', category: 'cafes_bars', neighborhood: 'Shinjuku', lat: 35.6939, lng: 139.7064, openHours: '11:30 AM–9:00 PM', price: '~$10/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Retro antique-lined Shinjuku kissaten with calm resident shop cats.' },
      { id: 'd17_gyoen', title: 'Shinjuku Gyoen National Garden', category: 'gardens', neighborhood: 'Shinjuku', lat: 35.6852, lng: 139.7101, openHours: '9:00 AM–5:30 PM (last entry 5 PM; closed Mon)', price: '~$3/pp', resNote: 'Walk-in', source: 'curated', timingTip: 'Closes 5:30 PM', desc: '144-acre sanctuary blending Japanese, English & French gardens in central Shinjuku.' },
      { id: 'd17_shimokita', title: 'Shimokitazawa Vintage & Vinyl Hunt', category: 'shopping', neighborhood: 'Shimokitazawa', lat: 35.6619, lng: 139.6672, openHours: '12:00 PM–8:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: 'Rare Japanese vinyl pressings, curated vintage Americana clothing & indie coffee.' },
      { id: 'd17_komehyo', title: 'Komehyo Shinjuku — Vintage Watches', category: 'shopping', neighborhood: 'Shinjuku', lat: 35.6922, lng: 139.7006, openHours: '11:00 AM–8:00 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: 'Authenticated vintage luxury & rare Grand Seiko JDM watches — steps from Shinjuku Gyoen.' },
    ],
  },
  18: {
    zoneName: 'Ginza Classics & Final Tokyo Saturday',
    zoneVibe: 'No Saitama trek! Enjoy Seiko Museum, classic Ginza lunches & a wide-open final Saturday night.',
    items: [
      { id: 'd18_rengatei', title: 'Omurice at Rengatei, Ginza (1900)', category: 'restaurants', neighborhood: 'Ginza', lat: 35.6715, lng: 139.7636, openHours: '11:15 AM–2:15 PM, 4:40 PM–8:00 PM (closed Sun — open Sat!)', price: '~$22/pp', resNote: 'Walk-in', source: 'curated', desc: 'Meiji-era birthplace of Japanese omurice served with rich classic demi-glace.' },
      { id: 'd18_grillbon', title: 'Grill Bon (Wagyu Katsu Sando)', category: 'restaurants', neighborhood: 'Ginza', lat: 35.6677, lng: 139.7653, openHours: 'Sat 11:00 AM–5:00 PM (closed Sun — hit today!)', price: '~$25/pp', resNote: 'Res. Rec.', source: 'maddy', desc: 'Cult-classic crispy medium-rare beef tenderloin katsu sandwich in a retro Ginza basement.' },
      { id: 'd18_katsukami', title: 'Ginza Katsukami (Tonkatsu Omakase)', category: 'restaurants', neighborhood: 'Ginza', lat: 35.6716, lng: 139.7659, openHours: '11:30 AM–2:30 PM, 5:30 PM–9:00 PM', price: '~$85/pp', resNote: 'Res. Required', source: 'maddy', desc: 'Michelin-listed counter tasting of rare Japanese heritage pork cuts — fun final-night splurge!' },
      { id: 'd18_ramen', title: 'Midnight Ginza Ramen & Highballs', category: 'restaurants', neighborhood: 'Ginza', lat: 35.6717, lng: 139.7645, openHours: '6:00 PM–2:00 AM', price: '~$16/pp', resNote: 'Walk-in', source: 'curated', desc: 'Final Saturday nightcap — steaming ramen bowls and ice-cold Suntory highballs.' },
      { id: 'd18_shiseido', title: 'Shiseido Parlour Ginza', category: 'cafes_bars', neighborhood: 'Ginza', lat: 35.6689, lng: 139.7623, openHours: '11:30 AM–8:30 PM (closed Mon — open Sat!)', price: '~$28/pp', resNote: 'Walk-in', source: 'curated', desc: 'Storied 1902 Ginza salon serving coffee, eggs & jewel-like seasonal desserts.' },
      { id: 'd18_itoya', title: 'Ginza Chuo-dori & Itoya 12-Floor Stationery', category: 'shopping', neighborhood: 'Ginza', lat: 35.6736, lng: 139.7676, openHours: '10:00 AM–8:00 PM · Street car-free 12–6 PM', price: 'Free to browse', resNote: 'Walk-in', source: 'curated', desc: 'Pedestrian-only weekend avenue & Tokyo’s legendary 12-floor flagship stationery store.' },
      { id: 'd18_wildcard', title: 'Final Saturday Wildcard', category: 'misc', neighborhood: 'Anywhere in Tokyo', lat: 35.6717, lng: 139.7645, openHours: 'Flexible all day', price: 'Free – ~$50+', resNote: 'Walk-in', source: 'curated', desc: 'No Saitama trek — revisit a favorite neighborhood, hunt last-minute gifts, or catch a show on the fly.' },
    ],
  },
  19: {
    zoneName: 'Ginza Morning & Tokyo Station Departure',
    zoneVibe: 'Zero cross-town backtracking — keep everything steps from your hotel, luggage & the direct N’EX train.',
    items: [
      { id: 'd19_kimuraya', title: 'Kimuraya Honten Bakery (1869)', category: 'restaurants', neighborhood: 'Ginza', lat: 35.6711, lng: 139.7651, openHours: '10:00 AM–8:00 PM', price: '~$12/pp', resNote: 'Walk-in', source: 'curated', desc: 'Japan’s oldest bakery — warm oven-fresh anpan on Ginza’s main boulevard.' },
      { id: 'd19_farewell_lunch', title: 'Ginza Farewell Lunch / Tokyo Station Ramen Street', category: 'restaurants', neighborhood: 'Ginza / Tokyo Sta.', lat: 35.6710, lng: 139.7660, openHours: '10:30 AM–10:00 PM (Tokyo Sta. open Sun!)', price: '~$20/pp', resNote: 'Walk-in', source: 'curated', desc: 'Zero-backtracking final meal steps from your luggage — Tokyo Station Ramen Street, Ginza ramen, or bento before N’EX.' },
      { id: 'd19_hanamaru', title: 'Nemuro Hanamaru KITTE', category: 'restaurants', neighborhood: 'Marunouchi / Tokyo Sta.', lat: 35.6798, lng: 139.7647, openHours: '11:00 AM–10:00 PM (open Sun!)', price: '~$25/pp', resNote: 'Walk-in', source: 'maddy', desc: 'Hokkaido conveyor sushi directly across from Tokyo Station N’EX platform.' },
      { id: 'd19_hamarikyu', title: 'Hamarikyu Imperial Gardens', category: 'gardens', neighborhood: 'Shiodome', lat: 35.6596, lng: 139.7631, openHours: '9:00 AM–5:00 PM (last entry 4:30 PM)', price: '~$2/pp', resNote: 'Walk-in', source: 'curated', desc: 'Edo-period shogun’s tidal pond garden framed by skyscrapers — matcha at the floating teahouse.' },
    ],
  },
};

export function getDayGuide(day: number): DayZoneGuide {
  return DAY_GUIDES[day] || { zoneName: 'Japan', zoneVibe: '', items: [] };
}
