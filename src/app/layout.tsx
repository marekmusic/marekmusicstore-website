import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

const rethink = localFont({
  src: [
    { path: "./fonts/RethinkSans-Regular.ttf", weight: "400" },
    { path: "./fonts/RethinkSans-Medium.ttf", weight: "500" },
    { path: "./fonts/RethinkSans-SemiBold.ttf", weight: "600" },
    { path: "./fonts/RethinkSans-Bold.ttf", weight: "700" },
  ],
  variable: "--font-rethink",
  display: "swap",
});

const grotesk = localFont({
  src: [
    { path: "./fonts/SpaceGrotesk-Medium.ttf", weight: "500" },
    { path: "./fonts/SpaceGrotesk-Bold.ttf", weight: "700" },
  ],
  variable: "--font-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.marekmusicstore.at"),
  title: {
    default: "Drums, Percussion & Orchesterschlagwerk | Marek Music Store",
    template: "%s | Marek Music Store",
  },
  description:
    "Fachgeschäft für Drums, Percussion und Orchesterschlagwerk in Etsdorf am Kamp bei Krems. Persönliche Beratung, Werkstatt und Onlineshop.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${rethink.variable} ${grotesk.variable}`}>
      <body className="font-sans antialiased">
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
