import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { HeroMediaProvider } from "@/context/HeroMediaContext";
import { LiveTicker } from "@/components/LiveTicker";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { UdaAiWidget } from "@/components/UdaAiWidget";
import { Footer } from "@/components/Footer";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "IV Koto — Tapak Koto | Enterprise Smart Nagari Ecosystem · Agam, Sumbar",
  description:
    "Portal digital terpadu Pariwisata, UMKM, Peta Pintar Live Route Tracer, dan Pusat Rehabilitasi Pascabencana Kecamatan IV Koto, Kabupaten Agam, Sumatera Barat.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917] antialiased">
        <HeroMediaProvider>
          <CartProvider>
            <LiveTicker />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <UdaAiWidget />
          </CartProvider>
        </HeroMediaProvider>
      </body>
    </html>
  );
}
