import type { HotelStop } from '@/types';

export const hotelStops: HotelStop[] = [
  { name: "Caption by Hyatt Namba Osaka", city: "Osaka",  nights: 4, checkIn: "Wed, May 26", checkOut: "Sun, May 30", perNight: 0,    note: "BOOKED ON POINTS — 48,000 World of Hyatt pts ($0 cash). Steps from Kuromon Market, Dotonbori & Namba.", onPoints: true },
  { name: "Hyatt Place Kyoto",            city: "Kyoto",  nights: 4, checkIn: "Sun, May 30", checkOut: "Thu, Jun 3",  perNight: 0,    note: "BOOKED ON POINTS — 60,000 World of Hyatt pts ($0 cash). Direct subway entrance at Marutamachi by Kyoto Imperial Palace.", onPoints: true },
  { name: "Gora Kadan (Suzukake Suite)",  city: "Hakone", nights: 2, checkIn: "Thu, Jun 3",  checkOut: "Sat, Jun 5",  perNight: 1125, note: "BOOKED — ¥343,400 (~$2,250 total). Private open-air stone onsen, steam sauna & 4 in-room Kaiseki meals included.", onPoints: false },
  { name: "Tokyo Luxury Hotel (TBD)",     city: "Tokyo",  nights: 8, checkIn: "Sat, Jun 5",  checkOut: "Sun, Jun 13", perNight: 360,  note: "TO BOOK — Target Hyatt Centric Ginza, Hotel Toranomon Hills (FHR), or Conrad Tokyo. Use 2026 $200 Amex FHR credit before Dec 31 if booking FHR!", onPoints: false },
];
