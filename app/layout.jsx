import { Newsreader, Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { ThemeProvider } from "./components/ThemeProvider";
import LenisWrapper from "./components/LenisWrapper";
import SnakeGame from "./components/SnakeGame"; // <-- Import SnakeGame
import { usePrefersReducedMotion } from "../lib/hooks/usePrefersReducedMotion";
import { Analytics } from "@vercel/analytics/next";
import ScrollProgressBar from "./components/ScrollProgressBar";
import EasterEggShell from "./components/EasterEggShell";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata = {
  title: "Kunal Gupta | Full Stack, Quantum & Game Developer",
  description:
    "Portfolio of Kunal Gupta — Full Stack Developer, Quantum Engineer @ DRDO, Top 0.2% LeetCode problem solver, and interactive web & CV game creator.",
  icons: {
    icon: "/images/kunal-portrait.jpg",
    shortcut: "/images/kunal-portrait.jpg",
    apple: "/images/kunal-portrait.jpg",
  },
};

const themeInitScript = `
(function(){
  try {
    var saved = localStorage.getItem('kunal-portfolio-theme');
    var theme = (saved === 'dark' || saved === 'light') ? saved : 'light';
    document.documentElement.dataset.theme = theme;
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'light';
  }
})();
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <LenisWrapper>
            <ScrollProgressBar />
            <EasterEggShell>{children}</EasterEggShell>
          </LenisWrapper>
        </ThemeProvider>

        <Script id="chatbase-script" strategy="lazyOnload">
          {`
            (function(){if(!window.chatbase||window.chatbase("getState")!=="initialized"){window.chatbase=(...arguments)=>{if(!window.chatbase.q){window.chatbase.q=[]}window.chatbase.q.push(arguments)};window.chatbase=new Proxy(window.chatbase,{get(target,prop){if(prop==="q"){return target.q}return(...args)=>target(prop,...args)}})}const onLoad=function(){const script=document.createElement("script");script.src="https://www.chatbase.co/embed.min.js";script.id="jYP_eJcjiQESniY7UCSCj";script.domain="www.chatbase.co";document.body.appendChild(script)};if(document.readyState==="complete"){onLoad()}else{window.addEventListener("load",onLoad)}})();
          `}
        </Script>
        {/* --- CHATBASE SCRIPT END --- */}

        {/* --- VERCEL ANALYTICS --- */}
        <Analytics />
      </body>
    </html>
  );
}
