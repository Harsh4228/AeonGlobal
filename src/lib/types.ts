export type Size = { label: string; length?: number; weight?: number; price?: string };
export type Photo = { src: string; alt: string; colour?: number };

export type Category = {
  id: number; slug: string; name: string; description: string;
  parentId: number | null; sort: number; visible: boolean; pdf: string;
};
export type Colour = { id: number; name: string; c1: string; c2: string; note: string; sort: number };
export type Product = {
  id: number; slug: string; name: string; meaning: string; categoryId: number;
  summary: string; material: string; sizes: Size[]; colours: number[]; photos: Photo[];
  featured: boolean; visible: boolean; sort: number; views: number;
};
export type Settings = {
  businessName: string; contact: string; legalName: string; gstin: string; address: string; since: string;
  phone: string; whatsapp: string; email: string;
  contact2: string; phone2: string;
  heroEyebrow: string; heroTitle: string; heroHighlight: string; heroText: string; announcement: string;
};
export type EnquiryStatus = "new" | "contacted" | "won" | "lost";
export type EnquiryItem = { name: string; size: string; colour: string; qty: number };
export type Enquiry = {
  id: number; created: string; name: string; phone: string; city: string; note: string;
  items: EnquiryItem[]; status: EnquiryStatus; memo: string;
};
export type Line = { slug: string; size: string; colour: number; qty: number };
