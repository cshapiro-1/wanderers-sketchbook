import type { Activity, DayMeals } from '@/types';

export const activities: Record<number, Activity[]> = {
  1: [
    { lat:34.7855, lng:135.4382, title:"Osaka Itami Airport (ITM)",        time:"06:55 PM",   type:"transit",    desc:"Arrive via ANA NH011 (ORD→NRT, Premium Economy) + NH2177 (NRT→ITM). Direct 25-minute Airport Limousine Bus or taxi straight to Osaka Station / Umeda." , duration:"~45 min"},
    { lat:34.7003, lng:135.4950, title:"The Osaka Station Hotel",          time:"07:45 PM",   type:"hotel",      desc:"BOOKED ✓ — Brand-new Autograph Collection luxury flagship towering on floors 30–38 of JP Tower directly atop JR Osaka Station. Unpack for 4 nights." , duration:"check-in"},
    { lat:34.6687, lng:135.5014, title:"Dotonbori & Kushikatsu Daruma",    time:"08:30 PM",   type:"restaurant", desc:"10-minute Midosuji subway ride straight into the buzzing neon canal under the Glico Running Man sign for crispy golden kushikatsu skewers. Strict no-double-dipping rule." , duration:"~2 hrs"},
  ],
  2: [
    { lat:34.7775, lng:135.2417, title:"Kobe Championship Golf (Naruo / Rokko)", time:"08:30 AM", type:"nature",  desc:"Thursday weekday morning golf in the Kobe hills — targeting C.H. Alison's historic Naruo Golf Club (or 1903 Kobe Golf Club / Rokko Kokusai East Course) with full caddie service." , duration:"~5 hrs"},
    { lat:34.6979, lng:135.1845, title:"Kobe Kitano Settlement",           time:"05:00 PM",   type:"nature",     desc:"Stroll the historic hillside foreign merchant quarter above Sannomiya overlooking Kobe harbor." , duration:"~1 hr"},
    { lat:34.6908, lng:135.1950, title:"Kobe Beef Teppanyaki, Misono",     time:"07:00 PM",   type:"restaurant", desc:"The original teppanyaki restaurant, open since 1945. Melt-in-your-mouth certified A5 Tajima Kobe beef seared tableside on iron." , duration:"~2 hrs"},
  ],
  3: [
    { lat:34.6873, lng:135.5262, title:"Osaka Castle & Nishinomaru Garden",time:"09:30 AM",   type:"museum",     desc:"The grand stone ramparts and surrounding moat gardens built by Toyotomi Hideyoshi, with sweeping views over the Osaka plain." , duration:"~2 hrs"},
    { lat:34.6926, lng:135.4918, title:"Nakanoshima Museum of Art & River Walk", time:"01:00 PM", type:"museum",  desc:"Osaka's striking monolithic black-box contemporary art museum along the Nakanoshima river island, surrounded by riverside cafés." , duration:"~2 hrs"},
    { lat:34.6740, lng:135.4993, title:"Amerika-mura & Shinsaibashi",      time:"04:00 PM",   type:"shop",       desc:"Vintage denim hunting, indie streetwear, and record shops in Osaka's trendsetting youth and arts district." , duration:"~2.5 hrs"},
    { lat:34.6712, lng:135.5084, title:"Okonomiyaki at Fukutaro",          time:"07:30 PM",   type:"restaurant", desc:"Savory Osaka cabbage pancake griddled with pork belly, mountain yam, and dancing bonito flakes at the counter." , duration:"~1.5 hrs"},
  ],
  4: [
    { lat:34.7068, lng:135.5048, title:"Nakazakicho Vinyl & Retro Cafés",  time:"10:00 AM",   type:"shop",       desc:"Start the morning in Osaka's preserved pre-war wooden alleyway district right beside Umeda — indie vinyl listening cafés, specialty pour-over roasters, and vintage boutiques." , duration:"~2 hrs"},
    { lat:34.6659, lng:135.5067, title:"Kuromon Ichiba Market",            time:"12:30 PM",   type:"shop",       desc:"Lunch in Osaka's energetic covered kitchen — grilled giant scallops, fresh uni, wagyu skewers, and seasonal melons from bustling stalls." , duration:"~1.5 hrs"},
    { lat:34.6617, lng:135.5019, title:"Namba Parks Rooftop Garden",       time:"02:30 PM",   type:"nature",     desc:"Unwind between lunch and evening in this terraced, tree-covered canyon rooftop garden above Namba — shaded benches, trickling streams, and quiet cafés." , duration:"~2.5 hrs"},
    { lat:34.6679, lng:135.5028, title:"Hozenji Yokocho & Ura-Namba Alley Hopping", time:"05:30 PM", type:"restaurant", desc:"Your proper Saturday night in Osaka — stroll the mossy stone-paved lantern alley beside Hozenji Temple, then hop intimate Ura-Namba izakayas, takoyaki counters, and craft sake bars." , duration:"~3.5 hrs"},
  ],
  5: [
    { lat:34.8856, lng:135.6648, title:"Suntory Yamazaki Distillery",      time:"10:00 AM",   type:"museum",     desc:"En route from Osaka to Kyoto on the JR Kyoto Line — Japan's birthplace of whisky (est. 1923). VIP tour and premium tasting of rare aged single malts. (Forward large bags Osaka → Kyoto via Takkyubin or drop at Kyoto Station so you're hands-free!)" , duration:"~2.5 hrs"},
    { lat:35.0161, lng:135.7595, title:"Hyatt Place Kyoto",                time:"01:30 PM",   type:"hotel",      desc:"4 nights booked 100% on Hyatt points (60k pts) right atop Marutamachi Station beside the Kyoto Imperial Palace. Check in, shower, and take a relaxed afternoon breather." , duration:"check-in"},
    { lat:34.9671, lng:135.7727, title:"Fushimi Inari Taisha",             time:"05:00 PM",   type:"museum",     desc:"Ten thousand vermillion torii gates winding up the sacred slopes of Mt. Inari. Upper mountain stations empty out at dusk into lantern-lit silence." , duration:"~2 hrs"},
    { lat:35.0050, lng:135.7655, title:"Obanzai Dinner, Higashiyama",      time:"07:30 PM",   type:"restaurant", desc:"Kyoto's traditional home cooking — small handcrafted dishes of pickled mountain vegetables, simmered seasonal tofu, and grilled river fish." , duration:"~1.5 hrs"},
  ],
  6: [
    { lat:35.0270, lng:135.7982, title:"Ginkaku-ji Silver Pavilion",       time:"09:00 AM",   type:"museum",     desc:"Iconic Zen temple in eastern Kyoto. The kogetsudai sand cone is meticulously raked to reflect moonlight, framed by shaded hillside moss gardens." , duration:"~1.5 hrs"},
    { lat:35.0180, lng:135.7930, title:"Philosopher's Path",               time:"10:45 AM",   type:"nature",     desc:"Two kilometres of tranquil canal path lined with trees and early hydrangeas between the Silver Pavilion and Nanzen-ji." , duration:"~45 min"},
    { lat:35.0116, lng:135.7937, title:"Nanzen-ji Temple & Aqueduct",      time:"01:00 PM",   type:"museum",     desc:"Grand Zen complex featuring an unexpected 1890 red-brick Roman aqueduct enveloped by ancient pine trees and moss." , optional:true, duration:"~1 hr"},
    { lat:35.0116, lng:135.7915, title:"Yudofu at Junsei",                 time:"02:15 PM",   type:"restaurant", desc:"Kyoto silken tofu gently simmered in kombu dashi broth inside Nanzen-ji's historic garden, dipped in toasted sesame sauce and fresh ginger." , duration:"~1.5 hrs"},
    { lat:34.9990, lng:135.7790, title:"Higashiyama — Sannen-zaka & Ninenzaka", time:"04:00 PM", type:"nature",   desc:"Historic stone-paved lanes climbing through Higashiyama's preservation district — far calmer on Monday afternoon than Sunday, an easy stroll south from Nanzen-ji." , optional:true, duration:"~1.5 hrs"},
  ],
  7: [
    { lat:34.6895, lng:135.8398, title:"Nara: Todai-ji & Great Buddha",    time:"09:00 AM",   type:"museum",     desc:"Direct Kintetsu train south from Hyatt Place Kyoto — the world's largest wooden temple building housing the colossal 15-meter bronze Daibutsu Buddha." , duration:"~2 hrs"},
    { lat:34.6851, lng:135.8430, title:"Nara Park — Bowing Sika Deer",     time:"11:15 AM",   type:"nature",     desc:"Encounter 1,200 free-roaming sacred sika deer who gently bow for shika senbei rice crackers beneath ancient cedars." , duration:"~1.5 hrs"},
    { lat:34.6814, lng:135.8477, title:"Kasuga Taisha Shrine",             time:"01:00 PM",   type:"museum",     desc:"Nara's celebrated Shinto shrine famous for its thousands of bronze and stone lanterns enveloped in forest quietude. Head back to Hyatt Place Kyoto around 3 PM to rest before dinner." , duration:"~1 hr"},
    { lat:35.0059, lng:135.7711, title:"Pontocho Alley & Kamo River Dinner", time:"07:00 PM", type:"restaurant", desc:"Lantern-lit narrow riverside alley along the Kamo River for casual yakitori, Kyoto craft sake, and breezy kawayuka terrace dining." , duration:"~2 hrs"},
  ],
  8: [
    { lat:35.0171, lng:135.6711, title:"Arashiyama Bamboo Grove & Tenryu-ji", time:"08:00 AM", type:"nature",   desc:"Beat the crowds beneath towering bamboo stalks filtering the morning light, followed by Tenryu-ji's 14th-century Sogenchi garden." , duration:"~2 hrs"},
    { lat:35.0345, lng:135.7186, title:"Ryoan-ji Zen Garden",              time:"10:30 AM",   type:"museum",     desc:"Fifteen stones placed in raked white gravel. From any vantage point on the wooden veranda, at least one stone remains hidden. 500-year-old Zen masterpiece." , duration:"~1 hr"},
    { lat:35.0394, lng:135.7292, title:"Kinkaku-ji Golden Pavilion",       time:"12:00 PM",   type:"museum",     desc:"Top two floors covered in pure gold leaf, reflected across the Kyoko-chi mirror pond." , duration:"~45 min"},
    { lat:35.0050, lng:135.7649, title:"Nishiki Market",                   time:"01:30 PM",   type:"shop",       desc:"Hit Kyoto's 400-year-old covered food alley at midday peak when every stall is open — fresh yuba, tamagoyaki, pickles, and Aritsugu knife shop." , duration:"~1.5 hrs"},
    { lat:35.0135, lng:135.7689, title:"Kyoto Afternoon Recharge — Ippodo Tea & Teramachi", time:"03:30 PM", type:"nature", desc:"Unhurried buffer before your final Kyoto night — head back to Hyatt Place Kyoto for a breather, whisk fresh matcha at 1717 Ippodo Tea Main Store, and stroll the covered Teramachi arcades." , duration:"~2.5 hrs"},
    { lat:35.0037, lng:135.7765, title:"Gion Evening Walk",                time:"06:30 PM",   type:"nature",     desc:"Stone-paved lanes behind Yasaka Shrine and along the Shirakawa canal as lanterns flicker on and geiko hurry to evening appointments." , duration:"~1 hr"},
  ],
  9: [
    { lat:35.2553, lng:139.1572, title:"Kyoto → Odawara Shinkansen",       time:"10:30 AM",   type:"transit",    desc:"Forward large suitcases from Kyoto to Tokyo via Takkyubin, then ride the Hikari Bullet Train past Mount Fuji to Odawara and up the mountain railway to Gora." , duration:"~2.5 hrs"},
    { lat:35.2466, lng:139.0671, title:"Gora Kadan (Suzukake Suite)",      time:"03:00 PM",   type:"hotel",      desc:"BOOKED — Former imperial summer villa in Hakone. Private open-air stone onsen bath (rotemburo), steam sauna, and pure serenity for 2 nights." , duration:"check-in"},
    { lat:35.2466, lng:139.0671, title:"In-Room Traditional Shiatsu Massage", time:"05:00 PM", type:"nature",   desc:"Authentic Japanese Shiatsu acupressure performed in-room on tatami after your private outdoor onsen soak before dinner." , duration:"~1 hr"},
    { lat:35.2466, lng:139.0671, title:"Kaiseki Dinner, Gora Kadan",       time:"07:30 PM",   type:"restaurant", desc:"Twelve exquisite seasonal courses served in-room on ancestral lacquerware, highlighting mountain forage and Sagami Bay seafood." , duration:"~2.5 hrs"},
  ],
  10: [
    { lat:35.2466, lng:139.0671, title:"Morning Onsen, Gora Kadan",        time:"07:30 AM",   type:"nature",     desc:"Soak in your private steaming outdoor stone bath at dawn as mountain mist drifts across the Hakone valley." , duration:"~1 hr"},
    { lat:35.2495, lng:139.0226, title:"Owakudani Volcanic Vents",         time:"10:30 AM",   type:"nature",     desc:"Ride the Hakone Ropeway over steaming sulfuric crater vents with dramatic views of Mount Fuji on clear mornings." , duration:"~2 hrs"},
    { lat:35.2467, lng:139.0898, title:"Hakone Open-Air Museum",           time:"02:00 PM",   type:"museum",     desc:"Sculpture park across 17 mountain acres featuring masterworks by Picasso, Henry Moore, and walk-in stained glass towers." , duration:"~2.5 hrs"},
    { lat:35.2466, lng:139.0671, title:"Kaiseki Dinner, Gora Kadan",       time:"07:30 PM",   type:"restaurant", desc:"Second night's bespoke menu in-room (or optional swap to the intimate Sushi Kadan omakase counter)." , duration:"~2.5 hrs"},
  ],
  11: [
    { lat:35.2439, lng:139.1074, title:"Odakyu Romancecar → Tokyo",        time:"10:30 AM",   type:"transit",    desc:"Reserved-seat express train descending through the green Tanzawa mountains straight into Shinjuku / Tokyo." , duration:"~1.5 hrs"},
    { lat:35.6717, lng:139.7645, title:"Tokyo Luxury Hotel Check-in",      time:"01:30 PM",   type:"hotel",      desc:"Settle into your 8-night Tokyo base (Ginza / Toranomon), where your forwarded suitcases await in-room." , duration:"check-in"},
    { lat:35.6718, lng:139.7653, title:"Sushi Counter Omakase, Ginza",     time:"07:30 PM",   type:"restaurant", desc:"An intimate 8-seat hinoki counter omakase feast in Ginza (Sawada / Harutaka / Sushi Suzuki), savoring peak catches from Toyosu." , duration:"~2 hrs"},
  ],
  12: [
    { lat:35.6655, lng:139.7708, title:"Tsukiji Outer Market",             time:"08:30 AM",   type:"shop",       desc:"Freshly made tamagoyaki, grilled scallops, and raw sea urchin nigiri from the historic market alleyways." , duration:"~2 hrs"},
    { lat:35.7148, lng:139.7967, title:"Senso-ji Temple & Nakamise-dori",  time:"11:30 AM",   type:"museum",     desc:"Tokyo's oldest Buddhist temple founded in 645 AD, with its iconic Thunder Gate (Kaminarimon) and heritage craft stalls." , duration:"~2 hrs"},
    { lat:35.7118, lng:139.7958, title:"Tempura Daikokuya, Asakusa",       time:"01:30 PM",   type:"restaurant", desc:"Classic dark sesame oil tempura bowls served continuously since 1887 near Senso-ji temple." , duration:"~1.5 hrs"},
    { lat:35.7126, lng:139.7997, title:"Sumida River Water Bus Cruise",    time:"03:30 PM",   type:"nature",     desc:"Cruise down the Sumida River beneath twelve historic bridges from Asakusa to the bay, taking in Tokyo's skyline." , duration:"~1 hr"},
  ],
  13: [
    { lat:35.6825, lng:139.7791, title:"Arashio Stable — Sumo Morning Practice", time:"07:30 AM", type:"museum",   desc:"Watch massive sumo rikishi train up close during morning keiko practice through the street-level viewing gallery in Nihonbashi. (Check arashio.net the night before — post-tournament mornings vary!)" , duration:"~2 hrs"},
    { lat:35.7135, lng:139.7890, title:"Kappabashi Knife Street, Dengama & Edo Kiriko", time:"10:00 AM", type:"shop", desc:"One easy stroll down Tokyo's legendary chef street — hand-forged Damascus blades & whetstones at Kamata and Tsubaya, plus Dengama ceramic guinomi sake cups, stoneware, and hand-cut Edo Kiriko crystal glassware." , duration:"~2.5 hrs"},
    { lat:35.6941, lng:139.7735, title:"Kanda Yabu Soba",                  time:"01:15 PM",   type:"restaurant", desc:"Handcrafted buckwheat soba noodles in a historic 1880 wooden teahouse." , duration:"~1 hr"},
    { lat:35.7023, lng:139.7715, title:"Akihabara Electric Town",          time:"02:45 PM",   type:"shop",       desc:"Multi-floor retro electronics, vintage gaming arcades, and collector stores in Tokyo's anime and tech capital — skip for an afternoon nap if the 6:30 AM sumo morning catches up!" , optional:true, duration:"~2 hrs"},
    { lat:35.6814, lng:139.7673, title:"Cotton Club Jazz, Marunouchi",     time:"08:00 PM",   type:"restaurant", desc:"Sophisticated supper club jazz lounge beneath the Marunouchi skyline." , optional:true, duration:"~2 hrs"},
  ],
  14: [
    { lat:35.6766, lng:139.7097, title:"Meiji Jingu Sanctuary & Forest",   time:"09:00 AM",   type:"nature",     desc:"700,000 square meters of evergreen forest surrounding Tokyo's grandest Shinto shrine, stepping into total serenity from the city." , duration:"~1.5 hrs"},
    { lat:35.6660, lng:139.7125, title:"Omotesando & Cat Street",          time:"11:00 AM",   type:"shop",       desc:"World-renowned modern architecture along the zelkova tree-lined boulevard and indie fashion boutiques on Cat Street." , duration:"~2 hrs"},
    { lat:35.6621, lng:139.7161, title:"Nezu Museum & Iris Gardens",       time:"02:00 PM",   type:"museum",     desc:"Kengo Kuma's stunning museum architecture housing pre-modern Japanese art, opening onto an exquisite stroll garden with stone lanterns." , duration:"~1.5 hrs"},
    { lat:35.6722, lng:139.7130, title:"Aoyama / Sendagaya Café Reset",    time:"03:45 PM",   type:"nature",     desc:"Deliberate sit-down breather before first pitch — specialty coffee or cold drinks in Aoyama/Sendagaya (try MIA MIA Kita-sando in the Field Guide) or quick hotel reset before walking to Jingu Stadium." , duration:"~1.5 hrs"},
    { lat:35.6745, lng:139.7171, title:"Tokyo Yakult Swallows at Meiji Jingu Stadium", time:"06:00 PM", type:"nature", desc:"Historic 1926 open-air ballpark (where Babe Ruth played in 1934!) just a 12-min walk from Nezu Museum. Umbrella dance, brass bands, and cold draft beer poured at your seat. (Tokyo Dome Giants as rain backup.)" , duration:"~3 hrs"},
    { lat:35.6595, lng:139.7004, title:"Shibuya Scramble & Nonbei Yokocho",time:"09:30 PM",   type:"nature",     desc:"Post-game nightcap across the world's most iconic pedestrian crossing, followed by tiny retro yakitori bars in Nonbei Yokocho." , optional:true, duration:"~1.5 hrs"},
  ],
  15: [
    { lat:35.6964, lng:139.5706, title:"Studio Ghibli Museum, Mitaka",     time:"11:00 AM",   type:"museum",     desc:"Hayao Miyazaki's whimsical museum featuring original hand-drawn animation cels, sketches, and an exclusive short film (open Wednesdays)." , duration:"~2.5 hrs"},
    { lat:35.6997, lng:139.5739, title:"Inokashira Park Stroll",           time:"02:00 PM",   type:"nature",     desc:"Picturesque park with a central swan pond, shaded paths, and indie coffee shops along the perimeter." , duration:"~1.5 hrs"},
    { lat:35.7042, lng:139.5796, title:"Kichijoji Harmonica Yokocho",      time:"04:00 PM",   type:"shop",       desc:"A dense post-war grid of narrow alleyways filled with retro taverns, clothing shops, and street snacks." , duration:"~1.5 hrs"},
    { lat:35.6709, lng:139.7657, title:"Bar High Five, Ginza",             time:"08:30 PM",   type:"restaurant", desc:"World-renowned master mixologist Hidetsugu Ueno's intimate cocktail lounge. Bespoke, surgical drink craft." , duration:"~2 hrs"},
  ],
  16: [
    { lat:35.6489, lng:139.7003, title:"Daikanyama T-Site & Tsutaya",      time:"10:00 AM",   type:"shop",       desc:"Klein Dytham's award-winning architectural bookstore complex, curated design publications, vinyl, and outdoor café." , duration:"~2 hrs"},
    { lat:35.6441, lng:139.6989, title:"Nakameguro Canal Boutiques",       time:"01:00 PM",   type:"nature",     desc:"Stroll the tree-lined Meguro River canal lined with artisanal coffee roasters, vintage stores, and design studios." , duration:"~2 hrs"},
    { lat:35.6605, lng:139.7292, title:"Mori Art Museum & Tokyo City View",time:"05:30 PM",   type:"museum",     desc:"Cutting-edge contemporary art on the 53rd floor of Roppongi Hills, followed by sunset views from the 52nd-floor indoor observation deck." , duration:"~2 hrs"},
    { lat:35.6628, lng:139.7314, title:"Robata Dining, Roppongi",          time:"08:00 PM",   type:"restaurant", desc:"Charcoal hearth robatayaki dining — fresh Hokkaido seafood and seasonal vegetables grilled over white-hot binchotan." , duration:"~2 hrs"},
  ],
  17: [
    { lat:35.6619, lng:139.6672, title:"Shimokitazawa Vintage & Vinyl Hunt", time:"10:30 AM", type:"shop",       desc:"Tokyo's indie arts haven — browse rare Japanese vinyl pressings, curated vintage Americana clothing, and specialty coffee." , duration:"~3 hrs"},
    { lat:35.6852, lng:139.7101, title:"Shinjuku Gyoen National Garden",   time:"02:30 PM",   type:"nature",     desc:"Vast 144-acre tranquil park blending traditional Japanese, English, and French garden design in the heart of Shinjuku." , duration:"~2 hrs"},
    { lat:35.6922, lng:139.7006, title:"Komehyo Shinjuku — Vintage Watches", time:"04:45 PM", type:"shop",       desc:"Premier authenticated vintage luxury and rare Grand Seiko Japanese market timepieces — right on your walk from Shinjuku Gyoen to Omoide Yokocho!" , duration:"~1.5 hrs"},
    { lat:35.6928, lng:139.7001, title:"Omoide Yokocho & Golden Gai",      time:"07:00 PM",   type:"restaurant", desc:"Binchotan skewers in the historic 'Memory Lane' lantern alley, followed by intimate microscopic cocktail bars in Golden Gai." , duration:"~2.5 hrs"},
  ],
  18: [
    { lat:35.6698, lng:139.7662, title:"Seiko Museum Ginza",               time:"10:00 AM",   type:"museum",     desc:"Six floors celebrating Japanese horology, from ancient pendulum clocks to Grand Seiko mechanical tourbillons." , duration:"~1.5 hrs"},
    { lat:35.6715, lng:139.7636, title:"Omurice at Rengatei, Ginza",       time:"12:00 PM",   type:"restaurant", desc:"The Meiji-era birthplace of Japanese omurice (est. 1900), served with rich demi-glace sauce. Open Saturday afternoon to rest before the arena show!" , duration:"~1 hr"},
    { lat:35.8948, lng:139.6309, title:"Radiohead — Live at Saitama Super Arena", time:"06:00 PM", type:"museum", desc:"Headline June 2027 arena concert at Saitama Super Arena (30 min direct from Tokyo via JR Ueno-Tokyo Line). 37,000 capacity with peerless acoustics." , duration:"~4 hrs"},
    { lat:35.6717, lng:139.7645, title:"Post-Concert Ramen & Highballs, Ginza", time:"10:30 PM", type:"restaurant", desc:"Celebrate the final Saturday night with steaming midnight ramen bowls and cold Suntory highballs." , optional:true, duration:"~1 hr"},
  ],
  19: [
    { lat:35.6711, lng:139.7651, title:"Kimuraya Honten Bakery",           time:"09:00 AM",   type:"restaurant", desc:"Japan's oldest bakery (est. 1869), fresh anpan straight from the oven on Ginza's main boulevard." , duration:"~1 hr"},
    { lat:35.6596, lng:139.7631, title:"Hamarikyu Imperial Gardens",       time:"10:30 AM",   type:"nature",     desc:"Edo-period shogun's tidal pond garden surrounded by modern Shiodome skyscrapers. Matcha in the floating pavilion." , duration:"~1.5 hrs"},
    { lat:35.6710, lng:139.7660, title:"Ginza Farewell Lunch (Near Luggage)", time:"12:15 PM", type:"restaurant", desc:"Zero-backtracking final lunch steps from your hotel & luggage — crispy wagyu katsu sando at Grill Bon, Ginza ramen, or Tokyo Station Ramen Street before hopping the direct Narita Express." , duration:"~1 hr"},
    { lat:35.7720, lng:140.3929, title:"Narita International Airport (NRT)", time:"02:45 PM", type:"transit",    desc:"Narita Express (N'EX) direct to Terminal 1. Enjoy the ANA Business Lounge (noodle bar & draft beer) before ANA NH012 departs at 5:00 PM for Chicago." , duration:"~2 hrs"},
  ],
};

