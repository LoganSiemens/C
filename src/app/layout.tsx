import type { Metadata, Viewport } from "next";
import "./globals.css";
import { NavBar } from "@/components/NavBar";

export const metadata: Metadata = {
  title: "RVP90",
  description: "90 days. No excuses.",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-ink text-bone">
        <div className="mx-auto max-w-3xl px-4 pb-28 pt-4 md:pt-8">
          <header className="mb-6 flex items-center justify-between">
            <a href="/" className="font-display text-2xl font-bold tracking-tight">
              <span className="text-blood">RVP</span>
              <span className="text-bone">90</span>
            </a>
            <span className="font-display text-xs uppercase tracking-widest text-zinc-500">
              90 days. no excuses.
            </span>
          </header>
          {children}
        </div>
        <NavBar />
      </body>
    </html>
  );
}
