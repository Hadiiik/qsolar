export interface Ad {
  id: string;
  image: string;       // /ads/ad-1.jpg
  title: string;
  href?: string;       // إن كان إعلاناً خارجياً
  cta?: "book" | "open"; // "book" = احجز إعلانك
}

export const ADS: Ad[] = [
  {
    id: "ad-1",
    image: "/ads/ad-1.jpg",
    title: "ألواح Trina Solar — الوكيل المعتمد",
    href: "https://example.com/trina",
    cta: "open",
  },
  {
    id: "ad-2",
    image: "/ads/ad-2.jpg",
    title: "انفرترات Deye — خصم 10%",
    href: "https://example.com/deye",
    cta: "open",
  },
  {
    id: "ad-book",
    image: "/ads/ad-book.jpg", // صورة سلايد "احجز إعلانك"
    title: "مساحة إعلانية",
    cta: "book",
  },
];