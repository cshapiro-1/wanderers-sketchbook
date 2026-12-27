export const restaurantPrices: Record<string, number> = {
  'Pontocho â€” Afternoon Sake': 25,
  'Sushi Counter, Ginza': 250,            // top Ginza omakase Â¥35kâ€“45k/pp
  'Sushi Counter Omakase, Ginza': 250,    // top Ginza omakase Â¥35kâ€“45k/pp
  'Bar High Five, Ginza': 55,             // 3 cocktails/pp Â¥6kâ€“9k at top-tier bar
  'Yurakucho Izakaya Row': 35,            // yakitori + beer Â¥4kâ€“6k
  'Kanda Yabu Soba': 20,                  // soba lunch Â¥1,800â€“3,000
  'Cotton Club, Marunouchi': 55,          // ticket + table charge Â¥6kâ€“8k/pp
  'Cotton Club Jazz, Marunouchi': 55,
  'Tempura Daikokuya, Asakusa': 28,       // Edo tempura set Â¥3,500â€“4,500
  'Omurice at Rengatei, Ginza': 22,       // hashed beef + omurice Â¥2,200â€“3,500
  'Omoide Yokocho': 35,                   // yakitori counter, 2 hrs Â¥4kâ€“6k
  'Omoide Yokocho & Golden Gai': 35,
  'Kabukicho & Golden Gai': 25,           // bar covers + drinks Â¥3kâ€“5k
  'Midnight Ramen, Shinjuku': 12,         // late ramen Â¥1,200â€“1,600
  'Tsukiji Outer Market': 22,             // market stall breakfast Â¥2kâ€“3.5k
  'Shinjuku Jazz Kissa': 22,              // cover charge + 2 drinks Â¥2.5kâ€“4k
  'Gyoza Standing Bar, Shinjuku-sanchome': 14, // 3 rounds + beer Â¥1.5kâ€“2.5k
  'Japanese Curry at Nakamura-ya, Shinjuku': 20, // classic curry set Â¥2,000â€“3,000
  'Curry Lunch at Nakamura-ya, Shinjuku': 20,
  'Kimuraya Honten Bakery': 12,
  'Robata Dining, Roppongi': 75,
  'Dotonbori & Kushikatsu Daruma': 25,
  'Post-Concert Ramen & Highballs, Ginza': 16,  // late ramen + highballs Â¥2,000â€“2,800
  'Kaiseki Dinner, Gora Kadan': 0,        // included in ryokan rate
  'Asaba Kaiseki & Noh Stage': 0,         // included in ryokan rate
  'Kushikatsu Daruma, Shinsekai': 22,     // skewer set Â¥3,000â€“3,500
  'Kobe Beef Teppanyaki, Misono': 150,    // sirloin course Â¥20kâ€“30k/pp
  'Okonomiyaki at Fukutaro': 22,          // Osaka-style set Â¥2,500â€“3,500
  'Takoyaki at Wanaka, Shinsaibashi': 8,  // one serving Â¥800â€“1,200
  'Takoyaki at Kukuru, Dotonbori': 8,
  'Obanzai Dinner, Higashiyama': 42,      // obanzai multi-course Â¥5kâ€“8k
  'Yudofu at Junsei': 45,                 // tofu course Â¥5,500â€“8,000
  'Kaiseki at Nakamura': 165,             // 1716 kaiseki Â¥22kâ€“30k/pp
  'Takagamine Tea Ceremony, Roku': 55,    // private ceremony Â¥6kâ€“10k
  'Kappo Dinner, Gion': 180,              // intimate kappo Â¥25kâ€“35k/pp
  'Clay-Pot Crab Dinner, Hyatt': 115,     // Roku Kyoto in-house Â¥15kâ€“20k
  'Clay-Pot Crab Dinner, Roku': 115,
  'Farewell Kaiseki, Kikunoi Honten': 185, // 3-star kaiseki Â¥25kâ€“35k/pp
  'Farewell Kaiseki, Kyoto': 185,
  'Shiseido Parlour Ginza': 28,           // cafÃ© breakfast Â¥3kâ€“4k
  'Endo Sushi near Osaka Fish Market': 45, // market counter Â¥5kâ€“8k
  'Kichisen Kyoto': 280,                  // Japan's most revered kaiseki Â¥40k+/pp
  'Hyotei Kyoto': 160,                    // 3-star morning tea kaiseki Â¥22kâ€“30k
  'Kappo Dinner, Gion â€” Clay-Pot': 115,
  'Kikunoi Roan': 95,                     // branch of 3-star Kikunoi Â¥12kâ€“18k
};

export const restaurantNotes: Record<string, string> = {
  'Asaba Kaiseki & Noh Stage': 'Included in ryokan rate',
  'Kaiseki Dinner, Gora Kadan': 'Included in Gora Kadan rate',
};

