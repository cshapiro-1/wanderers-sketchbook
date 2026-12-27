import React, { useState } from 'react';
import { useStore } from '@/store/ui';

type EtiquetteSectionId = 'all' | 'dress' | 'shrines' | 'dining' | 'onsen' | 'transit';

interface EtiquetteRule {
  heading: string;
  body: string;
  tip?: string;
}

interface EtiquetteSection {
  id: Exclude<EtiquetteSectionId, 'all'>;
  tabLabel: string;
  icon: string;
  title: string;
  accent: string;
  bg: string;
  rules: EtiquetteRule[];
}

const ETIQUETTE_SECTIONS: EtiquetteSection[] = [
  {
    id: 'dress',
    tabLabel: 'Dress Codes',
    icon: '👔',
    title: 'Dress Codes & Packing Must-Haves',
    accent: '#4a628a',
    bg: 'rgba(56, 88, 168, 0.055)',
    rules: [
      {
        heading: 'Private Golf (Day 2 Kobe / Day 10 Hakone)',
        body: 'Blazer or tailored jacket is required when entering the clubhouse, plus a tucked-in collared shirt and tailored trousers. No denim, cargo pants, or sneakers in the clubhouse.',
        tip: 'Pack a lightweight navy blazer even for late May / June — clubs take it seriously.',
      },
      {
        heading: 'Ginza Sushi Omakase & Fine Dining',
        body: 'Misono, Ginza Sushi Counter, Tempura Endo, Gion Uokeya U, and Ginza Katsukami call for smart casual attire (collared shirt, blouse or dress, closed-toe shoes — no shorts, sportswear, or flip-flops).',
        tip: 'STRICT NO perfume or cologne at sushi, tempura, teppanyaki, or Yamazaki whisky tastings — strong scents overpower delicate aromas.',
      },
      {
        heading: 'Bar High Five & Cotton Club Jazz',
        body: 'Smart casual (no shorts, sandals, or athletic wear). Both are calm, intimate lounges where quiet conversation is part of the experience.',
      },
      {
        heading: 'Clean Socks & Easy Slip-On Shoes (Daily Must)',
        body: 'Shoes come off at tatami dining rooms (Junsei, Mishima-tei, Tempura Endo, Kibunejaya, Kayaba upstairs), Buddhist temple verandas (Tenryu-ji, Ryoan-ji, Nanzen-ji), Hamarikyu Teahouse, and Gora Kadan.',
        tip: 'Pack clean, hole-free socks and shoes you can slip on and off smoothly.',
      },
    ],
  },
  {
    id: 'shrines',
    tabLabel: 'Temples & Shrines',
    icon: '⛩️',
    title: 'Shinto Shrines vs. Buddhist Temples',
    accent: '#2f6f3e',
    bg: 'rgba(47, 111, 62, 0.055)',
    rules: [
      {
        heading: 'Shinto Shrines (Look for a Torii Gate)',
        body: 'Meiji Jingu, Fushimi Inari, Kasuga Taisha, and Namba Yasaka: bow once before entering the torii gate and walk along the edges (the center path is for the deity). Purify at the temizuya water basin: rinse left hand → right hand → rinse mouth from your cupped left hand (never touch the ladle to your lips) → tip ladle to rinse the handle.',
        tip: 'At the offering box: gently toss a coin (¥5 is lucky), then Bow twice → Clap twice → Pray silently → Bow once.',
      },
      {
        heading: 'Buddhist Temples (Incense Censer & Buddha Halls)',
        body: 'Senso-ji, Todai-ji, Ginkaku-ji, Nanzen-ji, Tenryu-ji, Ryoan-ji, and Kinkaku-ji: bow softly at the main gate and waft incense smoke gently toward yourself for health. Remove shoes before stepping onto wooden verandas and stay strictly off moss and raked gravel.',
        tip: 'At the altar: toss a coin, press your palms together silently, and bow — DO NOT CLAP at Buddhist temples.',
      },
      {
        heading: 'Kyoto Gion & Historic Lanes',
        body: 'Posted private alleys in Gion carry a ¥10,000 fine for entering or filming. Never touch, chase, or block geiko or maiko for photos, and avoid resting bags near fragile pottery stalls.',
      },
      {
        heading: 'Nara Sacred Sika Deer',
        body: 'Bow to the deer before offering official shika senbei crackers, and hold up open empty palms when you run out. Never feed human snacks, paper, or wrappers — and keep maps/tickets zipped away.',
      },
    ],
  },
  {
    id: 'dining',
    tabLabel: 'Dining & Bars',
    icon: '🍣',
    title: 'Dining, Street Food, Markets & Vinyl Bars',
    accent: '#b83428',
    bg: 'rgba(184, 52, 40, 0.055)',
    rules: [
      {
        heading: 'Zero Tipping Anywhere',
        body: 'Tipping is not practiced at restaurants, bars, hotels, taxis, or spas in Japan — leaving cash behind can actually cause confusion as staff will chase you to return it.',
      },
      {
        heading: 'No Walking & Eating (Tabearuki)',
        body: 'Especially strict at Nishiki Market, Kuromon Ichiba, Tsukiji Outer Market, Nakamise-dori, and department store depachika food halls. Eat standing right beside the stall you bought from and hand skewers/trash back to the vendor.',
      },
      {
        heading: 'Chopstick & Table Taboos',
        body: 'Never stick chopsticks upright in a bowl of rice (funeral ritual), never pass food chopstick-to-chopstick, and avoid rubbing wooden chopsticks together at nicer restaurants. At traditional izakayas & tiny bars, a small appetizer/seating charge (otoshi, ¥300–¥1,000) is completely standard.',
      },
      {
        heading: 'Signature Spot Customs',
        body: 'Kushikatsu Daruma: NEVER double-dip skewers into shared sauce (use cabbage to scoop). Ramen & Soba: slurping loudly is encouraged! Sushi: dip lightly fish-side down (not rice) and eat omakase nigiri promptly by hand or chopsticks. Matcha (Ippodo / Hamarikyu): hold the bowl with both hands and rotate clockwise twice before sipping.',
      },
      {
        heading: 'Vinyl Listening Bars & Speakeasies',
        body: 'Keep conversation mellow to honor the records and fellow guests. Small table/music charges (¥500–¥1,000) are normal, cash is handy, and always ask before photographing interiors, bartenders, or other guests.',
      },
    ],
  },
  {
    id: 'onsen',
    tabLabel: 'Onsen & Ryokan',
    icon: '♨️',
    title: 'Onsen & Ryokan (Gora Kadan — Days 9–10)',
    accent: '#5878a0',
    bg: 'rgba(88, 120, 160, 0.06)',
    rules: [
      {
        heading: 'Genkan Shoes & Yukata Rule',
        body: 'Step out of shoes cleanly at the entrance (staff will arrange them). When wearing your yukata robe, ALWAYS fold the LEFT side OVER the RIGHT side — right-over-left is strictly for funerals.',
        tip: 'Wearing your yukata to in-room Kaiseki dinner and around the ryokan is traditional and encouraged.',
      },
      {
        heading: 'Wash Thoroughly Before Soaking',
        body: 'Sit at the shower station to soap up and rinse completely BEFORE entering the hot spring bath. Keep hair tied up and never dip your small modesty towel into the onsen water.',
      },
      {
        heading: 'Tattoos',
        body: 'Your Suzukake Suite includes a 100% private open-air stone bath and steam sauna — zero tattoo restrictions there! Note that shared public baths and golf club baths may restrict visible tattoos.',
      },
    ],
  },
  {
    id: 'transit',
    tabLabel: 'Trains & Daily Life',
    icon: '🚄',
    title: 'Trains, Cash, Trash & Everyday Respect',
    accent: '#8a5a18',
    bg: 'rgba(200, 126, 24, 0.06)',
    rules: [
      {
        heading: 'Train & Subway Etiquette',
        body: 'Keep phones on silent mode and avoid voice calls in seats (step into the Shinkansen vestibule if urgent). Eating ekiben bento is welcome on the Shinkansen & Odakyu Romancecar, but skip eating on local Osaka, Kyoto, and Tokyo subways.',
      },
      {
        heading: 'Escalators: Tokyo vs. Osaka',
        body: 'Stand on the LEFT side in Tokyo & Kyoto (walk on the right). Stand on the RIGHT side in Osaka! When in doubt, simply mirror the locals directly in front of you.',
      },
      {
        heading: 'Cash, Trays & Scarce Trash Bins',
        body: 'Keep ¥10,000–¥20,000 in cash for shrines, ramen ticket machines, Nara deer crackers, Sunday antique stalls, and tiny Golden Gai / vinyl bars. Place cash or cards on the little counter tray rather than directly in a clerk’s hand. Carry a small zip pouch for daily wrappers since public bins are rare.',
      },
      {
        heading: 'Key Venue Rules & Passports',
        body: 'Arashio Sumo: dead silence & zero flash outside the glass. Studio Ghibli Museum: strictly NO indoor photos/video (rooftop robot OK). Carry physical passports daily — required by law at hotel check-in, Yamazaki, Ghibli, Yoshikien Garden, and tax-free shopping (e.g., Komehyo). Pack any Kappabashi chef knives & whisky in CHECKED luggage flying home!',
      },
      {
        heading: 'Kabukicho & Late-Night Street Smarts',
        body: 'Tokyo is remarkably safe to walk late at night (including Kabukicho’s neon streets, Godzilla Head & Love Hotel Hill), with ONE iron rule: NEVER follow street touts (kyakuhiki) into unmarked upstairs bars, girls’ bars, or all-you-can-drink clubs — that is Tokyo’s #1 tourist drink-spiking & bar-bill scam.',
        tip: 'Stick to Tokyu Kabukicho Tower, Golden Gai (check clear door cover signs), or friendly Shinjuku Ni-chome.',
      },
    ],
  },
];

