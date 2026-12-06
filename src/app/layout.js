import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "Kiroku — Catat tugas, beresin harimu",
    template: "%s | Kiroku",
  },
  description:
    "Kiroku membantu mencatat, mengerjakan, dan menuntaskan tugas harian tanpa bikin kepala penuh.",
  applicationName: "Kiroku",
  keywords: ["to-do list", "catatan tugas", "produktivitas", "Kiroku"],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
