export const SYMBOLS = [
  "AAPL",
  "MSFT",
  "NVDA",
  "TSLA",
  "AMZN",
  "GOOGL",
  "META",
  "AMD",
  "NFLX",
  "SPY",
  "BTC-USD",
  "ETH-USD",
  "EURUSD",
  "USDJPY",
  "XAUUSD",
  "OIL",
];

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeInitialMarket() {
  const now = Date.now();
  const market = {};
  SYMBOLS.forEach((s, i) => {
    const base = s.includes("BTC")
      ? 42000
      : s.includes("ETH")
      ? 2200
      : s.includes("XAU")
      ? 2050
      : s.includes("OIL")
      ? 78
      : s.includes("EUR")
      ? 1.09
      : s.includes("USDJ")
      ? 144
      : 80 + i * 12;
    const vol = 0.004 + (i % 5) * 0.0015;
    market[s] = {
      symbol: s,
      price: base,
      open: base,
      high: base,
      low: base,
      vol,
      last: base,
      chg: 0,
      chgPct: 0,
      ts: now,
      series: Array.from({ length: 80 }).map((_, k) => ({
        t: now - (80 - k) * 60_000,
        v: base + rand(-base * 0.01, base * 0.01),
      })),
    };
  });
  return market;
}

export function stepMarket(market) {
  const now = Date.now();
  const next = {};
  Object.values(market).forEach((m) => {
    const drift = rand(-1, 1) * m.vol;
    const shock = rand(-1, 1) * m.vol * 2.2;
    const pct = drift + shock;
    const newPrice = clamp(m.price * (1 + pct), m.price * 0.85, m.price * 1.15);

    const high = Math.max(m.high, newPrice);
    const low = Math.min(m.low, newPrice);
    const chg = newPrice - m.open;
    const chgPct = (chg / m.open) * 100;

    const series = [...m.series, { t: now, v: newPrice }];
    while (series.length > 90) series.shift();

    next[m.symbol] = {
      ...m,
      price: newPrice,
      high,
      low,
      last: m.price,
      chg,
      chgPct,
      ts: now,
      series,
    };
  });
  return next;
}

export function makeNews(symbol) {
  const verbs = [
    "surges",
    "slides",
    "breaks out",
    "retraces",
    "holds support",
    "tests resistance",
    "prints new high",
    "prints new low",
  ];
  const reasons = [
    "on strong volume and flows",
    "after macro headline shock",
    "as volatility spikes",
    "as AI sentiment turns bullish",
    "after earnings guidance",
    "as risk-on returns",
    "amid sector rotation",
    "after whale-sized options sweep",
  ];
  const v = verbs[Math.floor(Math.random() * verbs.length)];
  const r = reasons[Math.floor(Math.random() * reasons.length)];
  return {
    id: crypto.randomUUID(),
    ts: Date.now(),
    symbol,
    title: `${symbol} ${v} ${r}`,
    source: ["TraderWire", "PulseFeed", "QuantDesk", "MacroNow"][
      Math.floor(Math.random() * 4)
    ],
    sentiment: ["Bullish", "Neutral", "Bearish"][Math.floor(Math.random() * 3)],
  };
}
