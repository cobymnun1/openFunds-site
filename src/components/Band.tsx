import { percent, tone, type Product } from "../data/catalog";

export function Band({ now, target }: { now: number; target: number }) {
  const max = Math.max(5200, now + 700, target + 700);
  const sweetLeft = ((target - 200) / max) * 100;
  const sweetWidth = (400 / max) * 100;
  const marker = (now / max) * 100;
  const inside = Math.abs(now - target) <= 200;

  return (
    <div className="band">
      <div className="band-track">
        <div className="band-sweet" style={{ left: `${sweetLeft}%`, width: `${sweetWidth}%` }} />
        <div className={`band-marker${inside ? "" : " out"}`} style={{ left: `${marker}%` }} />
      </div>
      <div className="band-label">
        <span>{inside ? "Inside the band" : "Outside the band"}</span>
        <span>
          {percent(now)} now · {percent(target)} target
        </span>
      </div>
    </div>
  );
}

export function WeightBar({ product }: { product: Product }) {
  const parts = [
    ...product.constituents.map((item, index) => ({
      key: item.symbol,
      bps: item.weightBps,
      color: tone(index, product.constituents.length),
    })),
    { key: "reserve", bps: product.reserveRatioBps, color: "#d5deea" },
  ];
  const used = parts.reduce((sum, part) => sum + part.bps, 0);
  if (used < 10000) {
    parts.push({ key: "rest", bps: 10000 - used, color: "#e7eef8" });
  }

  return (
    <div className="weight-bar" aria-hidden="true">
      {parts.map((part) => (
        <i key={part.key} style={{ width: `${part.bps / 100}%`, background: part.color }} />
      ))}
    </div>
  );
}
