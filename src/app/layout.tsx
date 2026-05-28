import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Tippy — PromptPay donations for streamers",
  description: "Accept PromptPay donations and show alerts on your stream.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} h-full`}>
      <body className="font-sans bg-slate-50 text-slate-900 min-h-full antialiased selection:bg-brand/10 selection:text-brand">
        {children}
      </body>
    </html>
  );
}
