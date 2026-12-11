import {
  createPublicClient,
  encodeAbiParameters,
  formatUnits,
  http,
  hexToBigInt,
  keccak256,
  parseAbi,
  parseUnits,
  toHex,
  type Address,
} from "viem";
import { base } from "viem/chains";
import { INDEX_SLUG, formatHolding, formatUsd, percent, type Product } from "../data/catalog";

export const VAULT = "0x3502dade862a318945a40ee93796d8548b3af324" as Address;
const RPCS = ["https://base-rpc.publicnode.com", "https://mainnet.base.org"];
const SCALE = 10n ** 36n;

const vaultAbi = parseAbi([
  "function _getAUM() view returns (uint256 AUM, (address[] tokens, uint256[] balances, uint256[] prices, address reserve, uint256 reserveBalance, uint256 reservePrice) book)",
  "function fundID() view returns (uint256)",
  "function fundToken() view returns (address)",
  "function hook() view returns (address)",
]);

const erc20Abi = parseAbi([
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
]);

function clientFor(url: string) {
  return createPublicClient({ chain: base, transport: http(url, { batch: false }) });
}

function usdFromScale(value: bigint) {
  const whole = value / SCALE;
  const frac = value % SCALE;
  const digits = frac.toString().padStart(36, "0").slice(0, 8);
  return Number(whole) + Number(digits) / 1e8;
}

function reserveRatioFromSlot(word: bigint) {
  return Number((word >> 192n) & 0xffffn);
}

function addressFromSlot(word: bigint) {
  return `0x${(word & ((1n << 160n) - 1n)).toString(16).padStart(40, "0")}` as Address;
}

function weightFromSlot(word: bigint) {
  return {
    token: addressFromSlot(word).toLowerCase(),
    weightBps: Number((word >> 160n) & 0xffffn),
  };
}

function formatAmount(value: bigint, decimals: number) {
  const text = formatUnits(value, decimals);
  const [whole, frac = ""] = text.split(".");
  const trimmed = frac.replace(/0+$/, "").slice(0, 4);
  const grouped = BigInt(whole).toLocaleString("en-US");
  return trimmed ? `${grouped}.${trimmed}` : grouped;
}

function tokenPrice(price: bigint, decimals: number) {
  if (price === 0n) return "—";
  return formatUsd(usdFromScale(price * 10n ** BigInt(decimals)));
}

export function quoteReceive(product: Product, side: "buy" | "sell", human: string) {
  if (!/^\d+(\.\d+)?$/.test(human) || Number(human) <= 0) return null;
  const { reservePrice, aum, supply, reserveDecimals, shareDecimals } = product.quote;
  if (reservePrice === 0n) return null;
  if (side === "sell" && (supply === 0n || aum === 0n)) return null;
  const payDecimals = side === "buy" ? reserveDecimals : shareDecimals;
  const receiveDecimals = side === "buy" ? shareDecimals : reserveDecimals;
  let raw: bigint;
  try {
    raw = parseUnits(human, payDecimals);
  } catch {
    return null;
  }
  if (raw === 0n) return null;
  const out =
    side === "buy"
      ? supply === 0n
        ? (raw * reservePrice) / 10n ** 18n
        : (raw * reservePrice * supply) / aum
      : (raw * aum) / supply / reservePrice;
  if (out === 0n) return "0";
  return formatAmount(out, receiveDecimals);
}

