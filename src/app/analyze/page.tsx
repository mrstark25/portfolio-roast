// "use client";

// import { useEffect, useState, useCallback, Suspense } from "react";
// import { useSearchParams, useRouter } from "next/navigation";

// interface RoastResult {
//   degenScore: number;
//   title: string;
//   roastLines: string[];
//   stats: {
//     totalTokens: number;
//     portfolioValue: string;
//     totalTrades: number;
//     winRate: number;
//     biggestWin: string;
//     biggestLoss: string;
//     feesBurned: string;
//     memecoinPercent: number;
//     avgHoldTime: string;
//   };
//   advice: string[];
//   closingHug?: string;
// }

// const LOADING_MESSAGES = [
//   "Scanning your wallet... 👀",
//   "Oh no. Oh no no no...",
//   "Jesus Christ, what am I looking at...",
//   "Counting your L's... this might take a while 📉",
//   "Who hurt you? Besides the market, I mean...",
//   "Your portfolio called. It wants a restraining order.",
//   "I've seen gas station sushi with more value than this...",
//   "Generating maximum psychological damage... 🔥",
//   "Almost done. I need a drink after seeing this.",
// ];

// function AnalyzeContent() {
//   const searchParams = useSearchParams();
//   const router = useRouter();
//   const wallet = searchParams.get("wallet") || "";

//   const [loading, setLoading] = useState(true);
//   const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0]);
//   const [result, setResult] = useState<RoastResult | null>(null);
//   const [error, setError] = useState("");
//   const [copied, setCopied] = useState(false);

//   const fetchAnalysis = useCallback(async () => {
//     if (!wallet) {
//       router.push("/");
//       return;
//     }

//     try {
//       const res = await fetch("/api/analyze", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ wallet }),
//       });

//       if (!res.ok) {
//         const data = await res.json();
//         throw new Error(data.error || "Analysis failed");
//       }

//       const data = await res.json();
//       setResult(data);
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error ? err.message : "Something went wrong";
//       setError(message);
//     } finally {
//       setLoading(false);
//     }
//   }, [wallet, router]);

//   // Rotate loading messages
//   useEffect(() => {
//     if (!loading) return;
//     let i = 0;
//     const interval = setInterval(() => {
//       i = (i + 1) % LOADING_MESSAGES.length;
//       setLoadingMsg(LOADING_MESSAGES[i]);
//     }, 2000);
//     return () => clearInterval(interval);
//   }, [loading]);

//   // Fetch on mount
//   useEffect(() => {
//     fetchAnalysis();
//   }, [fetchAnalysis]);

//   // --- LOADING STATE ---
//   if (loading) {
//     return (
//       <main className="min-h-screen bg-[#0a0a0f] text-white flex flex-col items-center justify-center px-4">
//         <div className="text-center">
//           <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-8" />
//           <p className="text-xl text-gray-300 animate-pulse">{loadingMsg}</p>
//           <p className="text-sm text-gray-600 mt-4 font-mono">
//             {wallet.slice(0, 4)}...{wallet.slice(-4)}
//           </p>
//         </div>
//       </main>
//     );
//   }

//   // --- ERROR STATE ---
//   if (error) {
//     return (
//       <main className="min-h-screen bg-[#0a0a0f] text-white flex flex-col items-center justify-center px-4">
//         <div className="text-center max-w-md">
//           <div className="text-5xl mb-4">😵</div>
//           <h2 className="text-2xl font-bold mb-2">Oops!</h2>
//           <p className="text-gray-400 mb-6">{error}</p>
//           <button
//             onClick={() => router.push("/")}
//             className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 transition-colors cursor-pointer"
//           >
//             Try Another Wallet
//           </button>
//         </div>
//       </main>
//     );
//   }

//   if (!result) return null;

//   // --- RESULTS ---
//   const scoreColor =
//     result.degenScore >= 80
//       ? "text-red-400"
//       : result.degenScore >= 50
//         ? "text-orange-400"
//         : "text-green-400";

//   const hugMessage =
//     result.closingHug ||
//     "OKAY REAL TALK — EVERY WALLET ON SOLANA LOOKS LIKE A CRIME SCENE. YOU'RE NOT ALONE, WE'RE ALL DOWN BAD. KEEP GOING.";

//   return (
//     <main className="min-h-screen bg-[#0a0a0f] text-white px-4 py-12">
//       <div className="max-w-2xl mx-auto">
//         {/* Header */}
//         <div className="text-center mb-10">
//           <p className="text-sm text-gray-500 font-mono mb-4">
//             {wallet.slice(0, 4)}...{wallet.slice(-4)}
//           </p>

