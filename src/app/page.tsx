"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [wallet, setWallet] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const isValidSolana = (addr: string) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr);

  const handleAnalyze = () => {
    setError("");
    if (!wallet.trim()) {
      setError("Please enter a wallet address");
      return;
    }
    if (!isValidSolana(wallet.trim())) {
      setError("Invalid Solana wallet address");
      return;
    }
    router.push(`/analyze?wallet=${wallet.trim()}`);
  };

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white flex flex-col items-center justify-center px-4">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-2xl w-full text-center">
        {/* Emoji + Title */}
        <div className="text-6xl mb-6">🔥</div>
        <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-pink-500 to-orange-400 bg-clip-text text-transparent">
          Portfolio Roast
        </h1>
        <p className="text-lg md:text-xl text-gray-400 mb-2">
          Get your crypto portfolio brutally roasted by AI
        </p>
        <p className="text-sm text-gray-500 mb-10">
          Find out your Degen Score, cringe trades, and what you should&apos;ve done instead
        </p>

        {/* Wallet Input */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            placeholder="Paste your Solana wallet address..."
            value={wallet}
            onChange={(e) => setWallet(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            className="flex-1 px-5 py-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-base"
          />
          <button
            onClick={handleAnalyze}
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 font-semibold text-base hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            Roast Me 🔥
          </button>
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        {/* Social proof */}
        <p className="text-gray-600 text-sm mt-6">
          🤡 12,847 wallets roasted so far
        </p>

        {/* Example scores */}
        <div className="flex justify-center gap-4 mt-10 flex-wrap">
          {[
            { title: "Certified Bag Holder", score: 92, emoji: "💀" },
            { title: "Paper Hands Legend", score: 67, emoji: "🧻" },
            { title: "Smart Money Cosplayer", score: 45, emoji: "🎭" },
          ].map((ex) => (
            <div
              key={ex.title}
              className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm"
            >
              <span className="mr-2">{ex.emoji}</span>
              <span className="text-gray-400">{ex.title}</span>
              <span className="ml-2 text-purple-400 font-bold">{ex.score}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}