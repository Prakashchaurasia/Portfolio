import type { Metadata } from "next";
import {
  Great_Vibes,
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Trade_Winds,
} from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin"],
  weight: "400",
});

const tradeWinds = Trade_Winds({
  variable: "--font-trade-winds",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Prakash Kumar — Software & Full-Stack AI Developer",
  description:
    "Portfolio of Prakash Kumar — B.Tech IT undergraduate at REC Banda, Full-Stack Developer, AI builder (CodeMedic, HealthOS), and competitive programmer (600+ LeetCode solved).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} ${greatVibes.variable} ${tradeWinds.variable}`}
    >
      <body className="min-h-screen bg-[#060B19] text-[#F5F5F0] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
