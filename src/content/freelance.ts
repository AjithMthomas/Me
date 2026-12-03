/**
 * Freelance sites. To add one: capture its pages into public/work/<id>/
 * (frame-0.webp is the hero at 1440x900, mobile.webp the phone view at 390x844 @2x)
 * and add an entry here. Everything on the page reads from this list.
 */
export type FreelanceSite = {
  id: string;
  name: string;
  /** Two lines for the big condensed title. */
  title: [string, string];
  kind: string;
  place: string;
  url: string;
  host: string;
  /** What was built, in plain words, as seen on the live site. */
  built: string[];
  /** Short words for the vertical readout. */
  readout: string[];
  /** Desktop captures, first is the hero. */
  frames: string[];
  mobile: string;
  /** The client's own brand colour, used as the card glow. */
  tint: string;
  whatsapp: boolean;
};

/** The named desktop captures of a site, in order: frames("pura", 0, 1, 3). */
const frames = (id: string, ...n: number[]) => n.map((i) => `/work/${id}/frame-${i}.webp`);

export const freelance: FreelanceSite[] = [
  {
    id: "tropical-retreat",
    name: "Tropical Retreat",
    title: ["Tropical", "Retreat"],
    kind: "Resort website",
    place: "Wayanad, Kerala",
    url: "https://resort-two-blue.vercel.app/",
    host: "resort-two-blue.vercel.app",
    built: [
      "A scroll walk-through of Cottage 01 with a day and night switch",
      "An enquiry form that writes the booking request into WhatsApp",
      "Attraction filters and a season-by-season guide to Wayanad",
    ],
    readout: ["Pool", "Cottages", "Walk-through", "Enquiry"],
    frames: frames("tropical-retreat", 0, 1, 2),
    mobile: "/work/tropical-retreat/mobile.webp",
    tint: "#1F7A43",
    whatsapp: true,
  },
  {
    id: "ullidam",
    name: "Ullidam",
    title: ["Ullidam", "Counselling"],
    kind: "Online counselling",
    place: "Kerala, sessions worldwide",
    url: "https://ullidam.vercel.app/",
    host: "ullidam.vercel.app",
    built: [
      "Therapist flip cards you can drag and swing",
      "A three-question check that points to the right kind of care",
      "Live clocks for Kerala, Dubai, London and New York",
      "WhatsApp booking with no logins",
    ],
    readout: ["Therapy", "Psychiatry", "Malayalam", "English"],
    frames: frames("ullidam", 0, 1, 2),
    mobile: "/work/ullidam/mobile.webp",
    tint: "#3F7D2C",
    whatsapp: true,
  },
  {
    id: "pura",
    name: "Pura Perfumes",
    title: ["Pura", "Perfumes"],
    kind: "Perfume shop",
    place: "Delivers across India",
    url: "https://www.parsell.in/",
    host: "parsell.in",
    built: [
      "A bag that sends the whole order, with totals, as one WhatsApp message",
      "Sizes of 8, 30, 50 and 100 ml with prices that update",
      "Bottle views you can turn, and filters for her, him and everyone",
    ],
    readout: ["Twelve", "Fragrances", "Four", "Sizes"],
    frames: frames("pura", 0, 1, 3),
    mobile: "/work/pura/mobile.webp",
    tint: "#A9773A",
    whatsapp: true,
  },
  {
    id: "knotkin",
    name: "knot&kin",
    title: ["Knot", "& Kin"],
    kind: "Event planning",
    place: "Across Kerala",
    url: "https://www.knotkin.in/",
    host: "knotkin.in",
    built: [
      "A map of Kerala with 16 locations you can tap to explore",
      "Seven kinds of occasion, guest-count bands and a 3-day fast track",
      "Plan-my-event and WhatsApp hand-offs with the details filled in",
    ],
    readout: ["Weddings", "Birthdays", "Corporate", "Under 300"],
    frames: frames("knotkin", 0, 1, 3),
    mobile: "/work/knotkin/mobile.webp",
    tint: "#3B4A63",
    whatsapp: true,
  },
  {
    id: "akhil-johncy",
    name: "Akhil & Johncy",
    title: ["Akhil &", "Johncy"],
    kind: "Wedding invitation",
    place: "Kuttyamvayal, Wayanad",
    url: "https://akhil-weds-johncy-virid.vercel.app/",
    host: "akhil-weds-johncy-virid.vercel.app",
    built: [
      "An envelope that opens when the guest taps the seal",
      "The invitation in English and Malayalam",
      "Add-to-calendar for Google and iPhone, and a church map with copy-location",
    ],
    readout: ["Envelope", "Save the date", "Calendar", "Map"],
    frames: frames("akhil-johncy", 0, 1, 3),
    mobile: "/work/akhil-johncy/mobile.webp",
    tint: "#4D6A9C",
    whatsapp: false,
  },
  {
    id: "carloz",
    name: "Carloz Travel Hub",
    title: ["Carloz", "Travel Hub"],
    kind: "Travel company",
    place: "Wayanad, Kerala",
    url: "https://www.carloztravelhub.in/",
    host: "carloztravelhub.in",
    built: [
      "Tour cards for Wayanad's viewpoints, from Chembra Peak to Banasura Dam",
      "Plan-a-trip and WhatsApp hand-offs on every tour",
      "Destinations, routes and answers to common questions",
    ],
    readout: ["Tours", "Routes", "Viewpoints", "Wayanad"],
    frames: frames("carloz", 0, 1, 2),
    mobile: "/work/carloz/mobile.webp",
    tint: "#D9642B",
    whatsapp: true,
  },
];

export const whatsappSiteCount = freelance.filter((s) => s.whatsapp).length;

const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
/** A count written as a word for the copy ("six"); digits past twelve. */
export const countWord = (n: number) => words[n] ?? String(n);
/** The same, capitalised for the start of a line ("Six"). */
export const CountWord = (n: number) => {
  const w = countWord(n);
  return w.charAt(0).toUpperCase() + w.slice(1);
};