export const activityPrices: Record<string, number> = {
  'Shinjuku Gyoen National Garden': 3,
  'Radiohead â€” Live at Saitama Super Arena': 130, // Arena ticket ~Â¥18,000â€“22,000 = $130
  'Nakanoshima Riverside Walk': 0,
  'Rokko Kokusai Golf Club': 175,
  'Kasuga Taisha Shrine': 3,
  'Naramachi': 0,
  'Sanjusangen-do': 4,
  'Higashiyama â€” Sannen-zaka & Ninenzaka': 0,
  'Heian Shrine & Okazaki Garden': 4,
  'Pontocho Alley': 0,
  'Okochi Sanso Villa & Garden': 7,
  'Fushimi Sake District': 15,
  'Meiji Jingu Gyoen': 4,              // Â¥500 inner garden fee
  'Nezu Museum Gardens': 9,            // Â¥1,300 admission = ~$9
  'Seiko Museum Ginza': 0,
  'Yasukuni Shrine & Yushukan': 6,       // Â¥1,000 Yushukan entry = $7
  'GIGO Akihabara â€” Arcade': 15,          // Â¥2,000 coins + games ~$15
  'Kabukicho Pachinko â€” Walk-Through': 0,  // free to walk in
  'Nekorobi Cat CafÃ©, Asakusa': 12,      // Â¥1,500 entry + drink ~$12
  'Kappabashi Knife Street': 0,
  'Dengama & Edo Kiriko â€” Sake Cups, Ceramics & Glassware': 0,
  'Senso-ji Temple, Asakusa': 0,
  'Hamarikyu Gardens': 2,              // Â¥300 = $2
  'Tsukiji Outer Market': 0,
  'Tokyo Tower': 8,                    // Main Deck Â¥1,200 = $8
  'Kawana Golf Course, Oshima': 175,   // Â¥23kâ€“28k with caddie, avg $175
  'Shuzenji Bamboo Forest': 0,
  'Jogasaki Coast': 0,
  'Mishima â†’ Shin-Osaka Shinkansen': 65, // reserved Â¥9,750 = $65
  'Osaka Castle & Nishinomaru Garden': 5, // Â¥600 castle + Â¥200 garden = $5
  'Dotonbori Canal Walk': 0,
  'Suntory Yamazaki Distillery': 40,   // premium tasting Â¥6,000 = $40
  'Church of the Light, Ibaraki': 5,   // Â¥700 admission = $5
  'Umeda Sky Building': 10,            // Â¥1,500 = $10
  'Kuromon Ichiba Market': 0,
  'Shin-Osaka â†’ Kyoto Shinkansen': 10, // Â¥1,420 reserved = $10
  'Fushimi Inari Taisha': 0,
  'Ryoan-ji Zen Garden': 4,            // Â¥600 = $4
  'Kinkaku-ji Golden Pavilion': 7,     // raised to Â¥1,000 (2023) = $7
  'Arashiyama Bamboo Grove': 0,
  'Ginkaku-ji Silver Pavilion': 7,     // raised to Â¥1,000 (2024) = $7
  "Philosopher's Path": 0,
  'Nanzen-ji Temple & Aqueduct': 0,
  'Nishiki Market': 0,
  'Gion Evening Walk': 0,
  'Tenryu-ji Garden, Arashiyama': 5,   // garden Â¥500; with temple Â¥1,000
  'Sagano Romantic Train': 6,          // Â¥880 one-way = $6
  'Nijo Castle': 9,                    // Â¥1,300 = $9
  'Imperial Palace East Gardens': 0,
  'Kyoto â†’ KIX Haruka Express': 24,    // Â¥3,600 reserved = $24
  'Kansai International Airport': 0,
  'Traditional Kyoto Shiatsu Massage, RIRAKU': 140,
  'In-Room Traditional Shiatsu Massage': 0,
  'Morning Onsen, Gora Kadan': 0,
  'Owakudani Volcanic Vents': 15,
  'Hakone Open-Air Museum': 12,
  'Arashiyama Bamboo Grove & Tenryu-ji': 5,
  'Hanshin Tigers at Koshien Stadium': 35,
  'Senso-ji Temple & Nakamise-dori': 0,
  'Sumida River Water Bus Cruise': 10,
  'Arashio Stable â€” Sumo Morning Practice': 0,
  'Akihabara Electric Town': 0,
  'Meiji Jingu Sanctuary & Forest': 0,
  'Omotesando & Cat Street': 0,
  'Nezu Museum & Iris Gardens': 9,
  'Shibuya Scramble & Nonbei Yokocho': 0,
  'Studio Ghibli Museum, Mitaka': 10,
  'Inokashira Park Stroll': 0,
  'Kichijoji Harmonica Yokocho': 0,
  'Daikanyama T-Site & Tsutaya': 0,
  'Nakameguro Canal Boutiques': 0,
  'Mori Art Museum & Tokyo City View': 15,
  'Yanaka Ginza â€” Shitamachi Quarter': 0,
  'Tokyo National Museum, Ueno': 7,
  'Shimokitazawa Vintage & Vinyl Hunt': 0,
  'Komehyo Shinjuku â€” Vintage Watches': 0,
  'Hamarikyu Imperial Gardens': 2,
  'Nara: Todai-ji & Great Buddha': 4,
  'Nara Park â€” Bowing Sika Deer': 0,
  'Amerika-mura & Shinsaibashi': 0,
  'Osaka Itami Airport (ITM)': 0,
  'Caption by Hyatt Namba Osaka': 0,
  'Kobe Championship Golf (Naruo / Rokko)': 175,
  'Hyatt Place Kyoto': 0,
  'Kyoto Imperial Palace Gardens': 0,
  'Kyoto → Odawara Shinkansen': 85,
  'Gora Kadan (Suzukake Suite)': 0,
  'Tokyo Luxury Hotel Check-in': 0,
  'Narita International Airport (NRT)': 0,
};
