import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import RegisterSW from "@/components/RegisterSW";

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "QSolar Next-Gen",
  description: "Field OS لمهندسي الطاقة الشمسية",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  // initialScale: 1,
  // maximumScale: 1,
  // viewportFit: "cover",
  themeColor: "#0E0E10",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={plexArabic.variable}>
      <body className="font-[family-name:var(--font-plex-arabic)] antialiased">
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