export const haikus: Record<number, string[]> = {
  1:  ["Neon hits the canal\ncrispy skewers on the plate\nOsaka begins", "Long wings touch the west\nlantern steam curls in Namba\narrive, eat, exhale"],
  2:  ["Bay beneath the ridge\niron club cuts through clean air\nmorning on the green", "Sizzle on the iron\nmarbled beef dissolves like cream\nKobe in the dark"],
  3:  ["Stone walls guard the moat\nblack box gleams along the shore\nOsaka moves fast", "Indigo and cloth\ngriddled cabbage on the heat\nOsaka night hums"],
  4:  ["Fresh ice on the stall\ngiant scallops hiss on coals\nKuromon wakes loud", "Mossy stone lanterns\nsake pours in narrow lanes\nOsaka glows warm"],
  5:  ["Three rivers converge\noak remembers what spring said\nsip slowly, one dram", "Vermillion gates climb\nthe mountain mist holds the dusk\nKyoto opens wide"],
  6:  ["Sand cone waits for moon\nthe pavilion ungilded\nsilver needs no proof", "Silken tofu steams\ncanal waters drift past moss\nevening table waits"],
  7:  ["Fifteen meters bronze\nsacred deer bow on the path\nNara holds the calm", "Lanterns line the stream\nriverside breeze cools the night\nPontocho pours sake"],
  8:  ["Bamboo bends in mist\nstones rest quiet in raked white\nold Kyoto breathes", "Fresh matcha is whisked\nteramachi shades the walk\nGion lights its lamps"],
  9:  ["The train folds upward\ncedar ravines grip the rail\nthe mountain yields first", "Mineral waters steam\nhands release the weary spine\npeace on mountain mats"],
  10: ["Sulfur splits the air\nFuji ghosted in the west\nearth is still working", "Bronze figures stand still\npeaks do not know their own names\nboth belong to sky"],
  11: ["Romancecar glides fast\nmountains thin to tower grids\nTokyo begins", "Hinoki counter\nsea urchin shines under light\nfirst bite of the capital"],
  12: ["Fresh ice on the stall\nmorning tuna sliced like glass\nflavour before light", "Thunder Gate looms high\nincense clouds above the stone\nwater bus glides south"],
  13: ["Giants collide hard\nsand sprays in the early light\nancient ritual", "Sharp blades and cut glass\ncups of clay for winter sake\ncraft passed down through hands"],
  14: ["Silent cedar path\nforest holds the sacred gate\npeace in the metropolis", "Glass and steel rise tall\nscramble crossing floods the night\nneon fills the veins"],
  15: ["Pencil sketches dream\ncolors leap from cell to sky\nMiyazaki smiles", "Hidetsugu pours\nthree drinks balanced to the grain\nsilence between sips"],
  16: ["Books climb to the roof\narchitecture curves with light\nmorning in the trees", "Canal waters slow\ncoffee drifts through open doors\ntowers glow at dusk"],
  17: ["Vinyl spins in grooves\nindigo and worn wool coats\nindie spirit lives", "Green sanctuary\nlanterns flicker in the lane\nsip in Golden Gai"],
  18: ["Steel dome shakes with sound\nthirty thousand hold their breath\nthe guitars ignite", "Rails hum through the dark\nSaitama lights blur behind\nringing in the ears"],
  19: ["One last garden path\nlanterns fade against the glass\nTokyo bids farewell", "The gate opens last\nclouds unravel in the sky\ncarry what you learned"]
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
  1:  { breakfast: { text: "In transit — ANA Premium Economy into Narita + ANA Lounge ramen bar", booked: true }, lunch: { text: "ANA Lounge Narita Terminal 1 (hot shower, tonkotsu ramen & draft beer)", booked: true }, dinner: { text: "Dotonbori & Kushikatsu Daruma · crispy panko skewers & takoyaki under the neon", booked: false } },
  2:  { breakfast: { text: "Namba kissaten coffee & thick-cut toast before heading to Kobe", booked: false }, lunch: { text: "Golf clubhouse lunch overlooking Kobe & Osaka Bay", booked: false }, dinner: { text: "Kobe Beef Teppanyaki at Misono · certified A5 Tajima beef seared tableside", booked: false } },
  3:  { breakfast: { text: "Umeda kissaten coffee & pastries before heading to Osaka Castle", booked: false }, lunch: { text: "Nakanoshima riverside café & Osaka artisanal ramen", booked: false }, dinner: { text: "Okonomiyaki at Fukutaro · savory griddled cabbage pancake with pork belly", booked: false } },
  4:  { breakfast: { text: "Nakazakicho vinyl & retro café · pour-over coffee & morning toast", booked: false }, lunch: { text: "Kuromon Ichiba Market · grilled giant scallops, fresh uni & wagyu skewers", booked: false }, dinner: { text: "Hozenji Yokocho & Ura-Namba · mossy lantern-alley kappo, izakaya skewers & Osaka sake", booked: false } },
  5:  { breakfast: { text: "Osaka Station bakery coffee before hopping the 22-min JR train to Yamazaki", booked: false }, lunch: { text: "Light soba or café lunch near Kyoto Station / Hyatt Place after check-in", booked: false }, dinner: { text: "Higashiyama Obanzai · Kyoto traditional small seasonal home-cooked plates", booked: false } },
  6:  { breakfast: { text: "Inoda Coffee Honten · legendary 1940 kissaten, flannel drip coffee and toast", booked: false }, lunch: { text: "Yudofu at Junsei · simmered silken tofu in the historic Nanzen-ji temple garden", booked: false }, dinner: { text: "Kyoto Special Dinner (Open — decide later or pick on the fly in Field Guide: Mishima-tei, Kawayuka, Kibunejaya, or Maddy's Kyoto picks)", booked: false } },
  7:  { breakfast: { text: "Marutamachi café espresso before direct Kintetsu train to Nara", booked: false }, lunch: { text: "Nara Park teahouse · traditional persimmon-leaf sushi (kaki-no-ha zushi)", booked: false }, dinner: { text: "Pontocho Alley · riverside yakitori, grilled river fish & local Kyoto sake", booked: false } },
  8:  { breakfast: { text: "Arashiyama riverside bakery and pour-over coffee after early bamboo stroll", booked: false }, lunch: { text: "Nishiki Market midday grazing (fresh yuba, tamagoyaki, pickles) or Sarasa Nishijin bathhouse café", booked: false }, dinner: { text: "Kyoto Farewell Dinner (Open — Gion Uokeya U unagi, Tempura Endo, or pick on the fly in Field Guide)", booked: false } },
  9:  { breakfast: { text: "Ekiben on the Shinkansen speeding past Mount Fuji", booked: false }, lunch: { text: "Hakone-Yumoto buckwheat soba upon mountain arrival", booked: false }, dinner: { text: "Gora Kadan in-room Kaiseki banquet · twelve courses served on ancestral lacquerware", booked: true  } },
  10: { breakfast: { text: "Gora Kadan traditional ryokan breakfast in-room", booked: true  }, lunch: { text: "Owakudani black eggs & volcanic spring ramen", booked: false }, dinner: { text: "Gora Kadan second evening bespoke kaiseki (or Sushi Kadan counter swap)", booked: true  } },
  11: { breakfast: { text: "Gora Kadan farewell in-room ryokan breakfast before Romancecar", booked: true  }, lunch: { text: "Shinjuku ramen bar upon Tokyo arrival", booked: false }, dinner: { text: "Ginza Hinoki Counter Sushi · seasonal omakase nigiri", booked: false } },
  12: { breakfast: { text: "Tsukiji Outer Market · tamagoyaki, grilled scallops and sea urchin breakfast", booked: false }, lunch: { text: "Tempura Daikokuya Asakusa (1887) · dark sesame oil tempura", booked: false }, dinner: { text: "Sumida riverfront izakaya · grilled river fish and craft beer", booked: false } },
  13: { breakfast: { text: "Nihonbashi kissaten morning toast and siphon coffee", booked: false }, lunch: { text: "Kanda Yabu Soba (1880) · cold zarusoba with heritage dipping sauce", booked: false }, dinner: { text: "Cotton Club jazz lounge supper plates & wine", booked: false } },
  14: { breakfast: { text: "Aoyama café pour-over coffee and croissants", booked: false }, lunch: { text: "Maisen Tonkatsu Aoyama · crispy pork cutlet in converted bathhouse", booked: false }, dinner: { text: "Meiji Jingu Stadium yakitori & draft beer + late-night Nonbei Yokocho skewers", booked: false } },
  15: { breakfast: { text: "Mitaka bakery morning set before Ghibli entry", booked: false }, lunch: { text: "Kichijoji Harmonica Yokocho · artisan ramen and gyoza counter", booked: false }, dinner: { text: "Bar High Five bespoke cocktails & Ginza small plates", booked: false } },
  16: { breakfast: { text: "Ivy Place Daikanyama · buttermilk pancakes under the terrace trees", booked: false }, lunch: { text: "Nakameguro riverside soba and cold matcha", booked: false }, dinner: { text: "Roppongi Robata hearth dining · fresh Hokkaido seafood grilled over binchotan", booked: false } },
  17: { breakfast: { text: "Shimokitazawa specialty coffee roastery and pastries", booked: false }, lunch: { text: "Shinjuku Isetan B2 gourmet food hall selections", booked: false }, dinner: { text: "Omoide Yokocho binchotan yakitori & Golden Gai nightcap", booked: false } },
  18: { breakfast: { text: "Shiseido Parlour Ginza · classic coffee and eggs", booked: false }, lunch: { text: "Rengatei Ginza (1900) · the original Japanese omurice", booked: false }, dinner: { text: "Pre/Post-Radiohead concert food · Saitama arena stalls & midnight Ginza ramen", booked: false } },
  19: { breakfast: { text: "Kimuraya Honten Ginza (est. 1869) · warm red bean anpan", booked: false }, lunch: { text: "Ginza Farewell Lunch · Grill Bon wagyu katsu sando or Tokyo Station Ramen Street (no cross-town backtracking!)", booked: false }, dinner: { text: "ANA Business Lounge Narita Terminal 1 (noodle bar & draft beer) before NH012", booked: true } },
};

