import type { Activity, DayMeals } from '@/types';

// LAYER 1: ONLY Locked-In Anchors (real clock times, flights, trains, hotel check-ins, tickets, lotteries & must-reserve tables).
// Everything else lives in src/data/dayGuide.ts as Today's Area Guide with zero fake timestamps!
export const activities: Record<number, Activity[]> = {
  1: [
    { lat:34.7855, lng:135.4382, title:"Osaka Itami Airport (ITM)",        time:"06:55 PM",   type:"transit",    desc:"Arrive via ANA NH011 (ORD→NRT, Premium Economy) + NH2177 (NRT→ITM). Direct 25-minute Airport Limousine Bus or taxi straight to Osaka Station / Umeda.", duration:"~45 min", etiquette:"Keep voices calm on airport buses/trains; place taxi fares on the payment tray — no tipping anywhere in Japan." },
    { lat:34.7003, lng:135.4950, title:"The Osaka Station Hotel",          time:"07:45 PM",   type:"hotel",      desc:"BOOKED ✓ — Brand-new Autograph Collection luxury flagship towering on floors 30–38 of JP Tower directly atop JR Osaka Station. Unpack for 4 nights.", duration:"check-in", etiquette:"Physical passports required at check-in (Japanese law); no tipping bellhops or housekeeping." },
  ],
  2: [
    { lat:34.7775, lng:135.2417, title:"Kobe Championship Golf (Naruo / Rokko)", time:"08:30 AM", type:"nature",  desc:"Thursday weekday morning golf in the Kobe hills — targeting C.H. Alison's historic Naruo Golf Club (or 1903 Kobe Golf Club / Rokko Kokusai East Course) with full caddie service.", duration:"~5 hrs", etiquette:"DRESS CODE: Blazer/jacket required entering clubhouse, collared shirt tucked in, no denim/sneakers. Arrive 45 min early; no visible tattoos in shared clubhouse baths." },
    { lat:34.6908, lng:135.1950, title:"Kobe Beef Teppanyaki, Misono",     time:"07:00 PM",   type:"restaurant", cuisineStyle:"A5 Kobe Beef Teppanyaki", desc:"The original teppanyaki restaurant, open since 1945. Melt-in-your-mouth certified A5 Tajima Kobe beef seared tableside on iron.", duration:"~2 hrs", etiquette:"DRESS CODE: Smart casual (collared shirt/blouse, no shorts or flip-flops); skip heavy cologne/perfume near the iron grill; no tipping." },
  ],
  3: [],
  4: [],
  5: [
    { lat:34.8856, lng:135.6648, title:"Suntory Yamazaki Distillery",      time:"10:00 AM",   type:"museum",     desc:"En route from Osaka to Kyoto on the JR Kyoto Line — Japan's birthplace of whisky (est. 1923). VIP tour and premium tasting of rare aged single malts. (Forward large bags Osaka → Kyoto via Takkyubin or drop at Kyoto Station so you're hands-free!)", duration:"~2.5 hrs", etiquette:"Zero-tolerance drunk-driving law (trains only — already set!); bring physical passports; avoid strong perfume/cologne before nosing whiskies." },
    { lat:35.0161, lng:135.7595, title:"Hyatt Place Kyoto",                time:"01:30 PM",   type:"hotel",      desc:"4 nights booked 100% on Hyatt points (60k pts) right atop Marutamachi Station beside the Kyoto Imperial Palace. Check in, shower, and take a relaxed afternoon breather.", duration:"check-in", etiquette:"Physical passports required at check-in; front desk can arrange Takkyubin bag forwarding to Tokyo." },
  ],
  6: [
    { lat:35.0085, lng:135.7671, title:"Open Kyoto Special Dinner Slot (TBD)", time:"07:00 PM", type:"restaurant", cuisineStyle:"Sukiyaki / Yakiniku / Kawadoko", desc:"Optional anchor — reserve ahead if you want Mishima-tei (1873 Wagyu Sukiyaki, open Mon), Kamo River Kawayuka, or Kibunejaya; otherwise keep Monday night casual from the Area Guide below.", duration:"~2 hrs", etiquette:"Smart casual + clean, hole-free socks (shoes come off for tatami rooms at Mishima-tei & Kibunejaya)." },
  ],
  7: [],
  8: [
    { lat:35.0052, lng:135.7746, title:"Open Kyoto Farewell Dinner Slot (TBD)", time:"07:30 PM", type:"restaurant", cuisineStyle:"1★ Unagi / Kyoto Tempura", desc:"Optional anchor — reserve ahead if you want Gion Uokeya U (1★ Michelin cedar-tub unagi, open Wed) or Tempura Endo Yasaka; otherwise pick on the fly in Gion.", duration:"~2 hrs", etiquette:"Smart casual + clean socks; NO strong perfume/cologne at Tempura Endo or Gion Uokeya U; strictly honor Gion's posted No-Photo private-alley signs." },
  ],
  9: [
    { lat:35.2553, lng:139.1572, title:"Kyoto → Odawara Shinkansen",       time:"10:30 AM",   type:"transit",    desc:"Forward large suitcases from Kyoto to Tokyo via Takkyubin in the morning, then ride the Hikari Bullet Train past Mount Fuji to Odawara and up the mountain railway to Gora.", duration:"~2.5 hrs", etiquette:"Forward big suitcases via Takkyubin first; phones on silent (take calls in vestibule); eating ekiben bento IS welcome on Shinkansen." },
    { lat:35.2466, lng:139.0671, title:"Gora Kadan (Suzukake Suite)",      time:"03:00 PM",   type:"hotel",      desc:"BOOKED ✓ — Former imperial summer villa in Hakone. Private open-air stone onsen bath (rotemburo), steam sauna, and pure serenity for 2 nights.", duration:"check-in", etiquette:"Shoes off at entrance; wear yukata LEFT-over-RIGHT (never right-over-left!); wash & rinse thoroughly BEFORE entering onsen; keep towel out of water. Private suite bath = zero tattoo restrictions." },
    { lat:35.2466, lng:139.0671, title:"In-Room Traditional Shiatsu Massage", time:"05:00 PM", type:"nature",   desc:"Authentic Japanese Shiatsu acupressure performed in-room on tatami after your private outdoor onsen soak before dinner.", duration:"~1 hr", etiquette:"Wear provided yukata or loose loungewear; no tipping (service is included)." },
    { lat:35.2466, lng:139.0671, title:"Kaiseki Dinner, Gora Kadan",       time:"07:30 PM",   type:"restaurant", cuisineStyle:"Ryokan Kaiseki (12-Course)", desc:"Twelve exquisite seasonal courses served in-room on ancestral lacquerware, highlighting mountain forage and Sagami Bay seafood.", duration:"~2.5 hrs", etiquette:"Wearing your provided yukata (left-over-right!) to in-room dinner is traditional & encouraged; no tipping." },
  ],
  10: [
    { lat:35.2466, lng:139.0671, title:"Kaiseki Dinner, Gora Kadan",       time:"07:30 PM",   type:"restaurant", cuisineStyle:"Ryokan Kaiseki / Sushi Kadan", desc:"Second night's bespoke menu in-room (or optional swap to the intimate Sushi Kadan omakase counter). All daytime hours are 100% open!", duration:"~2.5 hrs", etiquette:"Yukata welcome in-suite; if swapping to the Sushi Kadan counter, wear smart casual & skip perfume/cologne." },
  ],
  11: [
    { lat:35.2439, lng:139.1074, title:"Odakyu Romancecar → Tokyo",        time:"10:30 AM",   type:"transit",    desc:"Reserved-seat express train descending through the green Tanzawa mountains straight into Shinjuku / Tokyo.", duration:"~1.5 hrs", etiquette:"Reserved seats — keep phones on silent; light snacks/drinks OK on Romancecar (avoid eating on local Tokyo subways afterward)." },
    { lat:35.6717, lng:139.7645, title:"Tokyo Luxury Hotel Check-in",      time:"01:30 PM",   type:"hotel",      desc:"Settle into your 8-night Tokyo base (Ginza / Toranomon), where your forwarded suitcases await in-room. Book Jan 2027 to trigger 1H 2027 -$300 Amex Platinum credit.", duration:"check-in", etiquette:"Physical passports required at check-in; no tipping bellhops or concierge." },
    { lat:35.6718, lng:139.7653, title:"Sushi Counter Omakase, Ginza",     time:"07:30 PM",   type:"restaurant", cuisineStyle:"Edomae Sushi Omakase", desc:"An intimate 8-seat hinoki counter omakase feast in Ginza (Sawada / Harutaka / Sushi Suzuki), savoring peak catches from Toyosu.", duration:"~2 hrs", etiquette:"DRESS & COUNTER RULES: Smart casual; STRICT NO perfume/cologne (ruins delicate fish aroma); arrive 5–10 min early; eat each nigiri within seconds (fingers or chopsticks both proper); never rub chopsticks together; no tipping." },
  ],
  12: [],
  13: [
    { lat:35.6825, lng:139.7791, title:"Arashio Stable — Sumo Morning Practice", time:"07:30 AM", type:"museum", desc:"Watch massive sumo rikishi train up close during morning keiko practice through the street-level viewing gallery in Nihonbashi. (~7:30–9:30 AM window, walk-in — verify arashio.net the night before!)", duration:"~2 hrs", etiquette:"STRICT SILENCE outside the viewing window; NO flash photography; don't lean on glass or block neighborhood sidewalk; confirm schedule on arashio.net the night before." },
  ],
  14: [
    { lat:35.6745, lng:139.7171, title:"Tokyo Yakult Swallows at Meiji Jingu Stadium", time:"06:00 PM", type:"nature", desc:"Historic 1926 open-air ballpark (where Babe Ruth played in 1934!). Umbrella dance, brass bands, and cold draft beer poured at your seat. (Tokyo Dome Giants as rain backup.)", duration:"~3 hrs", etiquette:"Grab mini umbrellas at the gate for the 7th-inning dance; avoid wearing opposing gear in home sections; sort cups/trash at concourse bins." },
  ],
  15: [
    { lat:35.6964, lng:139.5706, title:"Studio Ghibli Museum, Mitaka",     time:"11:00 AM",   type:"museum",     desc:"Hayao Miyazaki's whimsical museum featuring original hand-drawn animation cels, sketches, and an exclusive short film. HARD ALARM: tickets drop May 9, 2027 at 8:00 PM CT (May 10, 10 AM JST).", duration:"~2.5 hrs", etiquette:"STRICT NO photography or video anywhere inside the museum (rooftop Laputa robot OK); physical passports required to match ticket names." },
    { lat:35.6709, lng:139.7657, title:"Bar High Five, Ginza",             time:"08:30 PM",   type:"restaurant", cuisineStyle:"Bespoke Craft Cocktails", desc:"World-renowned master mixologist Hidetsugu Ueno's intimate cocktail lounge. Bespoke, surgical drink craft.", duration:"~2 hrs", etiquette:"DRESS CODE: Smart casual (no shorts, sandals, or sportswear); calm quiet lounge; ask before taking drink photos (never photograph guests); cover charge applies; no tipping." },
  ],
  16: [],
  17: [],
  18: [
    { lat:35.6698, lng:139.7662, title:"Seiko Museum Ginza",               time:"10:00 AM",   type:"museum",     desc:"Six floors celebrating Japanese horology, from ancient pendulum clocks to Grand Seiko mechanical tourbillons. Free timed online slot opens ~2 weeks prior.", duration:"~1.5 hrs", etiquette:"Arrive on time for your free timed entry; quiet gallery etiquette & respect per-floor photo icons." },
  ],
  19: [
    { lat:35.6812, lng:139.7671, title:"Narita Express (N'EX) — Tokyo Sta. → NRT T1", time:"01:30 PM", type:"transit", desc:"Direct reserved-seat express train from Tokyo Station (5-min taxi from Ginza) straight into Narita Terminal 1.", duration:"~60 min", etiquette:"Use car-end luggage racks; phones on silent; double-check any Kappabashi knives are packed in CHECKED luggage (never carry-on!)." },
    { lat:35.7720, lng:140.3929, title:"Narita International Airport (NRT) — ANA NH012", time:"05:00 PM", type:"transit", desc:"BOOKED ✓ — ANA Premium Economy NH012 departing 5:00 PM for Chicago (ORD). Enjoy the ANA Business Lounge (noodle bar, draft beer & showers) before boarding.", duration:"departure", etiquette:"Keep passports handy at exit customs; any Japanese chef knives & whisky bottles must be in checked baggage." },
  ],
};

