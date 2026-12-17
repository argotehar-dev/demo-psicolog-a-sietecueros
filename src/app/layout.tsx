import type { Metadata, Viewport } from "next";
import { Karla, Newsreader } from "next/font/google";
import { site } from "@/data/site";
import "./globals.css";

const serif = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const sans = Karla({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${site.practiceFull} · Psicología clínica en ${site.city} (demo ficticia)`,
  description: `${site.demoMark}. ${site.demoDetail}`,
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  themeColor: "#f5eee7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${serif.variable} ${sans.variable}`}>
      <body>
        {/* Solo en celular: aviso fijo de demo, siempre a la vista. */}
        <p className="demo-bar">
          <strong>{site.demoMark}.</strong> {site.demoDetail}
        </p>
        {children}
      </body>
    </html>
  );
}
