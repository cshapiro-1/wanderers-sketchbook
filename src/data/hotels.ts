import type { HotelStop } from '@/types';

export const hotelStops: HotelStop[] = [
  { name: "The Osaka Station Hotel, Autograph Collection", city: "Osaka",  nights: 4, checkIn: "Wed, May 26", checkOut: "Sun, May 30", perNight: 350,  note: "BOOKED ✓ — Amex Platinum 2H 2026 -$300 Hotel Credit + $100 property credit. Brand-new JP Tower flagship (30–38F) directly atop JR Osaka Station.", onPoints: false },
  { name: "Hyatt Place Kyoto",            city: "Kyoto",  nights: 4, checkIn: "Sun, May 30", checkOut: "Thu, Jun 3",  perNight: 0,    note: "BOOKED ON POINTS ✓ — 60,000 World of Hyatt pts ($0 cash; 54,330 pts left). Direct subway entrance at Marutamachi by Kyoto Imperial Palace.", onPoints: true },
  { name: "Gora Kadan (Suzukake Suite)",  city: "Hakone", nights: 2, checkIn: "Thu, Jun 3",  checkOut: "Sat, Jun 5",  perNight: 1125, note: "BOOKED ✓ — ¥343,400 (~$2,250 total). Private open-air stone onsen, steam sauna & 4 in-room Kaiseki meals included.", onPoints: false },
  { name: "Tokyo Luxury Hotel (Book Jan 2027)", city: "Tokyo",  nights: 8, checkIn: "Sat, Jun 5",  checkOut: "Sun, Jun 13", perNight: 360,  note: "BOOK JAN 2027 — Triggers 1H 2027 -$300 Amex Platinum Hotel Credit once ANA flight & Osaka 5x points post (plus 54,330 Hyatt pts available).", onPoints: false },
];
