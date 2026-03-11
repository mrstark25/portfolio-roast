import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Portfolio Roast 🔥 | Get Your Crypto Portfolio Roasted by AI",
  description:
    "Paste your Solana wallet and get brutally roasted. Find out your Degen Score, cringe trades, and what you should've done instead.",
  openGraph: {
    title: "Portfolio Roast 🔥",
    description: "Get your crypto portfolio brutally roasted by AI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio Roast 🔥",
    description: "Get your crypto portfolio brutally roasted by AI",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}