export const haikus: Record<number, string[]> = {
  1:  ["Long wings touch the west\nlantern steam curls in Namba\narrive, eat, exhale", "Neon hits the canal\ncrispy skewers on the plate\nOsaka begins"],
  2:  ["Bay beneath the ridge\niron club cuts through clean air\nmorning on the green", "Sizzle on the iron\nmarbled beef dissolves like cream\nKobe in the dark"],
  3:  ["Stone walls guard the moat\nblack box gleams along the shore\nOsaka moves fast", "Indigo and cloth\ngriddled cabbage on the heat\nOsaka night hums"],
  4:  ["Fresh ice on the stall\ngiant scallops hiss on coals\nKuromon wakes loud", "Mossy stone lanterns\nsake pours in narrow lanes\nOsaka glows warm"],
  5:  ["Three rivers converge\noak remembers what spring said\nsip slowly, one dram", "Vermillion gates climb\nthe mountain mist holds the dusk\nKyoto opens wide"],
  6:  ["Silken tofu steams\ncanal waters drift past moss\nevening table waits", "Sand cone waits for moon\nthe pavilion ungilded\nsilver needs no proof"],
  7:  ["Fifteen meters bronze\nsacred deer bow on the path\nNara holds the calm", "Lanterns line the stream\nriverside breeze cools the night\nPontocho pours sake"],
  8:  ["Fresh matcha is whisked\nteramachi shades the walk\nGion lights its lamps", "Bamboo bends in mist\nstones rest quiet in raked white\nold Kyoto breathes"],
  9:  ["The train folds upward\ncedar ravines grip the rail\nthe mountain yields first", "Mineral waters steam\nhands release the weary spine\npeace on mountain mats"],
  10: ["Kaiseki arrives\nlacquer glows in evening mist\nstillness in the hills", "Bronze figures stand still\npeaks do not know their own names\nboth belong to sky"],
  11: ["Romancecar glides fast\nmountains thin to tower grids\nTokyo begins", "Hinoki counter\nsea urchin shines under light\nfirst bite of the capital"],
  12: ["Fresh ice on the stall\nmorning tuna sliced like glass\nflavour before light", "Thunder Gate looms high\nincense clouds above the stone\nwater bus glides south"],
  13: ["Giants collide hard\nsand sprays in the early light\nancient ritual", "Sharp blades and cut glass\ncups of clay for winter sake\ncraft passed down through hands"],
  14: ["Cracking wood and brass\nballoons rise through summer air\nTokyo cheers the night", "Silent cedar path\nforest holds the sacred gate\npeace in the metropolis"],
  15: ["Pencil sketches dream\ncolors leap from cell to sky\nMiyazaki smiles", "Hidetsugu pours\nthree drinks balanced to the grain\nsilence between sips"],
  16: ["Books climb to the roof\narchitecture curves with light\nmorning in the trees", "Canal waters slow\ncoffee drifts through open doors\ntowers glow at dusk"],
  17: ["Vinyl spins in grooves\nindigo and worn wool coats\nindie spirit lives", "Green sanctuary\nlanterns flicker in the lane\nsip in Golden Gai"],
  18: ["Brass gears turn in light\ncenturies held on one wrist\nGinza keeps the beat", "Lanterns warm the lane\none last Saturday in steam\nTokyo stays late"],
  19: ["Steel tracks slip away\nthe gate opens to the east\ncarry what you learned", "One last garden path\nclouds unravel in the sky\nhomeward bound tonight"],
};

