import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DeployPulse",
  description: "DeployPulse CI/CD Dashboard and Deploy Tracker",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <div className="flex min-h-screen flex-col">
            <div className="flex-1">{children}</div>
            <footer className="border-t border-panelBorder/40 py-8">
              <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 rounded-2xl px-6 text-xs text-white/55 transition duration-500 hover:bg-white/5 hover:text-white/80 hover:shadow-glow">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold tracking-[0.3em] text-white/70">
                    RG
                  </span>
                  <span className="text-white/60">DeployPulse © 2026</span>
                </div>
                <span className="text-white/50">Engineered by Ram Gawas</span>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
