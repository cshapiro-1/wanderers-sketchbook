export const transits: Record<number, Array<{ icon: string; mode: string; time: string } | null>> = {
  1:  [
    null,
    { icon:'🚌', mode:'Itami Airport Limousine Bus / Taxi straight to Osaka Station Hotel', time:'~25 min' },
  ],
  2:  [
    { icon:'🚂', mode:'JR Special Rapid right downstairs (Osaka → Kobe) + Taxi to Golf', time:'~40 min' },
    { icon:'🚕', mode:'Taxi from course to Misono Teppanyaki Sannomiya', time:'~30 min' },
  ],
  3:  [],
  4:  [],
  5:  [
    { icon:'🚂', mode:'JR Kyoto Line right downstairs (Osaka → Yamazaki Station)', time:'~22 min' },
    { icon:'🚂', mode:'JR Yamazaki → Kyoto Station → Karasuma Subway to Hyatt Place', time:'~25 min' },
  ],
  6:  [
    { icon:'🚕', mode:'Taxi from Hyatt Place / East Kyoto to your chosen dinner spot', time:'~12 min' },
  ],
  7:  [],
  8:  [
    { icon:'🚶', mode:'Stroll / Taxi from Hyatt Place Kyoto into Gion', time:'~15 min' },
  ],
  9:  [
    { icon:'🚄', mode:'Hikari Shinkansen Kyoto → Odawara (bags forwarded to Tokyo!)', time:'~2h 00min' },
    { icon:'🚂', mode:'Hakone Tozan Railway to Gora Station (Gora Kadan shuttle)', time:'~40 min' },
    { icon:'🚶', mode:'Within Gora Kadan (Suzukake Suite)', time:'in-room' },
    { icon:'🚶', mode:'Within Gora Kadan (Suzukake Suite)', time:'in-room' },
  ],
  10: [
    { icon:'🚶', mode:'Return to Gora Kadan for 2nd night Kaiseki / Sushi Kadan', time:'in-room' },
  ],
  11: [
    { icon:'🚂', mode:'Odakyu Romancecar Hakone-Yumoto → Shinjuku', time:'~85 min' },
    { icon:'🚇', mode:'Marunouchi / Ginza Line to Tokyo Hotel', time:'~15 min' },
    { icon:'🚶', mode:'Walk to Ginza Hinoki Sushi Counter', time:'~5 min' },
  ],
  12: [],
  13: [
    { icon:'🚇', mode:'Subway to Arashio Sumo Stable (verify arashio.net night before)', time:'~12 min' },
  ],
  14: [
    { icon:'🚇', mode:'Ginza Line to Gaienmae / Meiji Jingu Stadium', time:'~15 min' },
  ],
  15: [
    { icon:'🚂', mode:'Chuo Line Express to Mitaka (Ghibli Museum)', time:'~35 min' },
    { icon:'🚇', mode:'Chuo / Marunouchi Line back to Bar High Five Ginza', time:'~30 min' },
  ],
  16: [],
  17: [],
  18: [
    { icon:'🚶', mode:'Walk to Seiko Museum Ginza', time:'~5 min' },
  ],
  19: [
    { icon:'🚕', mode:'5-min taxi from Ginza hotel to Tokyo Station N\'EX platform', time:'~10 min' },
    { icon:'🚂', mode:'Direct Narita Express (N\'EX) straight to Terminal 1', time:'~60 min' },
  ],
};