//           {/* Degen Score */}
//           <div className={`text-8xl font-bold ${scoreColor} mb-2`}>
//             {result.degenScore}
//           </div>
//           <p className="text-gray-500 text-sm mb-3">DEGEN SCORE</p>
//           <div className="inline-block px-4 py-2 rounded-full bg-white/5 border border-white/10">
//             <span className="text-lg">{result.title}</span>
//           </div>
//         </div>

//         {/* Roast */}
//         <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
//           <h3 className="text-lg font-semibold mb-4 text-purple-400">
//             🔥 The Roast
//           </h3>
//           <div className="space-y-3">
//             {result.roastLines.map((line, i) => (
//               <p key={i} className="text-gray-300 leading-relaxed">
//                 {line}
//               </p>
//             ))}
//           </div>
//         </div>

//         {/* Stats Grid */}
//         <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
//           {[
//             { label: "Tokens Held", value: result.stats.totalTokens, emoji: "🪙" },
//             { label: "Portfolio Value", value: result.stats.portfolioValue, emoji: "💰" },
//             { label: "Total Trades", value: result.stats.totalTrades, emoji: "📊" },
//             { label: "Win Rate", value: `${result.stats.winRate}%`, emoji: "🎯" },
//             { label: "Biggest Win", value: result.stats.biggestWin, emoji: "🚀" },
//             { label: "Biggest Loss", value: result.stats.biggestLoss, emoji: "💀" },
//             { label: "Fees Burned", value: result.stats.feesBurned, emoji: "🔥" },
//             { label: "Memecoin %", value: `${result.stats.memecoinPercent}%`, emoji: "🐸" },
//             { label: "Avg Hold Time", value: result.stats.avgHoldTime, emoji: "⏱️" },
//           ].map((stat) => (
//             <div
//               key={stat.label}
//               className="bg-white/5 border border-white/10 rounded-xl p-4"
//             >
//               <p className="text-xs text-gray-500 mb-1">
//                 {stat.emoji} {stat.label}
//               </p>
//               <p className="text-lg font-semibold">{stat.value}</p>
//             </div>
//           ))}
//         </div>

//         {/* AI Advice */}
//         <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
//           <h3 className="text-lg font-semibold mb-4 text-green-400">
//             🧠 Actual Advice
//           </h3>
//           <div className="space-y-3">
//             {result.advice.map((tip, i) => (
//               <div key={i} className="flex gap-3">
//                 <span className="text-green-400 font-bold">{i + 1}.</span>
//                 <p className="text-gray-300">{tip}</p>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* ═══════════════════════════════════════ */}
//         {/* CLOSING SECTION — shipordie.club style  */}
//         {/* ═══════════════════════════════════════ */}

//         {/* Divider */}
//         <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mt-10 mb-10" />

//         {/* Logo */}
//         <div className="text-center">
//           <div className="text-5xl mb-6">💀🔥</div>

//           {/* Hug Message */}
//           <h2
//             className="text-xl md:text-2xl font-bold leading-snug mb-6 tracking-wide px-2"
//             style={{ fontFamily: "'Courier New', Courier, monospace" }}
//           >
//             {hugMessage.toUpperCase()}
//           </h2>

//           {/* Subtext */}
//           <p className="text-gray-400 text-base md:text-lg mb-8 max-w-md mx-auto leading-relaxed">
//             Flex your roast. Let the degens see your score.
//             Some will laugh, some will cry, all will relate.
//           </p>

//           {/* Primary CTA — Post on X */}
//           <button
//             onClick={() => {
//               const text = `I just got my Solana portfolio DESTROYED 💀🔥\n\nDegen Score: ${result.degenScore}/100\n"${result.title}"\n\nThink you can survive? Get roasted 👇\n${window.location.origin}`;
//               window.open(
//                 `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
//                 "_blank"
//               );
//             }}
//             className="w-full max-w-md mx-auto block px-8 py-5 bg-white text-black font-bold text-lg rounded-xl hover:bg-gray-200 transition-colors cursor-pointer tracking-wide"
//             style={{ fontFamily: "'Courier New', Courier, monospace" }}
//           >
//             POST YOUR L ON 𝕏 💀
//           </button>