export const _H5 = [
  "old stone steps breathe moss","cedar shadows fall","salt dissolves the day",
  "bronze figures stand still","the sea arrives raw","cold iron waits here",
  "light floods the canal","bamboo fills the cup","the train folds backward",
  "green columns rise straight","three rivers converge","worn tatami holds",
  "pine boughs brush the path","lanterns glow at dusk","ink dries on thin wax",
  "jade hills rise and fall","crisp wind off the ridge","clouds unravel slow",
  "silence fills the gate","petals meet the stream","mist erases roads",
];

export const _H7 = [
  "neon signs blur into signs","ando left no more","the forest breathes deep",
  "stone lanterns emerge from leaves","raked stone, clear stream, cedar shade",
  "the whisk turns froth into art","the actor's mask holds the lake",
  "peaks do not know their own names","dashi, then lacquer, then tea",
  "the pendulum marks the year","each gear a piece of the hour",
  "panko sizzles in the oil","two towers share one open sky",
  "tatami glows at twilight","a thousand-year calm descends",
  "the pavilion never speaks","moss does the quiet talking",
  "cherry boughs bend to the stream","froth holds the mountain's shadow",
  "salt, char, and the long cold night","walk slowly through the bamboo",
];

export const _H5b = [
  "Tokyo begins","hold it, feel the edge","breathe in, then release",
  "still water, still trade","Osaka laughs loud","arrive, then be still",
  "carry what you learned","the mountain yields first","this is the whole meal",
  "no sound, only stalk","time assembles still","sip slowly, one dram",
  "sleep in the station","moss keeps the secret","quiet follows you",
  "both belong to sky","walk, then walk again","nothing is explained",
];

