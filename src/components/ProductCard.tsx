import { Link } from "react-router-dom";
import { chainById, percent, type Product } from "../data/catalog";
import { BrandLogo } from "./Brand";
import { WeightBar } from "./Band";

export function ProductCard({ product, to }: { product: Product; to: string }) {
  const chain = chainById(product.chain);
  const tickers = product.constituents.slice(0, 5);
  const extra = product.constituents.length - tickers.length;
  const up = product.change.startsWith("+");

  return (
    <Link to={to} className="product-card">
      <div className="product-top">
        <span className="chain-pill">
          <BrandLogo id={product.chain} size={18} />
          {chain.name}
        </span>
        <span className={product.kind === "index" ? "pill" : "pill vault"}>
          {product.kind === "index" ? "Index" : "Vault"}
        </span>
      </div>
      <div>
        <h3>{product.name}</h3>
        <div className="sym">{product.symbol}</div>
      </div>
      <p className="summary">{product.summary}</p>
      <WeightBar product={product} />
      {tickers.length > 0 ? (
        <div className="tickers">
          {tickers.map((item) => (
            <span key={item.symbol} className="ticker">
              {item.symbol}
            </span>
          ))}
          {extra > 0 ? <span className="ticker">+{extra}</span> : null}
        </div>
      ) : (
        <div className="tickers">
          <span className="ticker">Custom vault</span>
          <span className="ticker">{percent(product.reserveRatioBps)} reserve</span>
        </div>
      )}
      <div className="metrics">
        <div>
          <span>Value</span>
          <b>{product.tvl}</b>
        </div>
        <div>
          <span>Reserve</span>
          <b>
            {product.reserve} · {percent(product.reserveRatioBps)}
          </b>
        </div>
        <div>
          <span>Move</span>
          <b className={up ? "up" : "down"}>{product.change}</b>
        </div>
      </div>
    </Link>
  );
}
