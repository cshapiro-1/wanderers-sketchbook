export type ResStatus = 'booked' | 'required' | 'recommended' | 'lottery' | 'walkin';

export interface ResBadgeInfo {
  status: ResStatus;
  label: string;
  window?: string;
}

export const reservationMeta: Record<string, ResBadgeInfo> = {
  // CONFIRMED / BOOKED
  'Osaka Itami Airport (ITM)':               { status: 'booked', label: 'Booked ✓', window: 'ANA NH011 / NH2177' },
  'The Osaka Station Hotel':                 { status: 'booked', label: 'Booked ✓', window: 'Amex FHR -$300' },
  'Hyatt Place Kyoto':                       { status: 'booked', label: 'Booked ✓', window: '60k Hyatt Pts' },
  'Gora Kadan (Suzukake Suite)':             { status: 'booked', label: 'Booked ✓', window: 'Jun 3–5 Confirmed' },
  'Kaiseki Dinner, Gora Kadan':              { status: 'booked', label: 'Included ✓', window: 'In-Room Kaiseki' },
  'Narita International Airport (NRT)':      { status: 'booked', label: 'Booked ✓', window: 'ANA NH012 5:00 PM' },

  // STRICT LOTTERY / TIMED RELEASE
  'Suntory Yamazaki Distillery':             { status: 'lottery', label: 'Lottery Req.', window: 'Early Mar 2027' },
  'Studio Ghibli Museum, Mitaka':            { status: 'lottery', label: 'Timed Ticket', window: 'May 9, 8 PM CT' },
  'Radiohead — Live at Saitama Super Arena': { status: 'lottery', label: 'Lottery Req.', window: 'Winter 2026–27' },

  // RESERVATION / TICKET REQUIRED
  'Tokyo Luxury Hotel Check-in':             { status: 'required', label: 'Book Jan 2027', window: '1H 2027 -$300 Amex' },
  'Kobe Championship Golf (Naruo / Rokko)':  { status: 'required', label: 'Res. Required', window: 'Send Letter Now' },
  'Kobe Beef Teppanyaki, Misono':            { status: 'required', label: 'Res. Required', window: 'Book Apr 2027' },
  'Kobe Beef Teppanyaki — Misono':           { status: 'required', label: 'Res. Required', window: 'Book Apr 2027' },
  'Tokyo Yakult Swallows at Meiji Jingu Stadium': { status: 'required', label: 'Tickets Req.', window: 'Book Apr 2027' },
  'Hozenji Yokocho & Ura-Namba Alley Hopping': { status: 'walkin', label: 'Walk-in' },
  'Kaiseki at Nakamura':                     { status: 'required', label: 'Res. Required', window: 'Open Now!' },
  'Kaiseki at Nakamura (3★ · Est. 1716)':    { status: 'required', label: 'Res. Required', window: 'Open Now!' },
  'Traditional Kyoto Shiatsu Massage, RIRAKU': { status: 'required', label: 'Res. Required', window: 'Book May 2027' },
  'Farewell Kaiseki, Kikunoi Honten':        { status: 'required', label: 'Res. Required', window: 'Open Now!' },
  'Farewell Kaiseki — Kikunoi Honten (3★)':  { status: 'required', label: 'Res. Required', window: 'Open Now!' },
  'Kyoto → Odawara Shinkansen':              { status: 'required', label: 'Seat Res.', window: 'May 3 (30d Out)' },
  'In-Room Traditional Shiatsu Massage':     { status: 'required', label: 'Res. Required', window: 'Email Gora Kadan' },
  'Odakyu Romancecar → Tokyo':               { status: 'required', label: 'Seat Res.', window: 'May 5 (30d Out)' },
  'Sushi Counter Omakase, Ginza':            { status: 'required', label: 'Res. Required', window: 'Mar / Apr 2027' },
  'Ginza Hinoki Counter Sushi Omakase':      { status: 'required', label: 'Res. Required', window: 'Mar / Apr 2027' },
  'Bar High Five, Ginza':                    { status: 'required', label: 'Res. Required', window: 'May 2027' },
  'Cotton Club Jazz, Marunouchi':            { status: 'required', label: 'Res. Required', window: '1–2 Mo Out' },
  'Cotton Club Jazz, Marunouchi (Opt.)':     { status: 'required', label: 'Res. Required', window: '1–2 Mo Out' },
  'Gora Kadan In-Room Kaiseki (×2 Nights)':  { status: 'booked',   label: 'Included ✓', window: 'With Suzukake' },

  // RESERVATION RECOMMENDED
  'Obanzai Dinner, Higashiyama':             { status: 'recommended', label: 'Res. Recommended', window: '2–4 Wks Out' },
  'Yudofu at Junsei':                        { status: 'recommended', label: 'Res. Recommended', window: '1 Mo Out' },
  'Pontocho Alley & Kamo River Dinner':      { status: 'recommended', label: 'Res. Recommended', window: '2–4 Wks Out' },
  'Tempura Daikokuya, Asakusa':              { status: 'recommended', label: 'Res. Recommended', window: 'Or Queue Early' },
  'Tempura Daikokuya, Asakusa (1887)':       { status: 'recommended', label: 'Res. Recommended', window: 'Or Queue Early' },
  'Robata Dining, Roppongi':                 { status: 'recommended', label: 'Res. Recommended', window: '2–4 Wks Out' },
  'Seiko Museum Ginza':                      { status: 'recommended', label: 'Free Time Slot', window: 'Online 2 Wks Out' },
};

export function getResBadge(title: string): ResBadgeInfo {
  return reservationMeta[title] ?? { status: 'walkin', label: 'Walk-in' };
}

export const RES_BADGE_STYLES: Record<ResStatus, { color: string; bg: string; border: string; icon: string }> = {
  booked:      { color: '#2b6a38', bg: '#eaf6ec', border: '#a8d5b2', icon: '✓' },
  lottery:     { color: '#9c2262', bg: '#fdf0f7', border: '#e8a8ca', icon: '🎟️' },
  required:    { color: '#b5281c', bg: '#fff0ed', border: '#efb6ac', icon: '📋' },
  recommended: { color: '#965c08', bg: '#fff8e8', border: '#e8cd96', icon: '📌' },
  walkin:      { color: '#6a6258', bg: 'rgba(0,0,0,0.04)', border: 'rgba(0,0,0,0.1)', icon: '🚶' },
};
