import type { WeddingConfig } from '../types/wedding'
import garden from '../assets/images/garden-placeholder.svg'
import flowers from '../assets/images/flowers-placeholder.svg'
import table from '../assets/images/table-placeholder.svg'

// Event date and venue follow the latest invitation details.
// Keep the ISO date's UTC offset consistent with timeZone when replacing the date.
export const wedding = {
  isDemo: true,
  title: 'Majlis Doa Selamat Muaz Fika & Aqiqah Eusoff Nufayl',
  childName: 'Eusoff Nufayl',
  groom: {
    firstName: 'Muaz', fullName: 'Muhammad Hazim Muaz bin Che Mohammad Rahim', role: 'Tuan rumah',
    parents: ['Che Mohammad Rahim'],
    note: 'A new chapter, with my favourite person.',
  },
  bride: {
    firstName: 'Fika', fullName: 'Nor Shafikah binti Nor Azman', role: 'Tuan rumah',
    parents: ['Nor Azman'],
    note: 'A lifetime of little moments, together.',
  },
  // Midnight marks the calendar day for the countdown; no event time is specified.
  date: '2026-12-26T00:00:00+08:00',
  // Use an IANA time zone identifier; this covers Malaysia, including Johor.
  timeZone: 'Asia/Kuala_Lumpur',
  dateLabel: '26 Disember 2026',
  weekday: 'Sabtu',
  dateShort: '26.12.2026',
  invitation: {
    greeting: 'Assalamualaikum & Salam Sejahtera',
    message: 'Dengan penuh kesyukuran, kami sekeluarga menjemput saudara-mara dan rakan-rakan ke Majlis Doa Selamat Muaz Fika & Aqiqah Eusoff Nufayl pada Sabtu, 26 Disember 2026, di Dangau Berembun, Seremban, Negeri Sembilan.',
    quote: 'Dan di antara tanda-tanda yang membuktikan kekuasaannya... dijadikanNya di antara kamu (suami isteri) perasaan kasih sayang dan belas kasihan.',
    quoteAttribution: ' · Ar-Rum 30:21 ·',
  },
  events: [
    { id: 'arrival', title: 'Kehadiran Tetamu' },
    { id: 'ceremony', title: 'Majlis Doa Selamat & Aqiqah' },
    { id: 'dinner', title: 'Jamuan Makan' },
    { id: 'closing', title: 'Majlis Bersurai' },
  ],
  venue: {
    name: 'Dangau Berembun',
    address: '1949, Jalan Khalifah Ali, Kampung Pantai Baharu, 70300 Seremban, Negeri Sembilan',
    mapUrl: 'https://www.google.com/maps/place/Dangau+Berembun/@2.7865856,101.9963378,1130m/data=!3m2!1e3!4b1!4m6!3m5!1s0x31cddf002cf57747:0xecf41019d856429!8m2!3d2.7865856!4d101.9963378!16s%2Fg%2F11mt8p4lcl?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D',
    note: 'Kami menantikan kehadiran anda di Dangau Berembun untuk bersama-sama memeriahkan majlis kami.',
  },
  rsvp: {
    deadline: null,
    formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdMUU3C-cvtM4g5oDwJ2BPG4R7Ksy-7fuYxc22Gp2fCuUkLeg/closedform',
  },
  contribution: {
    formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScUh0cAAAy35LJjTHvIKPLqoDwGXL5o1fkxXo71PfFvljkvzQ/viewform',
  },
  contacts: [
    {
      id: 'hazim', name: 'Hazim Muaz', role: 'Tuan rumah',
      phone: '+60 11-7264 1574', email: 'hazimmuaz1574@gmail.com',
    },
    {
      id: 'shafikah', name: 'Shafikah', role: 'Tuan rumah',
      phone: '+60 11-1773 6417', email: 'pikaazman15@gmail.com',
    },
  ],
  gallery: [
    { id: 'garden', src: garden, alt: 'Placeholder illustration of an archway in an olive garden', caption: 'A little magic', isPlaceholder: true },
    { id: 'flowers', src: flowers, alt: 'Placeholder illustration of cream flowers in a ceramic vase', caption: 'The little things', isPlaceholder: true },
    { id: 'table', src: table, alt: 'Placeholder illustration of a wedding table with candles', caption: 'Made for memories', isPlaceholder: true },
  ],
  wishes: [
    { id: 'example-1', name: 'Family & friends', message: 'May your home always be filled with kindness, laughter, and love. So happy for you both!', isExample: true },
    { id: 'example-2', name: 'A little blessing', message: 'Wishing you a beautiful beginning and a lifetime of happiness together. Barakallahu lakuma.', isExample: true },
  ],
  music: { enabled: false, src: '/audio/demo-music.wav', title: 'Soft chimes · demo audio' },
  closingMessage: 'Semoga kehadiran dan doa anda menambah keberkatan majlis kami sekeluarga.',
} satisfies WeddingConfig