export const EtiquetteModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { toggleTakkyubin } = useStore();
  const [section, setSection] = useState<EtiquetteSectionId>('all');
  const visible = ETIQUETTE_SECTIONS.filter((s) => section === 'all' || s.id === section);

  const pillBtn = (active: boolean, activeColor = '#2a1810'): React.CSSProperties => ({
    padding: '5px 12px',
    borderRadius: '999px',
    border: `1.5px solid ${active ? activeColor : '#d0c8b8'}`,
    background: active ? activeColor : 'rgba(255,255,255,0.85)',
    color: active ? '#f8f4ec' : '#4a3a2a',
    fontSize: '12px',
    fontWeight: 700,
    fontFamily: 'sans-serif',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  });

  return (
    <div className="docs-page">
      <div className="docs-page-header">
        <div>
          <h2 className="docs-page-title">🙇 Japan Etiquette &amp; Dress Code Guide</h2>
          <p className="docs-page-sub">
            Tailored to your 19-day honeymoon — golf blazers, sushi counters, shrines vs. temples, markets &amp; ryokan customs
          </p>
        </div>
        <button className="docs-close-btn" onClick={onClose}>✕ Close</button>
      </div>

      {/* Section filter pills */}
      <div
        style={{
          display: 'flex',
          gap: '7px',
          padding: '10px 20px',
          borderBottom: '1px solid rgba(0,0,0,0.08)',
          flexWrap: 'wrap',
          alignItems: 'center',
          background: 'rgba(248,244,236,0.9)',
        }}
      >
        <button onClick={() => setSection('all')} style={pillBtn(section === 'all', '#2a1810')}>
          All Sections
        </button>
        {ETIQUETTE_SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSection(section === s.id ? 'all' : s.id)}
            style={pillBtn(section === s.id, s.accent)}
          >
            {s.icon} {s.tabLabel}
          </button>
        ))}
        <button
          onClick={() => {
            onClose();
            toggleTakkyubin();
          }}
          style={{
            marginLeft: 'auto',
            padding: '5px 12px',
            borderRadius: '999px',
            border: '1.5px solid #8a5a18',
            background: 'rgba(200,126,24,0.1)',
            color: '#7a4b0c',
            fontSize: '12px',
            fontWeight: 700,
            fontFamily: 'sans-serif',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          📦 Luggage Forwarding Guide →
        </button>
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '18px 22px 34px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {visible.map((sec) => (
          <section
            key={sec.id}
            style={{
              background: 'rgba(255,255,255,0.88)',
              borderRadius: '12px',
              border: `1.5px solid ${sec.accent}30`,
              borderTop: `4px solid ${sec.accent}`,
              padding: '15px 17px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '19px' }}>{sec.icon}</span>
              <h3
                style={{
                  margin: 0,
                  fontSize: '15.5px',
                  fontWeight: 800,
                  color: sec.accent,
                  fontFamily: 'Georgia, serif',
                }}
              >
                {sec.title}
              </h3>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(275px, 1fr))',
                gap: '10px',
              }}
            >
              {sec.rules.map((r) => (
                <div
                  key={r.heading}
                  style={{
                    background: sec.bg,
                    borderLeft: `3px solid ${sec.accent}`,
                    borderRadius: '0 8px 8px 0',
                    padding: '10px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#1e1208' }}>{r.heading}</div>
                  <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5, color: '#3b2e22', fontFamily: 'sans-serif' }}>
                    {r.body}
                  </p>
                  {r.tip && (
                    <div style={{ marginTop: '3px', fontSize: '11px', fontWeight: 700, color: sec.accent, fontFamily: 'sans-serif' }}>
                      💡 {r.tip}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
