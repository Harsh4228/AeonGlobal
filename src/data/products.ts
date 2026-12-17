// Names, sizes and weights come from the printed catalogue. The five colours were given by the client.

import { basePath } from "./site";

export const finishes = {
  gold: { name: "Gold", swatch: "linear-gradient(135deg,#fff0a8,#dba728 55%,#8a5f06)", note: "Bright yellow gold." },
  "rose-gold": { name: "Rose Gold", swatch: "linear-gradient(135deg,#ffd9c4,#c98466 55%,#8a4f39)", note: "Warm pink-gold." },
  antique: { name: "Antique", swatch: "linear-gradient(135deg,#d2b87c,#7d6536 55%,#3d321d)", note: "Aged brass look with dark shading in the recesses." },
  "black-antique": { name: "Black Antique", swatch: "linear-gradient(135deg,#8d8175,#3b342e 55%,#12100e)", note: "Dark antique with lighter highlights." },
  pvd: { name: "PVD", swatch: "linear-gradient(135deg,#f4e7c3,#a89a86 50%,#4d4a52)", note: "PVD coated finish. Ask us for the available shades." },
} as const;

export type FinishId = keyof typeof finishes;
export type Family = "Animal & Bird" | "Classic Ornate" | "Contemporary";
const allFinishes = Object.keys(finishes) as FinishId[];
export const families: Family[] = ["Animal & Bird", "Classic Ornate", "Contemporary"];

export type Photo = { src: string; w: number; h: number; alt: string };
export type Size = { label: string; length?: number; weight: number };
export type Product = {
  slug: string; no: number; name: string; meaning: string; family: Family;
  summary: string; sizes: Size[]; finishes: FinishId[]; photos: Photo[];
};

const img = (file: string, w: number, h: number, alt: string): Photo => ({ src: `${basePath}/products/${file}.jpg`, w, h, alt });
const mm = (length: number, weight: number): Size => ({ label: `${length} mm`, length, weight });

export const products: Product[] = [
  {
    slug: "dhanush", no: 1, name: "Dhanush", meaning: "The bow", family: "Classic Ornate",
    summary: "A bow-shaped pull with a fluted centre grip and leaf scrolls curling into both mounts.",
    sizes: [mm(300, 410), mm(450, 610)],
    finishes: allFinishes,
    photos: [img("dhanush", 1048, 700, "Dhanush handles in antique, black nickel and copper tone")],
  },
  {
    slug: "horse", no: 2, name: "Horse", meaning: "Ashva", family: "Animal & Bird",
    summary: "A slender horse in one flowing line: head at the top, hoof at the foot, the body as your grip.",
    sizes: [mm(200, 310), mm(250, 560)],
    finishes: allFinishes,
    photos: [
      img("horse-antique", 720, 1308, "Horse handle in antique"),
      img("horse-gold", 624, 1221, "Horse handle in polished gold on a dark door"),
    ],
  },
  {
    slug: "lion", no: 3, name: "Lion", meaning: "Sinh", family: "Animal & Bird",
    summary: "A roaring lion head above a scaled body that gives the hand a sure hold.",
    sizes: [mm(250, 500)],
    finishes: allFinishes,
    photos: [
      img("lion-finishes", 716, 980, "Lion handles shown in several colours"),
      img("lion-detail", 256, 980, "Close view of the lion head and scaled grip"),
    ],
  },
  {
    slug: "new-kesh-lion", no: 4, name: "New Kesh Lion", meaning: "The maned lion", family: "Animal & Bird",
    summary: "A full-maned lion flowing into a textured panel and finishing in a claw foot.",
    sizes: [mm(200, 310), mm(250, 610)],
    finishes: allFinishes,
    photos: [
      img("kesh-lion-brass", 447, 1275, "New Kesh Lion handle in antique, front view"),
      img("kesh-lion-copper", 471, 1132, "New Kesh Lion handle in copper tone on a wooden door"),
    ],
  },
  {
    slug: "haran-deer", no: 5, name: "Haran", meaning: "The deer", family: "Animal & Bird",
    summary: "A stag with dark antlers and a long, smooth neck that sweeps down to the hoof.",
    sizes: [mm(200, 340), mm(300, 960)],
    finishes: allFinishes,
    photos: [
      img("deer-brass", 384, 1314, "Haran deer handle in warm antique"),
      img("deer-antique", 533, 1171, "Haran deer handle in a darker antique"),
    ],
  },
  {
    slug: "phool", no: 6, name: "Phool", meaning: "The flower", family: "Classic Ornate",
    summary: "A gentle S-curve grip ending in carved flowers and scrolls.",
    sizes: [mm(200, 340), mm(300, 395)],
    finishes: allFinishes,
    photos: [img("phool", 1237, 768, "Phool flower handles in matt black and antique")],
  },
  {
    slug: "panddi", no: 7, name: "Panddi", meaning: "The leaf pair", family: "Contemporary",
    summary: "A left and right half-leaf that meet across a pair of glass doors.",
    sizes: [{ label: "L + R pair", weight: 380 }],
    finishes: allFinishes,
    photos: [img("panddi", 618, 860, "Panddi leaf handle pairs in antique and copper tone")],
  },
  {
    slug: "mor-peacock", no: 8, name: "Mor", meaning: "The peacock", family: "Animal & Bird",
    summary: "A crowned peacock with layered feathers, the most detailed piece in the range.",
    sizes: [mm(250, 850)],
    finishes: allFinishes,
    photos: [img("peacock", 720, 1244, "Mor peacock handles in rose gold and antique")],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
