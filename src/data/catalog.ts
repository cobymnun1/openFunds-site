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
  address: string;
  symbol: string;
  weightBps: number;
  price: string;
  holding: string;
}

export interface QuoteInputs {
  reservePrice: bigint;
  aum: bigint;
  supply: bigint;
  reserveDecimals: number;
  shareDecimals: number;
}

export interface Product {
  slug: string;
  name: string;
  symbol: string;
  kind: "index";
  chain: ChainId;
  reserve: string;
  reserveRatioBps: number;
  reserveNowBps: number;
  tvl: string;
  tvlNum: number;
  shares: string;
  nav: number | null;
  summary: string;
  constituents: Constituent[];
  token: string;
  vault: string;
  hook: string;
  oracle: string;
  indexId: number;
  seeded: boolean;
  reservePrice: string;
  reserveHolding: string;
  quote: QuoteInputs;
}

export const INDEX_SLUG = "stocksonbase";

export function chainById(id: ChainId) {
  return chains.find((chain) => chain.id === id) ?? chains[0];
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

export function formatNav(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "—";
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })}`;
}

export function formatHolding(value: number) {
  const amount = Number.isFinite(value) ? value : 0;
  return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatUsd(value: number) {
  if (!Number.isFinite(value) || value === 0) return "$0.00";
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 2 })}M`;
  }
  if (value >= 10_000) {
    return `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  }
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
