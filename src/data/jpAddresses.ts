export interface JpAddressInfo {
  jpName: string;
  jpAddress: string;
  enName: string;
  station?: string;
  phone?: string;
  lat?: number;
  lng?: number;
}

export const jpAddresses: Record<string, JpAddressInfo> = {
  // HOTELS
  'The Osaka Station Hotel': {
    jpName: 'THE OSAKA STATION HOTEL, Autograph Collection（大阪ステーションホテル）',
    jpAddress: '〒530-0001 大阪府大阪市北区梅田3-2-2 JPタワー大阪',
    enName: 'The Osaka Station Hotel, Autograph Collection (JP Tower)',
    station: 'JR大阪駅 西口直結 (JR Osaka Sta. West Gate Direct)',
    phone: '06-6105-1874',
    lat: 34.7003,
    lng: 135.4950,
  },
  'Hyatt Place Kyoto': {
    jpName: 'ハイアット プレイス 京都',
    jpAddress: '〒604-0862 京都府京都市中京区烏丸通夷川上る少将井町240',
    enName: 'Hyatt Place Kyoto',
    station: '丸太町駅 6番出口直結 (Marutamachi Sta. Exit 6)',
    phone: '075-241-1234',
    lat: 35.0161,
    lng: 135.7595,
  },
  'Gora Kadan (Suzukake Suite)': {
    jpName: '強羅花壇（ごうらかだん）',
    jpAddress: '〒250-0408 神奈川県足柄下郡箱根町強羅1300',
    enName: 'Gora Kadan Ryokan, Hakone',
    station: '強羅駅 (Gora Sta. — 3 min shuttle)',
    phone: '0460-82-3331',
    lat: 35.2466,
    lng: 139.0671,
  },
  'Tokyo Luxury Hotel Check-in': {
    jpName: '銀座・虎ノ門エリア ホテル（確定後に更新）',
    jpAddress: '東京都中央区銀座 / 港区虎ノ門',
    enName: 'Tokyo Hotel (Ginza / Toranomon)',
    station: '銀座駅 (Ginza Sta.) / 虎ノ門ヒルズ駅',
    lat: 35.6717,
    lng: 139.7645,
  },

  // KEY RESTAURANTS & SIGHTS
  'Osaka Itami Airport (ITM)': {
    jpName: '大阪国際空港（伊丹空港）',
    jpAddress: '〒560-0036 大阪府豊中市蛍池西町3-555',
    enName: 'Osaka Itami Airport (ITM)',
    station: '大阪空港駅',
  },
  'Dotonbori & Kushikatsu Daruma': {
    jpName: '串かつだるま 道頓堀店',
    jpAddress: '〒542-0071 大阪府大阪市中央区道頓堀1-6-8',
    enName: 'Kushikatsu Daruma Dotonbori',
    station: 'なんば駅 (Namba Sta.)',
  },
  'Kobe Beef Teppanyaki, Misono': {
    jpName: '元祖鉄板焼ステーキ みその 神戸本店',
    jpAddress: '〒650-0011 兵庫県神戸市中央区下山手通1-1-2 みそのビル7・8F',
    enName: 'Misono Kobe Main Branch (7F/8F)',
    station: '三宮駅 (Sannomiya Sta.)',
    phone: '078-331-2890',
  },
  'Okonomiyaki at Fukutaro': {
    jpName: '福太郎 本店（お好み焼き）',
    jpAddress: '〒542-0074 大阪府大阪市中央区千日前2-3-17',
    enName: 'Fukutaro Okonomiyaki Main Shop',
    station: '日本橋駅 / なんば駅',
  },
  'Kuromon Ichiba Market': {
    jpName: '黒門市場',
    jpAddress: '〒542-0073 大阪府大阪市中央区日本橋2-4-1',
    enName: 'Kuromon Ichiba Market',
    station: '日本橋駅 (Nippombashi Sta.)',
  },
  'Hozenji Yokocho & Ura-Namba Alley Hopping': {
    jpName: '法善寺横丁・裏なんば',
    jpAddress: '〒542-0076 大阪府大阪市中央区難波1-2',
    enName: 'Hozenji Yokocho & Ura-Namba, Osaka',
    station: 'なんば駅 (Namba Sta.)',
  },
  'Namba Parks Rooftop Garden': {
    jpName: 'なんばパークス（パークスガーデン）',
    jpAddress: '〒556-0011 大阪府大阪市浪速区難波中2-10-70',
    enName: 'Namba Parks Rooftop Garden',
    station: '南海なんば駅 直結 (Nankai Namba Sta.)',
  },
  'Tokyo Yakult Swallows at Meiji Jingu Stadium': {
    jpName: '明治神宮野球場（じんぐうきゅうじょう）',
    jpAddress: '〒160-0013 東京都新宿区霞ヶ丘町3-1',
    enName: 'Meiji Jingu Baseball Stadium (Est. 1926)',
    station: '外苑前駅 3番出口 (Gaienmae Sta. Exit 3)',
  },
  'Suntory Yamazaki Distillery': {
    jpName: 'サントリー山崎蒸溜所',
    jpAddress: '〒618-0001 大阪府三島郡島本町山崎5-2-1',
    enName: 'Suntory Yamazaki Distillery',
    station: 'JR山崎駅 (JR Yamazaki Sta.)',
  },
  'Fushimi Inari Taisha': {
    jpName: '伏見稲荷大社',
    jpAddress: '〒612-0882 京都府京都市伏見区深草薮之内町68',
    enName: 'Fushimi Inari Taisha',
    station: 'JR稲荷駅 (JR Inari Sta.)',
  },
  'Kaiseki at Nakamura': {
    jpName: '一子相伝 なかむら（懐石料理）',
    jpAddress: '〒604-8093 京都府京都市中京区富小路御池下ル松下町136',
    enName: 'Isshi Soden Nakamura (Est. 1716)',
    station: '京都市役所前駅 (Kyoto Shiyakusho-mae)',
    phone: '075-221-5511',
  },
  'Yudofu at Junsei': {
    jpName: '南禅寺 順正（湯豆腐）',
    jpAddress: '〒606-8437 京都府京都市左京区南禅寺草川町60',
    enName: 'Nanzen-ji Junsei Yudofu',
    station: '蹴上駅 (Keage Sta.)',
    phone: '075-761-2311',
  },
  'Kyoto Afternoon Recharge — Ippodo Tea & Teramachi': {
    jpName: '一保堂茶舗 京都本店（いっぽどうちゃほ）',
    jpAddress: '〒604-0915 京都府京都市中京区寺町通二条上ル常盤木町52',
    enName: 'Ippodo Tea Kyoto Main Store & Teramachi Arcades',
    station: '京都市役所前駅 / 丸太町駅 (Kyoto Shiyakusho-mae / Marutamachi)',
    phone: '075-211-3421',
  },
  'Traditional Kyoto Shiatsu Massage, RIRAKU': {
    jpName: 'ハイアット リージェンシー 京都 RIRAKU スパ',
    jpAddress: '〒605-0941 京都府京都市東山区三十三間堂廻り644-2',
    enName: 'RIRAKU Spa (Hyatt Regency Kyoto)',
    station: '七条駅 (Shichijo Sta.)',
    phone: '075-541-3180',
  },
  'Farewell Kaiseki, Kikunoi Honten': {
    jpName: '菊乃井 本店（きくのい ほんてん）',
    jpAddress: '〒605-0825 京都府京都市東山区下河原通八坂鳥居前下る下河原町459',
    enName: 'Kikunoi Honten (3-Star Michelin)',
    station: '祇園四条駅 (Gion-Shijo Sta.)',
    phone: '075-561-0015',
  },
  'Nishiki Market': {
    jpName: '錦市場商店街',
    jpAddress: '〒604-8054 京都府京都市中京区西大文字町609',
    enName: 'Nishiki Market',
    station: '四条駅 / 烏丸駅',
  },
  'Sushi Counter Omakase, Ginza': {
    jpName: '銀座 寿司カウンター（おまかせ）',
    jpAddress: '〒104-0061 東京都中央区銀座',
    enName: 'Ginza Sushi Omakase Counter',
    station: '銀座駅 (Ginza Sta.)',
  },
  'Tsukiji Outer Market': {
    jpName: '築地場外市場',
    jpAddress: '〒104-0045 東京都中央区築地4-16-2',
    enName: 'Tsukiji Outer Market',
    station: '築地市場駅 / 築地駅',
  },
  'Tempura Daikokuya, Asakusa': {
    jpName: '大黒家天麩羅 本店（浅草）',
    jpAddress: '〒111-0032 東京都台東区浅草1-38-10',
    enName: 'Tempura Daikokuya Asakusa',
    station: '浅草駅 (Asakusa Sta.)',
    phone: '03-3844-1111',
  },
  'Arashio Stable — Sumo Morning Practice': {
    jpName: '荒汐部屋（あらしおべや）',
    jpAddress: '〒103-0007 東京都中央区日本橋浜町2-47-2',
    enName: 'Arashio Sumo Stable',
    station: '浜町駅 (Hamacho Sta.)',
  },
  'Kappabashi Knife Street': {
    jpName: 'かっぱ橋道具街（釜浅商店・つば屋包丁店）',
    jpAddress: '〒111-0036 東京都台東区松が谷3-18-2',
    enName: 'Kappabashi Dougu Street',
    station: '田原町駅 (Tawaramachi Sta.)',
  },
  'Dengama & Edo Kiriko — Sake Cups, Ceramics & Glassware': {
    jpName: '田窯（でんがま）・かっぱ橋 江戸切子',
    jpAddress: '〒111-0035 東京都台東区西浅草1-4-3',
    enName: 'Dengama Ceramics & Edo Kiriko',
    station: '田原町駅 (Tawaramachi Sta.)',
  },
  'Kappabashi Knife Street, Dengama & Edo Kiriko': {
    jpName: 'かっぱ橋道具街・田窯・江戸切子',
    jpAddress: '〒111-0035 東京都台東区西浅草1-4-3',
    enName: 'Kappabashi Knife Street, Dengama & Edo Kiriko',
    station: '田原町駅 (Tawaramachi Sta.)',
  },
  'Ginza Farewell Lunch (Near Luggage)': {
    jpName: '銀座・東京駅周辺ランチ',
    jpAddress: '〒104-0061 東京都中央区銀座',
    enName: 'Ginza Farewell Lunch (Near Hotel & N\'EX)',
    station: '銀座駅 / 東京駅 (Ginza / Tokyo Sta.)',
  },
  'Kanda Yabu Soba': {
    jpName: 'かんだやぶそば',
    jpAddress: '〒101-0041 東京都千代田区神田淡路町2-10',
    enName: 'Kanda Yabu Soba (Est. 1880)',
    station: '淡路町駅 / 新御茶ノ水駅',
  },
  'Studio Ghibli Museum, Mitaka': {
    jpName: '三鷹の森ジブリ美術館',
    jpAddress: '〒181-0013 東京都三鷹市下連雀1-1-83',
    enName: 'Studio Ghibli Museum, Mitaka',
    station: '三鷹駅 (JR Mitaka Sta.)',
  },
  'Bar High Five, Ginza': {
    jpName: 'BAR HIGH FIVE（バー・ハイファイブ）',
    jpAddress: '〒104-0061 東京都中央区銀座5-4-15 エフローレ銀座5ビル B1F',
    enName: 'Bar High Five, Ginza (B1F)',
    station: '銀座駅 B6出口 (Ginza Sta. Exit B6)',
    phone: '03-3571-5815',
  },
  'Omurice at Rengatei, Ginza': {
    jpName: '銀座 煉瓦亭（れんがてい）',
    jpAddress: '〒104-0061 東京都中央区銀座3-5-16',
    enName: 'Rengatei Ginza (Est. 1900)',
    station: '銀座駅 (Ginza Sta.)',
  },
  'Narita Express (N\'EX) — Tokyo Sta. → NRT T1': {
    jpName: '東京駅 成田エクスプレス乗り場（N\'EX）',
    jpAddress: '〒100-0005 東京都千代田区丸の内1-9-1 東京駅',
    enName: 'Tokyo Station — Narita Express Platform',
    station: '東京駅 総武地下ホーム (Sobu Underground Platform)',
  },
  'Narita International Airport (NRT) — ANA NH012': {
    jpName: '成田国際空港 第1ターミナル（ANA国際線）',
    jpAddress: '〒282-0011 千葉県成田市三里塚御料牧場1-1 第1旅客ターミナル',
    enName: 'Narita Airport Terminal 1 (ANA NH012)',
    station: '成田空港駅 (Narita Express Terminal 1)',
  },
  'Narita International Airport (NRT)': {
    jpName: '成田国際空港 第1ターミナル（ANA国際線）',
    jpAddress: '〒282-0011 千葉県成田市三里塚御料牧場1-1 第1旅客ターミナル',
    enName: 'Narita Airport Terminal 1 (ANA NH012)',
    station: '成田空港駅 (Narita Express Terminal 1)',
  },
  'Peace Osaka (WWII Air Raids & Peace Museum)': {
    jpName: 'ピースおおさか（大阪国際平和センター）',
    jpAddress: '〒540-0002 大阪府大阪市中央区大阪城2-1',
    enName: 'Peace Osaka (WWII Air Raids & Peace Museum)',
    station: '森ノ宮駅 (Morinomiya Sta.)',
  },
  'Fushimi Sake District & Sake Village (18-Brewery Flight)': {
    jpName: '伏水酒蔵小路（ふしみさかぐらこうじ）',
    jpAddress: '〒612-8057 京都府京都市伏見区平野町82-2',
    enName: 'Fushimi Sake Village / Sake District',
    station: '伏見桃山駅 / 桃山御陵前駅',
  },
  'Kyoto International Manga Museum': {
    jpName: '京都国際マンガミュージアム',
    jpAddress: '〒604-0846 京都府京都市中京区烏丸通御池上ル',
    enName: 'Kyoto International Manga Museum',
    station: '烏丸御池駅 2番出口 (Karasuma-Oike Sta.)',
  },
  'Nijo Castle (1603 Tokugawa Shogun Palace)': {
    jpName: '元離宮二条城',
    jpAddress: '〒604-8301 京都府京都市中京区二条通堀川西入二条城町541',
    enName: 'Nijo Castle (Ninomaru Palace)',
    station: '二条城前駅 (Nijojo-mae Sta.)',
  },
  'Hakone Lalique Museum & Orient Express "Le Train"': {
    jpName: '箱根ラリック美術館',
    jpAddress: '〒250-0631 神奈川県足柄下郡箱根町仙石原186-1',
    enName: 'Hakone Lalique Museum',
    station: '仙石案内所前 (Sengoku Bus Stop)',
    phone: '0460-84-2255',
  },
  'Tokyo National Museum (Samurai Swords & Armor)': {
    jpName: '東京国立博物館',
    jpAddress: '〒110-8712 東京都台東区上野公園13-9',
    enName: 'Tokyo National Museum (Ueno Park)',
    station: '上野駅 公園口 (Ueno Sta. Park Exit)',
  },
  'Center of the Tokyo Raids & War Damage (WWII)': {
    jpName: '東京大空襲・戦災資料センター',
    jpAddress: '〒136-0073 東京都江東区北砂1-5-4',
    enName: 'Center of the Tokyo Raids and War Damage',
    station: '住吉駅 / 西大島駅',
  },
  'Mandarake Complex & Akihabara Radio Kaikan (Anime & Manga)': {
    jpName: 'まんだらけコンプレックス・秋葉原ラジオ会館',
    jpAddress: '〒101-0021 東京都千代田区外神田3-11-12',
    enName: 'Mandarake Complex & Radio Kaikan, Akihabara',
    station: '秋葉原駅 電気街口 (Akihabara Electric Town Exit)',
  },
  'teamLab Borderless (Azabudai Hills)': {
    jpName: 'チームラボボーダレス（麻布台ヒルズ）',
    jpAddress: '〒106-0041 東京都港区麻布台1-2-4 麻布台ヒルズ ガーデンプラザB B1',
    enName: 'teamLab Borderless — Azabudai Hills',
    station: '神谷町駅 5番出口直結 (Kamiyacho Sta.)',
  },
  'Yushukan WWII Museum (Yasukuni Shrine)': {
    jpName: '靖国神社 遊就館',
    jpAddress: '〒102-8246 東京都千代田区九段北3-1-1',
    enName: 'Yushukan Museum (Yasukuni Shrine)',
    station: '九段下駅 1番出口 (Kudanshita Sta.)',
  },
  'Showa-kan (WWII Civilian Life Museum)': {
    jpName: '昭和館（しょうかん）',
    jpAddress: '〒102-0074 東京都千代田区九段南1-6-1',
    enName: 'Showa-kan (National Showa Memorial Museum)',
    station: '九段下駅 4番出口 (Kudanshita Sta. Exit 4)',
  },
  'Nakano Broadway — Anime Cels, Manga & Vintage Watches': {
    jpName: '中野ブロードウェイ',
    jpAddress: '〒164-0001 東京都中野区中野5-52-15',
    enName: 'Nakano Broadway (Mandarake & Jackroad)',
    station: '中野駅 北口 (Nakano Sta. North Exit)',
  },
  'Kabukicho Red-Light Neon Walk, Kabukicho Tower & Ni-chome': {
    jpName: '東急歌舞伎町タワー・歌舞伎町',
    jpAddress: '〒160-0021 東京都新宿区歌舞伎町1-29-1',
    enName: 'Tokyu Kabukicho Tower & Kabukicho',
    station: '新宿駅 東口 / 西武新宿駅',
  },
  'Kabuki-za Theatre — Single-Act Drop-In (Hitomakumi)': {
    jpName: '歌舞伎座（一幕見席）',
    jpAddress: '〒104-0061 東京都中央区銀座4-12-15',
    enName: 'Kabuki-za Theatre (Ginza)',
    station: '東銀座駅 3番出口直結 (Higashi-Ginza Sta.)',
  },
  'Tsugu Tsugu Kintsugi Workshop (Kyoto Higashiyama)': {
    jpName: 'つぐつぐ 京都店（金継ぎワークショップ）',
    jpAddress: '〒605-0811 京都府京都市東山区小松町572-15',
    enName: 'Tsugu Tsugu Kintsugi Workshop — Kyoto Higashiyama',
    station: '清水五条駅 / 祇園四条駅',
  },
  'Tsugu Tsugu Kintsugi Workshop (Tokyo Ebisu)': {
    jpName: 'つぐつぐ 恵比寿店（金継ぎワークショップ）',
    jpAddress: '〒150-0013 東京都渋谷区恵比寿2-21-2 akikito apt. 1F',
    enName: 'Tsugu Tsugu Kintsugi Workshop — Tokyo Ebisu',
    station: '恵比寿駅 / 広尾駅',
  },
  'Kurama → Kibune Cedar Mountain Hike': {
    jpName: '鞍馬寺（鞍馬山〜貴船ハイキング）',
    jpAddress: '〒601-1111 京都府京都市左京区鞍馬本町1074',
    enName: 'Kurama-dera Temple (Kurama → Kibune Hike Start)',
    station: '叡山電鉄 鞍馬駅 (Kurama Sta.)',
  },
  'Old Tokaido Cedar Highway Hike & 400-Yr-Old Amazake Chaya': {
    jpName: '箱根旧街道 甘酒茶屋（あまざけちゃや）',
    jpAddress: '〒250-0314 神奈川県足柄下郡箱根町畑宿二子山395-1',
    enName: 'Amazake Chaya Teahouse (Old Tokaido Cedar Highway)',
    station: '甘酒茶屋バス停 (Amazake Chaya Bus Stop)',
  },
  'Sengokuhara Wetlands & Forest Birding Trail': {
    jpName: '箱根湿生花園（仙石原）',
    jpAddress: '〒250-0631 神奈川県足柄下郡箱根町仙石原817',
    enName: 'Hakone Botanical Garden of Wetlands (Sengokuhara)',
    station: '仙石案内所前バス停 (Sengoku Bus Stop)',
  },
  'Edo-Tokyo Museum (Newly Reopened 2026!)': {
    jpName: '江戸東京博物館（えどとうきょうはくぶつかん）',
    jpAddress: '〒130-0015 東京都墨田区横網1-4-1',
    enName: 'Edo-Tokyo Museum (Ryogoku)',
    station: 'JR両国駅 西口 / 都営大江戸線 両国駅',
  },
  'Institute for Nature Study — Urban Woodland & Birding': {
    jpName: '国立科学博物館附属 自然教育園',
    jpAddress: '〒108-0071 東京都港区白金台5-21-5',
    enName: 'Institute for Nature Study (Shirokanedai)',
    station: '白金台駅 1番出口 / 目黒駅',
  },
};

export function getTaxiCardInfo(title: string, lat?: number, lng?: number): JpAddressInfo {
  if (jpAddresses[title]) return { ...jpAddresses[title], lat: jpAddresses[title].lat ?? lat, lng: jpAddresses[title].lng ?? lng };
  return {
    jpName: title,
    jpAddress: lat && lng ? `GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)}` : 'Japan',
    enName: title,
    lat,
    lng,
  };
}
