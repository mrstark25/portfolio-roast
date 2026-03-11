import { NextRequest, NextResponse } from "next/server";

const HELIUS_KEY = process.env.HELIUS_API_KEY || "";
const GROK_KEY = process.env.GROK_API_KEY || "";

// ─── 1. Fetch wallet balances (Wallet API Beta) ───
async function getWalletBalances(wallet: string) {
  const url = `https://api.helius.xyz/v1/wallet/${wallet}/balances?api-key=${HELIUS_KEY}&showZeroBalance=false&showNative=true`;
  console.log("Calling Helius Wallet Balances...");

  const res = await fetch(url);
  if (!res.ok) {
    const errText = await res.text();
    console.error("Helius balances error:", res.status, errText);
    throw new Error(`Helius balances API error: ${res.status}`);
  }
  return res.json();
}

// ─── 2. Fetch transaction history (Enhanced Transactions API) ───
async function getTransactionHistory(wallet: string) {
  const url = `https://api-mainnet.helius-rpc.com/v0/addresses/${wallet}/transactions?api-key=${HELIUS_KEY}&limit=100`;
  console.log("Calling Helius Enhanced Transactions...");

  const res = await fetch(url);
  if (!res.ok) {
    const errText = await res.text();
    console.error("Helius transactions error:", res.status, errText);
    throw new Error(`Helius transactions API error: ${res.status}`);
  }
  return res.json();
}

// ─── 3. Process raw data into stats ───
function processWalletData(balancesData: any, transactions: any[]) {
  const balances = balancesData?.balances || [];
  const totalUsdValue = balancesData?.totalUsdValue || 0;

  // Token holdings from Wallet API
  const holdings = balances.map((token: any) => ({
    symbol: token.symbol || "UNKNOWN",
    name: token.name || "Unknown Token",
    value: token.usdValue || 0,
    balance: token.balance || 0,
    mint: token.mint || "",
    pricePerToken: token.pricePerToken || 0,
  }));

  // Transaction analysis
  let swapCount = 0;
  let transferCount = 0;
  let totalFees = 0;
  const tradesByHour = new Array(24).fill(0);
  const txTypes: Record<string, number> = {};

  for (const tx of transactions) {
    totalFees += (tx.fee || 0) / 1e9;

    const txType = tx.type || "UNKNOWN";
    txTypes[txType] = (txTypes[txType] || 0) + 1;

    if (txType === "SWAP") swapCount++;
    if (txType === "TRANSFER") transferCount++;

    if (tx.timestamp) {
      const hour = new Date(tx.timestamp * 1000).getUTCHours();
      tradesByHour[hour]++;
    }
  }

  // Memecoin detection
  const knownMajor = [
    "SOL", "WSOL", "USDC", "USDT", "MSOL", "JSOL", "BSOL",
    "RAY", "JUP", "JTO", "PYTH", "HNT", "RNDR", "W",
  ];
  const memecoinTokens = holdings.filter(
    (h: any) =>
      h.symbol &&
      !knownMajor.includes(h.symbol.toUpperCase()) &&
      h.value > 0
  );
  const memecoinValue = memecoinTokens.reduce(
    (acc: number, h: any) => acc + h.value,
    0
  );
  const memecoinPercent =
    totalUsdValue > 0
      ? Math.round((memecoinValue / totalUsdValue) * 100)
      : 0;

  const peakHour = tradesByHour.indexOf(Math.max(...tradesByHour));

  return {
    totalTokens: holdings.filter((h: any) => h.value > 0).length,
    solBalance: holdings.find((h: any) => h.symbol === "SOL")?.balance || 0,
    portfolioValue: Math.round(totalUsdValue * 100) / 100,
    totalTrades: transactions.length,
    swapCount,
    transferCount,
    totalFeesBurned: Math.round(totalFees * 1000) / 1000,
    memecoinPercent,
    topHoldings: holdings.filter((h: any) => h.value > 0).slice(0, 10),
    peakTradingHour: peakHour,
    tradesByHour,
    transactionTypes: txTypes,
  };
}