export function _genHaiku(seed: string): string {
  const h = (arr: string[], s: number) => arr[Math.abs(s) % arr.length];
  const code = seed.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  return `${h(_H5, code)}\n${h(_H7, code + 3)}\n${h(_H5b, code + 7)}`;
}

export const meals: Record<number, DayMeals> = {
  1:  { breakfast: { text: "In transit — ANA Premium Economy into Narita + ANA Lounge ramen bar", booked: true }, lunch: { text: "ANA Lounge Narita Terminal 1 (hot shower, tonkotsu ramen & draft beer)", booked: true }, dinner: { text: "Dotonbori & Kushikatsu Daruma · or Wagyu IDATEN (see Area Guide)", booked: false } },
  2:  { breakfast: { text: "Umeda kissaten coffee & thick-cut toast before heading to Kobe", booked: false }, lunch: { text: "Golf clubhouse lunch overlooking Kobe & Osaka Bay", booked: false }, dinner: { text: "Kobe Beef Teppanyaki at Misono · certified A5 Tajima beef seared tableside", booked: false } },
  3:  { breakfast: { text: "Umeda kissaten coffee & pastries before heading to Osaka Castle", booked: false }, lunch: { text: "Nakanoshima riverside café or Karahori neighborhood lunch", booked: false }, dinner: { text: "Okonomiyaki at Fukutaro · savory griddled cabbage pancake + vinyl bar nightcap", booked: false } },
  4:  { breakfast: { text: "Nakazakicho vinyl & retro café · pour-over coffee & morning toast", booked: false }, lunch: { text: "Kuromon Ichiba Market · grilled giant scallops, fresh uni & wagyu skewers", booked: false }, dinner: { text: "Hozenji Yokocho & Ura-Namba · or Hozenji Yamakazu unagi (see Area Guide)", booked: false } },
  5:  { breakfast: { text: "Osaka Station bakery coffee before hopping the 22-min JR train to Yamazaki", booked: false }, lunch: { text: "Light soba or Toriyasu oyakodon near Hyatt Place Kyoto after check-in", booked: false }, dinner: { text: "Higashiyama Obanzai · Kyoto traditional small seasonal home-cooked plates", booked: false } },
  6:  { breakfast: { text: "Inoda Coffee Honten · legendary 1940 kissaten, flannel drip coffee and toast", booked: false }, lunch: { text: "Yudofu at Junsei · simmered silken tofu in the historic Nanzen-ji temple garden", booked: false }, dinner: { text: "Kyoto Special Dinner (Optional Anchor — Mishima-tei, Kawayuka, Kibunejaya, or casual Maddy picks)", booked: false } },
  7:  { breakfast: { text: "Marutamachi café espresso before direct Kintetsu train to Nara", booked: false }, lunch: { text: "Nara Park teahouse, Nakatanidou mochi, or Tonkatsu Ganko Nara", booked: false }, dinner: { text: "Pontocho Alley · riverside yakitori + GOOD morning RECORD BAR nightcap", booked: false } },
  8:  { breakfast: { text: "% ARABICA Arashiyama riverside coffee & bakery after early bamboo stroll", booked: false }, lunch: { text: "Nishiki Market midday grazing (fresh yuba, tamagoyaki, pickles) or Sugari hidden machiya ramen", booked: false }, dinner: { text: "Kyoto Farewell Dinner (Optional Anchor — Gion Uokeya U unagi, Tempura Endo, or pick on the fly)", booked: false } },
  9:  { breakfast: { text: "Ekiben on the Shinkansen speeding past Mount Fuji", booked: false }, lunch: { text: "Hakone-Yumoto buckwheat soba upon mountain arrival", booked: false }, dinner: { text: "Gora Kadan in-room Kaiseki banquet · twelve courses served on ancestral lacquerware", booked: true  } },
  10: { breakfast: { text: "Gora Kadan traditional ryokan breakfast in-room", booked: true  }, lunch: { text: "Owakudani black eggs & volcanic spring ramen", booked: false }, dinner: { text: "Gora Kadan second evening bespoke kaiseki (or Sushi Kadan counter swap)", booked: true  } },
  11: { breakfast: { text: "Gora Kadan farewell in-room ryokan breakfast before Romancecar", booked: true  }, lunch: { text: "Nemuro Hanamaru KITTE or Shinjuku ramen upon Tokyo arrival", booked: false }, dinner: { text: "Ginza Hinoki Counter Sushi · seasonal omakase nigiri", booked: false } },
  12: { breakfast: { text: "Tsukiji Outer Market · tamagoyaki, grilled scallops and sea urchin breakfast", booked: false }, lunch: { text: "Tempura Daikokuya Asakusa (1887) · or Sakurada Edo Cuisine", booked: false }, dinner: { text: "Open East Tokyo / Ginza evening — Sumida riverfront or Kayaba Coffee afternoon", booked: false } },
  13: { breakfast: { text: "Nihonbashi kissaten morning toast and siphon coffee", booked: false }, lunch: { text: "Kanda Yabu Soba (1880) · cold zarusoba with heritage dipping sauce", booked: false }, dinner: { text: "Open — Cotton Club jazz supper, Ginza Katsukami, or Curry wa Nomimono", booked: false } },
  14: { breakfast: { text: "Aoyama café or Paddlers Coffee before Meiji Jingu", booked: false }, lunch: { text: "Pretty Pork Factory (Harajuku) or Maisen Tonkatsu Aoyama", booked: false }, dinner: { text: "Meiji Jingu Stadium yakitori & draft beer + optional Nonbei / Uokin Brewing", booked: false } },
  15: { breakfast: { text: "Mitaka bakery morning set before Ghibli entry", booked: false }, lunch: { text: "Kichijoji Harmonica Yokocho · artisan ramen and gyoza counter", booked: false }, dinner: { text: "Bar High Five bespoke cocktails & Ginza small plates", booked: false } },
  16: { breakfast: { text: "Ivy Place Daikanyama · buttermilk pancakes under the terrace trees", booked: false }, lunch: { text: "Nakameguro riverside soba and cold matcha", booked: false }, dinner: { text: "Robata Dining Roppongi + optional A10 Ebisu hidden speakeasy", booked: false } },
  17: { breakfast: { text: "Shimokitazawa specialty coffee roastery and pastries", booked: false }, lunch: { text: "Shinjuku Isetan B2 gourmet food hall selections", booked: false }, dinner: { text: "Omoide Yokocho binchotan yakitori & Golden Gai nightcap", booked: false } },
  18: { breakfast: { text: "Shiseido Parlour Ginza · classic coffee and eggs", booked: false }, lunch: { text: "Rengatei Ginza (1900) · original omurice or Grill Bon wagyu katsu sando", booked: false }, dinner: { text: "Final Tokyo Saturday Night · Open — Ginza Katsukami, late-night ramen & highballs, or revisit a favorite spot", booked: false } },
  19: { breakfast: { text: "Kimuraya Honten Ginza (est. 1869) · warm red bean anpan", booked: false }, lunch: { text: "Ginza Farewell Lunch · Tokyo Station Ramen Street, Nemuro Hanamaru KITTE, or Ginza ramen (Grill Bon is closed Sun!)", booked: false }, dinner: { text: "ANA Business Lounge Narita Terminal 1 (noodle bar & draft beer) before NH012", booked: true } },
};