export const dayMeta: Record<number, { title: string; lodging: string }> = {
  1:  { title: "Day 1 (May 26): Touchdown Osaka & Dotonbori Neon",      lodging: "The Osaka Station Hotel" },
  2:  { title: "Day 2 (May 27): Kobe Championship Golf & Misono Beef",  lodging: "The Osaka Station Hotel" },
  3:  { title: "Day 3 (May 28): Osaka Castle, Nakanoshima & Fukutaro", lodging: "The Osaka Station Hotel" },
  4:  { title: "Day 4 (May 29): Nakazakicho, Kuromon, Namba Parks & Hozenji", lodging: "The Osaka Station Hotel" },
  5:  { title: "Day 5 (May 30): Yamazaki Whisky & Dusk Fushimi Inari",  lodging: "Hyatt Place Kyoto" },
  6:  { title: "Day 6 (May 31): Silver Pavilion, Nanzen-ji & Higashiyama", lodging: "Hyatt Place Kyoto" },
  7:  { title: "Day 7 (Jun 1): Ancient Nara Daytrip & Pontocho Night", lodging: "Hyatt Place Kyoto" },
  8:  { title: "Day 8 (Jun 2): Arashiyama, Nishiki, Tea Recharge & Gion", lodging: "Hyatt Place Kyoto" },
  9:  { title: "Day 9 (Jun 3): Shinkansen, Gora Kadan & Onsen Shiatsu", lodging: "Gora Kadan (Suzukake)" },
  10: { title: "Day 10 (Jun 4): Volcanic Vents & Open-Air Sculpture",   lodging: "Gora Kadan (Suzukake)" },
  11: { title: "Day 11 (Jun 5): Romancecar to Tokyo & Ginza Omakase",   lodging: "Tokyo Luxury Hotel (TBD)" },
  12: { title: "Day 12 (Jun 6): Tsukiji Sashimi, Senso-ji & Sumida",    lodging: "Tokyo Luxury Hotel (TBD)" },
  13: { title: "Day 13 (Jun 7): Sumo, Damascus Knives, Sake Ware & Soba", lodging: "Tokyo Luxury Hotel (TBD)" },
  14: { title: "Day 14 (Jun 8): Meiji Shrine, Nezu & Jingu Baseball", lodging: "Tokyo Luxury Hotel (TBD)" },
  15: { title: "Day 15 (Jun 9): Studio Ghibli, Inokashira & High Five", lodging: "Tokyo Luxury Hotel (TBD)" },
  16: { title: "Day 16 (Jun 10): Daikanyama T-Site, Nakameguro & Mori", lodging: "Tokyo Luxury Hotel (TBD)" },
  17: { title: "Day 17 (Jun 11): Shimokitazawa, Shinjuku Watches & Golden Gai", lodging: "Tokyo Luxury Hotel (TBD)" },
  18: { title: "Day 18 (Jun 12): Seiko Museum, Ginza Omurice & Saitama Show", lodging: "Tokyo Luxury Hotel (TBD)" },
  19: { title: "Day 19 (Jun 13): Ginza Morning, Hamarikyu & Narita NH012",  lodging: "Departure Outbound (NRT)" },
};
