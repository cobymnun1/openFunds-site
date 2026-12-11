export const chains = [
  { id: "base", name: "Base", line: "Mainnet", live: true },
  { id: "ethereum", name: "Ethereum", line: "Mainnet", live: false },
  { id: "robinhood", name: "Robinhood", line: "Chain", live: false },
] as const;

export type ChainId = (typeof chains)[number]["id"];

export const builtOn = [
  {
    id: "uniswap",
    name: "Uniswap",
    line: "The v4 hook the fund trades on.",
    href: "/docs/hook",
  },
  {
    id: "cow",
    name: "CoW",
    line: "The swap the fund uses to maximize liquidity.",
    href: "/docs/auctions",
  },
  {
    id: "b20",
    name: "Base B20",
    line: "The fund token, built specifically for stocks.",
    href: "/docs/create-an-index",
  },
] as const;

export interface Constituent {
  symbol: string;
  weightBps: number;
}

export interface Product {
  slug: string;
  name: string;
  symbol: string;
  kind: "index" | "vault";
  chain: ChainId;
  reserve: string;
  reserveRatioBps: number;
  reserveNowBps: number;
  tvl: string;
  tvlNum: number;
  change: string;
  nav: number;
  summary: string;
  constituents: Constituent[];
}

export const products: Product[] = [
  {
    slug: "first-index",
    name: "First Index",
    symbol: "OI1",
    kind: "index",
    chain: "base",
    reserve: "USDC",
    reserveRatioBps: 2000,
    reserveNowBps: 2140,
    tvl: "$1.84M",
    tvlNum: 1.84,
    change: "+0.8%",
    nav: 1.024,
    summary: "ABT, CMCSA, and COST, equal weight, with a 20% reserve sleeve.",
    constituents: [
      { symbol: "ABT", weightBps: 2666 },
      { symbol: "CMCSA", weightBps: 2667 },
      { symbol: "COST", weightBps: 2667 },
    ],
  },
  {
    slug: "broad-index",
    name: "Broad Index",
    symbol: "OI2",
    kind: "index",
    chain: "base",
    reserve: "USDC",
    reserveRatioBps: 2000,
    reserveNowBps: 1910,
    tvl: "$11.40M",
    tvlNum: 11.4,
    change: "+2.4%",
    nav: 1.086,
    summary: "Fifteen names across the book, each near 5%, plus a 20% reserve.",
    constituents: [
      { symbol: "ELV", weightBps: 533 },
      { symbol: "ETN", weightBps: 533 },
      { symbol: "GE", weightBps: 533 },
      { symbol: "HON", weightBps: 533 },
      { symbol: "ICE", weightBps: 533 },
      { symbol: "INTC", weightBps: 533 },
      { symbol: "LIN", weightBps: 533 },
      { symbol: "LRCX", weightBps: 533 },
      { symbol: "MRK", weightBps: 533 },
      { symbol: "MSFT", weightBps: 533 },
      { symbol: "NFLX", weightBps: 534 },
      { symbol: "PANW", weightBps: 534 },
      { symbol: "PFE", weightBps: 534 },
      { symbol: "PGR", weightBps: 534 },
      { symbol: "PLD", weightBps: 534 },
    ],
  },
  {
    slug: "fresh-three",
    name: "Fresh Three",
    symbol: "OI3",
    kind: "index",
    chain: "base",
    reserve: "USDC",
    reserveRatioBps: 2000,
    reserveNowBps: 1680,
    tvl: "$2.26M",
    tvlNum: 2.26,
    change: "+1.1%",
    nav: 0.974,
    summary: "Visa, Walmart, and Exxon, held in equal weight.",
    constituents: [
      { symbol: "V", weightBps: 2666 },
      { symbol: "WMT", weightBps: 2667 },
      { symbol: "XOM", weightBps: 2667 },
    ],
  },
  {
    slug: "fresh-fifteen",
    name: "Fresh Fifteen",
    symbol: "OI4",
    kind: "index",
    chain: "base",
    reserve: "USDC",
    reserveRatioBps: 2000,
    reserveNowBps: 2060,
    tvl: "$6.15M",
    tvlNum: 6.15,
    change: "+3.1%",
    nav: 1.142,
    summary: "A wider book, from Apple and Nvidia through Caterpillar.",
    constituents: [
      { symbol: "AAPL", weightBps: 533 },
      { symbol: "NVDA", weightBps: 533 },
      { symbol: "AMZN", weightBps: 533 },
      { symbol: "GOOGL", weightBps: 533 },
      { symbol: "META", weightBps: 533 },
      { symbol: "TSLA", weightBps: 533 },
      { symbol: "JPM", weightBps: 533 },
      { symbol: "BAC", weightBps: 533 },
      { symbol: "KO", weightBps: 533 },
      { symbol: "AMD", weightBps: 533 },
      { symbol: "PEP", weightBps: 534 },
      { symbol: "DIS", weightBps: 534 },
      { symbol: "NKE", weightBps: 534 },
      { symbol: "IBM", weightBps: 534 },
      { symbol: "CAT", weightBps: 534 },
    ],
  },
  {
    slug: "hood-leaders",
    name: "Hood Leaders",
    symbol: "HOOD",
    kind: "index",
    chain: "robinhood",
    reserve: "USDC",
    reserveRatioBps: 2000,
    reserveNowBps: 1880,
    tvl: "$1.12M",
    tvlNum: 1.12,
    change: "+4.0%",
    nav: 1.21,
    summary: "A large-cap sleeve shaped for Robinhood Chain.",
    constituents: [
      { symbol: "AAPL", weightBps: 2400 },
      { symbol: "NVDA", weightBps: 2200 },
      { symbol: "AMZN", weightBps: 1800 },
      { symbol: "META", weightBps: 1600 },
    ],
  },
  {
    slug: "treasury-sleeve",
    name: "Treasury Sleeve",
    symbol: "TSLV",
    kind: "vault",
    chain: "ethereum",
    reserve: "USDC",
    reserveRatioBps: 4000,
    reserveNowBps: 4280,
    tvl: "$1.93M",
    tvlNum: 1.93,
    change: "+0.4%",
    nav: 1.004,
    summary: "A custom vault on the same hook. The mint logic is its own.",
    constituents: [],
  },
];

export function chainById(id: ChainId) {
  return chains.find((chain) => chain.id === id) ?? chains[0];
}

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function byTvl(list: Product[]) {
  return [...list].sort((a, b) => b.tvlNum - a.tvlNum);
}

export function percent(bps: number) {
  const value = bps / 100;
  return Number.isInteger(value) ? `${value}%` : `${value.toFixed(1)}%`;
}

export function tone(index: number, count: number) {
  const t = count <= 1 ? 0 : index / Math.max(1, count - 1);
  return `hsl(223 78% ${38 + t * 26}%)`;
}

export function formatQuote(value: number) {
  if (!Number.isFinite(value) || value === 0) return "0";
  if (value >= 100) {
    return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

export function formatNav(value: number) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })}`;
}