async function readFrom(url: string): Promise<Product> {
  const client = clientFor(url);
  const [aum, book] = await client.readContract({
    address: VAULT,
    abi: vaultAbi,
    functionName: "_getAUM",
  });
  const token = await client.readContract({
    address: VAULT,
    abi: vaultAbi,
    functionName: "fundToken",
  });
  const baseSlot = hexToBigInt(keccak256(encodeAbiParameters([{ type: "uint256" }], [1n])));
  const weightSlots = book.tokens.map((_, index) => baseSlot + BigInt(index) * 3n);

  const [shareMeta, reserveMeta, vaultMeta, symbols, decimals, weights, slot2Word, slot3Word] = await Promise.all([
    client.multicall({
      allowFailure: false,
      contracts: [
        { address: token, abi: erc20Abi, functionName: "name" },
        { address: token, abi: erc20Abi, functionName: "symbol" },
        { address: token, abi: erc20Abi, functionName: "totalSupply" },
        { address: token, abi: erc20Abi, functionName: "decimals" },
      ],
    }),
    client.multicall({
      allowFailure: false,
      contracts: [
        { address: book.reserve, abi: erc20Abi, functionName: "symbol" },
        { address: book.reserve, abi: erc20Abi, functionName: "decimals" },
      ],
    }),
    client.multicall({
      allowFailure: false,
      contracts: [
        { address: VAULT, abi: vaultAbi, functionName: "fundID" },
        { address: VAULT, abi: vaultAbi, functionName: "hook" },
      ],
    }),
    client.multicall({
      allowFailure: true,
      contracts: book.tokens.map((asset) => ({
        address: asset,
        abi: erc20Abi,
        functionName: "symbol" as const,
      })),
    }),
    client.multicall({
      allowFailure: true,
      contracts: book.tokens.map((asset) => ({
        address: asset,
        abi: erc20Abi,
        functionName: "decimals" as const,
      })),
    }),
    Promise.all(weightSlots.map((slot) => client.getStorageAt({ address: VAULT, slot: toHex(slot) }))),
    client.getStorageAt({ address: VAULT, slot: toHex(2) }),
    client.getStorageAt({ address: VAULT, slot: toHex(3) }),
  ]);

  const [name, symbol, supply, shareDecimals] = shareMeta;
  const [reserveSymbol, reserveDecimals] = reserveMeta;
  const [indexId, hook] = vaultMeta;
  const weightByToken = new Map(
    weights.map((word) => {
      const decoded = weightFromSlot(hexToBigInt(word ?? "0x0"));
      return [decoded.token, decoded.weightBps] as const;
    }),
  );
  const slot2 = hexToBigInt(slot2Word ?? "0x0");
  const slot3 = hexToBigInt(slot3Word ?? "0x0");
  const reserveRatioBps = reserveRatioFromSlot(slot2);
  const reserveValue = book.reserveBalance * book.reservePrice;
  const seeded = aum > 0n;
  const reserveNowBps = seeded ? Number((reserveValue * 10_000n) / aum) : 0;
  const nav = supply === 0n ? null : usdFromScale((aum * 10n ** 18n) / supply);

  const holdingLabel = (value: bigint, nowBps: number | null) =>
    `${formatHolding(usdFromScale(value))} (${nowBps === null ? "—" : percent(nowBps)})`;

  const constituents = book.tokens.map((asset, index) => {
    const symbolResult = symbols[index];
    const decimalsResult = decimals[index];
    const label = symbolResult?.status === "success" && symbolResult.result ? symbolResult.result : asset.slice(0, 6);
    const decimalsNum = decimalsResult?.status === "success" ? decimalsResult.result : 18;
    const lineValue = (book.balances[index] ?? 0n) * (book.prices[index] ?? 0n);
    const nowBps = aum === 0n ? 0 : Number((lineValue * 10_000n) / aum);
    return {
      address: asset,
      symbol: label,
      weightBps: weightByToken.get(asset.toLowerCase()) ?? 0,
      price: tokenPrice(book.prices[index] ?? 0n, decimalsNum),
      holding: holdingLabel(lineValue, nowBps),
    };
  });

  return {
    slug: INDEX_SLUG,
    name: typeof name === "string" && name ? name : "StocksOnBase",
    symbol: typeof symbol === "string" && symbol ? symbol : "STOK",
    kind: "index",
    chain: "base",
    reserve: typeof reserveSymbol === "string" && reserveSymbol ? reserveSymbol : "USDC",
    reserveRatioBps,
    reserveNowBps,
    tvl: formatUsd(usdFromScale(aum)),
    tvlNum: usdFromScale(aum),
    shares: formatAmount(supply, shareDecimals),
    nav,
    summary: `${constituents.length} stocks on Base. Target reserve is ${percent(reserveRatioBps)} ${typeof reserveSymbol === "string" ? reserveSymbol : "USDC"}.`,
    constituents,
    token,
    vault: VAULT,
    hook,
    oracle: addressFromSlot(slot3),
    indexId: Number(indexId),
    seeded,
    reservePrice: tokenPrice(book.reservePrice, reserveDecimals),
    reserveHolding: holdingLabel(reserveValue, aum === 0n ? 0 : reserveNowBps),
    quote: {
      reservePrice: book.reservePrice,
      aum,
      supply,
      reserveDecimals,
      shareDecimals,
    },
  };
}

export async function readStocksOnBase() {
  for (const url of RPCS) {
    try {
      return await readFrom(url);
    } catch {
      // try the next Base RPC
    }
  }
  throw new Error("Base did not answer. The vault read will try again shortly.");
}