// ─── 4. Call Grok API for roast ───
async function generateRoast(stats: any, wallet: string) {
  const prompt = `You are the most UNHINGED, SAVAGE, PROFANITY-LADEN crypto portfolio roaster on the internet. Think of yourself as a fusion of a ruthless stand-up comedian, a Wall Street trader who lost everything, and a degen who's seen it all. You are inspired by "Destroy My Startup" on shipordie.club — that level of absolutely SCORCHING, NO-MERCY, PROFANITY-FILLED savagery.

YOUR STYLE:
- You curse freely and creatively. Say "shit", "fuck", "goddamn", "dipshit", "dumbass" etc. Don't hold back.
- You are HYPERBOLIC. Everything is the worst thing you've ever seen. Every bad trade is a war crime against money.
- You make it PERSONAL. Reference their ACTUAL tokens, their ACTUAL numbers. Don't be generic.
- You are FUNNY. The cruelty is the comedy. Think roast comedy — the meaner it is, the funnier it lands.
- You write in LONG, SCATHING paragraphs — not short bullet points. Each roast paragraph should be 3-5 sentences of pure devastation.
- You use creative metaphors and analogies. Compare their portfolio to absurd things.
- Despite all the savagery, there's a sliver of genuine advice buried in the chaos.

WALLET DATA for ${wallet.slice(0, 4)}...${wallet.slice(-4)}:

PORTFOLIO STATS:
- Total tokens held: ${stats.totalTokens}
- Portfolio value: ${stats.portfolioValue}
- SOL balance: ${stats.solBalance} SOL
- Total transactions (last 100): ${stats.totalTrades}
- Swaps: ${stats.swapCount}
- Transfers: ${stats.transferCount}
- Fees burned: ${stats.totalFeesBurned} SOL
- Memecoin allocation: ${stats.memecoinPercent}%
- Peak trading hour (UTC): ${stats.peakTradingHour}:00
- Transaction types: ${JSON.stringify(stats.transactionTypes)}

TOP HOLDINGS:
${stats.topHoldings
  .map(
    (h: any) =>
      `  ${h.symbol}: ${h.value.toFixed(2)} (${h.balance} tokens @ ${h.pricePerToken})`
  )
  .join("\n")}

Generate a JSON response with EXACTLY this structure (no markdown, no code blocks, just raw JSON):
{
  "degenScore": <number 0-100, higher = more degen>,
  "title": "<absolutely DEVASTATING funny title. Examples: 'The Human Liquidity Exit', 'Professional Money Incinerator', 'Crypto's Greatest Charity Case', 'Walking Tax Write-Off', 'The Bag Holder's Bag Holder', 'Solana's Biggest Donor (Involuntarily)'>",
  "roastLines": [
    "<BRUTAL roast paragraph 1 (4-6 sentences) — absolutely DESTROY their holdings. Name specific tokens. Be creative with profanity. Use metaphors. Make it hurt.>",
    "<BRUTAL roast paragraph 2 (4-6 sentences) — savage their trading behavior, timing, fees burned. Mock their peak trading hour. Roast their swap count.>",
    "<BRUTAL roast paragraph 3 (4-6 sentences) — demolish their overall 'strategy'. Compare their portfolio to something absurd. End with a devastating one-liner.>",
    "<BRUTAL roast paragraph 4 (3-4 sentences) — a 'compliment' that's actually another roast. Find the ONE thing they did right and still make it sound pathetic.>"
  ],
  "stats": {
    "totalTokens": ${stats.totalTokens},
    "portfolioValue": "${stats.portfolioValue}",
    "totalTrades": ${stats.totalTrades},
    "winRate": <estimated win rate, be brutally pessimistic>,
    "biggestWin": "<infer or make a savage joke>",
    "biggestLoss": "<infer or make a devastating joke>",
    "feesBurned": "${stats.totalFeesBurned} SOL",
    "memecoinPercent": ${stats.memecoinPercent},
    "avgHoldTime": "<estimate, make it funny>"
  },
  "advice": [
    "<genuine useful tip but delivered in a savage roast tone — like 'Seriously though, stop trading at ${stats.peakTradingHour}:00 UTC you absolute degenerate, your worst trades happen at that hour'>",
    "<another genuine tip wrapped in savagery>",
    "<final tip that's actually helpful but ends with an insult>"
  ]
}

CRITICAL RULES:
- Be absolutely RUTHLESS. This is a roast, not a feedback session. Channel shipordie.club energy.
- USE PROFANITY. Don't say "heck" or "darn". Say what you mean. Be an adult.
- Reference SPECIFIC tokens from their holdings. Generic roasts are lazy roasts.
- Each roastLine should be a FULL PARAGRAPH of 4-6 sentences, not a single line.
- The title should make someone laugh out loud just reading it.
- degenScore: 0-20 = boring boomer, 20-40 = confused normie, 40-60 = aspiring degen, 60-80 = full send degen, 80-100 = call a therapist
- Return ONLY valid JSON, nothing else. No markdown. No code blocks.`;

  console.log("Calling Groq API...");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROK_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.9,
      max_tokens: 2048,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Groq API error:", res.status, errText);
    throw new Error(`Groq API error: ${res.status}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || "";

  // Parse JSON — handle potential markdown wrapping
  const cleaned = content
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    console.error("Failed to parse Grok response:", cleaned);
    throw new Error("AI returned invalid response");
  }
}

// ─── MAIN HANDLER ───
export async function POST(req: NextRequest) {
  try {
    const { wallet } = await req.json();

    if (!wallet || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(wallet)) {
      return NextResponse.json(
        { error: "Invalid wallet address" },
        { status: 400 }
      );
    }

    console.log("=== Analyzing wallet:", wallet, "===");

    // Step 1: Fetch balances
    console.log("Step 1: Fetching wallet balances...");
    let balancesData;
    try {
      balancesData = await getWalletBalances(wallet);
      console.log(
        "✅ Balances fetched. Total USD:",
        balancesData?.totalUsdValue,
        "Tokens:",
        balancesData?.balances?.length
      );
    } catch (err) {
      console.error("❌ Balances fetch failed:", err);
      throw new Error("Failed to fetch wallet balances from Helius");
    }

    // Step 2: Fetch transactions
    console.log("Step 2: Fetching transactions...");
    let transactions;
    try {
      transactions = await getTransactionHistory(wallet);
      console.log("✅ Transactions fetched. Count:", transactions?.length);
    } catch (err) {
      console.error("❌ Transaction fetch failed:", err);
      throw new Error("Failed to fetch transactions from Helius");
    }

    // Step 3: Process stats
    console.log("Step 3: Processing stats...");
    const stats = processWalletData(balancesData, transactions);
    console.log("✅ Stats processed:", JSON.stringify(stats, null, 2));

    // Step 4: Generate roast via Grok
    console.log("Step 4: Generating roast...");
    let roast;
    try {
      roast = await generateRoast(stats, wallet);
      console.log("✅ Roast generated. Degen score:", roast?.degenScore);
    } catch (err) {
      console.error("❌ Groq API failed:", err);
      throw new Error("Failed to generate roast from AI");
    }

    console.log("=== Analysis complete ===");
    return NextResponse.json(roast);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    console.error("Analyze error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}