export const dayMeta: Record<number, { title: string; lodging: string }> = {
  1:  { title: "Day 1 (May 26): Touchdown Osaka & Dotonbori Neon",      lodging: "The Osaka Station Hotel" },
  2:  { title: "Day 2 (May 27): Kobe Championship Golf & Misono Beef",  lodging: "The Osaka Station Hotel" },
  3:  { title: "Day 3 (May 28): Osaka Castle, Nakanoshima & Vinyl Bars", lodging: "The Osaka Station Hotel" },
  4:  { title: "Day 4 (May 29): Nakazakicho, Kuromon, Namba Parks & Hozenji", lodging: "The Osaka Station Hotel" },
  5:  { title: "Day 5 (May 30): Yamazaki Whisky & Dusk Fushimi Inari",  lodging: "Hyatt Place Kyoto" },
  6:  { title: "Day 6 (May 31): Silver Pavilion, Nanzen-ji & Higashiyama", lodging: "Hyatt Place Kyoto" },
  7:  { title: "Day 7 (Jun 1): Ancient Nara Daytrip & Pontocho Night",  lodging: "Hyatt Place Kyoto" },
  8:  { title: "Day 8 (Jun 2): Arashiyama, Nishiki, Tea Recharge & Gion", lodging: "Hyatt Place Kyoto" },
  9:  { title: "Day 9 (Jun 3): Shinkansen, Gora Kadan & Onsen Shiatsu", lodging: "Gora Kadan (Suzukake)" },
  10: { title: "Day 10 (Jun 4): Hakone Open Day & Gora Kadan Kaiseki",  lodging: "Gora Kadan (Suzukake)" },
  11: { title: "Day 11 (Jun 5): Romancecar to Tokyo & Ginza Omakase",   lodging: "Tokyo Luxury Hotel (TBD)" },
  12: { title: "Day 12 (Jun 6): Tsukiji, Asakusa & Sunday Ueno Market", lodging: "Tokyo Luxury Hotel (TBD)" },
  13: { title: "Day 13 (Jun 7): Sumo, Kappabashi & Kanda Open Day",     lodging: "Tokyo Luxury Hotel (TBD)" },
  14: { title: "Day 14 (Jun 8): Meiji Jingu, Aoyama & Swallows Baseball", lodging: "Tokyo Luxury Hotel (TBD)" },
  15: { title: "Day 15 (Jun 9): Studio Ghibli, Kichijoji & High Five",  lodging: "Tokyo Luxury Hotel (TBD)" },
  16: { title: "Day 16 (Jun 10): Daikanyama, Nakameguro, Ebisu & Mori", lodging: "Tokyo Luxury Hotel (TBD)" },
  17: { title: "Day 17 (Jun 11): Shimokitazawa, Shinjuku Watches & Golden Gai", lodging: "Tokyo Luxury Hotel (TBD)" },
  18: { title: "Day 18 (Jun 12): Ginza Horology, Classics & Final Tokyo Saturday", lodging: "Tokyo Luxury Hotel (TBD)" },
  19: { title: "Day 19 (Jun 13): Ginza Morning, Hamarikyu & Narita NH012", lodging: "Departure Outbound (NRT)" },
};
