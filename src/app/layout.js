import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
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

export const viewport = {
  themeColor: "#faf8f3",
};

const themeScript = `(function(){try{var s=localStorage.getItem('kiroku:theme');var t=s==='light'||s==='dark'?s:'system';var m=t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t;var d=document.documentElement;d.dataset.theme=m;d.style.colorScheme=m;}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-cream text-ink">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