//           {/* Secondary — Copy */}
//           <button
//             onClick={() => {
//               const shareText = `My Degen Score: ${result.degenScore}/100 — "${result.title}" 💀\n\nGet your Solana wallet roasted: ${window.location.origin}`;
//               navigator.clipboard.writeText(shareText);
//               setCopied(true);
//               setTimeout(() => setCopied(false), 2000);
//             }}
//             className="mt-3 w-full max-w-md mx-auto block px-8 py-4 bg-white/5 border border-white/10 text-gray-400 font-medium text-sm rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
//           >
//             {copied
//               ? "Copied! Now go embarrass yourself 😈"
//               : "Or copy your roast like a coward 📋"}
//           </button>

//           {/* Roast another */}
//           <button
//             onClick={() => router.push("/")}
//             className="mt-6 text-gray-500 hover:text-gray-300 transition-colors cursor-pointer text-sm underline underline-offset-4"
//           >
//             roast another victim →
//           </button>

//           {/* Footer */}
//           <div className="mt-12 mb-4">
//             <p className="text-gray-600 text-xs">
//               built by degens, for degens • not financial advice (obviously)
//             </p>
//           </div>
//         </div>
//       </div>
//     </main>
//   );
// }

// export default function AnalyzePage() {
//   return (
//     <Suspense
//       fallback={
//         <main className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center">
//           <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
//         </main>
//       }
//     >
//       <AnalyzeContent />
//     </Suspense>
//   );
// }


"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

interface RoastResult {
  degenScore: number;
  title: string;
  roastLines: string[];
  stats: {
    totalTokens: number;
    portfolioValue: string;
    totalTrades: number;
    winRate: number;
    biggestWin: string;
    biggestLoss: string;
    feesBurned: string;
    memecoinPercent: number;
    avgHoldTime: string;
  };
  advice: string[];
  closingHug?: string;
  roastId?: string;
  walletPreview?: string;
  shareUrl?: string;
}

const LOADING_MESSAGES = [
  "Scanning your wallet... 👀",
  "Oh no. Oh no no no...",
  "Jesus Christ, what am I looking at...",
  "Counting your L's... this might take a while 📉",
  "Who hurt you? Besides the market, I mean...",
  "Your portfolio called. It wants a restraining order.",
  "I've seen gas station sushi with more value than this...",
  "Generating maximum psychological damage... 🔥",
  "Almost done. I need a drink after seeing this.",
];

function AnalyzeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const wallet = searchParams.get("wallet") || "";

  const [loading, setLoading] = useState(true);
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0]);
  const [result, setResult] = useState<RoastResult | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const fetchAnalysis = useCallback(async () => {
    if (!wallet) {
      router.push("/");
      return;
    }

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Analysis failed");
      }

      const data = await res.json();
      setResult(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [wallet, router]);

  // Rotate loading messages
  useEffect(() => {
    if (!loading) return;
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % LOADING_MESSAGES.length;
      setLoadingMsg(LOADING_MESSAGES[i]);
    }, 2000);
    return () => clearInterval(interval);
  }, [loading]);

  // Fetch on mount
  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  // --- LOADING STATE ---
  if (loading) {
    return (
      <main className="min-h-screen bg-[#0a0a0f] text-white flex flex-col items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-8" />
          <p className="text-xl text-gray-300 animate-pulse">{loadingMsg}</p>
          <p className="text-sm text-gray-600 mt-4 font-mono">
            {wallet.slice(0, 4)}...{wallet.slice(-4)}
          </p>
        </div>
      </main>
    );
  }

  // --- ERROR STATE ---
  if (error) {
    return (
      <main className="min-h-screen bg-[#0a0a0f] text-white flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-4">😵</div>
          <h2 className="text-2xl font-bold mb-2">Oops!</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 transition-colors cursor-pointer"
          >
            Try Another Wallet
          </button>
        </div>
      </main>
    );
  }

  if (!result) return null;

  // --- RESULTS ---
  const scoreColor =
    result.degenScore >= 80
      ? "text-red-400"
      : result.degenScore >= 50
        ? "text-orange-400"
        : "text-green-400";

  const hugMessage =
    result.closingHug ||
    "OKAY REAL TALK — EVERY WALLET ON SOLANA LOOKS LIKE A CRIME SCENE. YOU'RE NOT ALONE, WE'RE ALL DOWN BAD. KEEP GOING.";

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white px-4 py-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-sm text-gray-500 font-mono mb-4">
            {result.walletPreview || `${wallet.slice(0, 4)}...${wallet.slice(-4)}`}
          </p>

          {/* Degen Score */}
          <div className={`text-8xl font-bold ${scoreColor} mb-2`}>
            {result.degenScore}
          </div>
          <p className="text-gray-500 text-sm mb-3">DEGEN SCORE</p>
          <div className="inline-block px-4 py-2 rounded-full bg-white/5 border border-white/10">
            <span className="text-lg">{result.title}</span>
          </div>
        </div>

        {/* Roast */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-purple-400">
            🔥 The Roast
          </h3>
          <div className="space-y-3">
            {result.roastLines.map((line, i) => (
              <p key={i} className="text-gray-300 leading-relaxed">
                {line}
              </p>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          {[
            { label: "Tokens Held", value: result.stats.totalTokens, emoji: "🪙" },
            { label: "Portfolio Value", value: String(result.stats.portfolioValue).startsWith("$") ? result.stats.portfolioValue : `${result.stats.portfolioValue}`, emoji: "💰" },
            { label: "Total Trades", value: result.stats.totalTrades, emoji: "📊" },
            { label: "Win Rate", value: `${result.stats.winRate}%`, emoji: "🎯" },
            { label: "Biggest Win", value: result.stats.biggestWin, emoji: "🚀" },
            { label: "Biggest Loss", value: result.stats.biggestLoss, emoji: "💀" },
            { label: "Fees Burned", value: result.stats.feesBurned, emoji: "🔥" },
            { label: "Memecoin %", value: `${result.stats.memecoinPercent}%`, emoji: "🐸" },
            { label: "Avg Hold Time", value: result.stats.avgHoldTime, emoji: "⏱️" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white/5 border border-white/10 rounded-xl p-4"
            >
              <p className="text-xs text-gray-500 mb-1">
                {stat.emoji} {stat.label}
              </p>
              <p className="text-lg font-semibold">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* AI Advice */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-green-400">
            🧠 Actual Advice
          </h3>
          <div className="space-y-3">
            {result.advice.map((tip, i) => (
              <div key={i} className="flex gap-3">
                <span className="text-green-400 font-bold">{i + 1}.</span>
                <p className="text-gray-300">{tip}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ═══════════════════════════════════════ */}
        {/* CLOSING SECTION — shipordie.club style  */}
        {/* ═══════════════════════════════════════ */}

        {/* Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mt-10 mb-10" />

        {/* Logo */}
        <div className="text-center">
          <div className="text-5xl mb-6">💀🔥</div>

          {/* Hug Message */}
          <h2
            className="text-xl md:text-2xl font-bold leading-snug mb-6 tracking-wide px-2"
            style={{ fontFamily: "'Courier New', Courier, monospace" }}
          >
            {hugMessage.toUpperCase()}
          </h2>

          {/* Subtext */}
          <p className="text-gray-400 text-base md:text-lg mb-8 max-w-md mx-auto leading-relaxed">
            Flex your roast. Let the degens see your score.
            Some will laugh, some will cry, all will relate.
          </p>

          {/* Primary CTA — Post on X */}
          <button
            onClick={() => {
              const shareLink = result.shareUrl
                ? `${window.location.origin}${result.shareUrl}`
                : window.location.origin;
              const text = `I just got my Solana portfolio DESTROYED 💀🔥\n\nDegen Score: ${result.degenScore}/100\n"${result.title}"\n\nThink you can survive? Get roasted 👇\n${shareLink}`;
              window.open(
                `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
                "_blank"
              );
            }}
            className="w-full max-w-md mx-auto block px-8 py-5 bg-white text-black font-bold text-lg rounded-xl hover:bg-gray-200 transition-colors cursor-pointer tracking-wide"
            style={{ fontFamily: "'Courier New', Courier, monospace" }}
          >
            POST YOUR L ON 𝕏 💀
          </button>

          {/* Secondary — Copy */}
          <button
            onClick={() => {
              const shareLink = result.shareUrl
                ? `${window.location.origin}${result.shareUrl}`
                : window.location.origin;
              const shareText = `My Degen Score: ${result.degenScore}/100 — "${result.title}" 💀\n\nSee the full roast: ${shareLink}`;
              navigator.clipboard.writeText(shareText);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="mt-3 w-full max-w-md mx-auto block px-8 py-4 bg-white/5 border border-white/10 text-gray-400 font-medium text-sm rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
          >
            {copied
              ? "Copied! Now go embarrass yourself 😈"
              : "Or copy your roast like a coward 📋"}
          </button>

          {/* Roast another */}
          <button
            onClick={() => router.push("/")}
            className="mt-6 text-gray-500 hover:text-gray-300 transition-colors cursor-pointer text-sm underline underline-offset-4"
          >
            roast another victim →
          </button>

          {/* Footer */}
          <div className="mt-12 mb-4">
            <p className="text-gray-600 text-xs">
              built by degens, for degens • not financial advice (obviously)
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
        </main>
      }
    >
      <AnalyzeContent />
    </Suspense>
  );
}