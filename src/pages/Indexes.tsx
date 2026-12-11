import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useLiveIndex } from "../chain/IndexState";
import { byTvl, chains } from "../data/catalog";
import { ProductCard } from "../components/ProductCard";

export function Indexes() {
  const [params, setParams] = useSearchParams();
  const chain = params.get("chain");

  useEffect(() => {
    document.title = "Indexes · openFunds";
  }, []);

  const { status, product, error } = useLiveIndex();
  const visible = byTvl(product && (!chain || product.chain === chain) ? [product] : []);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Indexes</h1>
          <p>openIndex funds. A weighted book, a reserve sleeve, and a B20 token on the hook.</p>
        </div>
      </div>
      <div className="filters">
        <button
          type="button"
          className={!chain ? "chip on" : "chip"}
          onClick={() => setParams({})}
        >
          All chains
        </button>
        {chains.map((item) => (
          <button
            key={item.id}
            type="button"
            className={chain === item.id ? "chip on" : "chip"}
            onClick={() => setParams({ chain: item.id })}
          >
            {item.name}
          </button>
        ))}
      </div>
      {status === "loading" && !product ? (
        <div className="empty">
          <strong>Reading Base…</strong>
          <p>StocksOnBase is the live index. Pulling the vault now.</p>
        </div>
      ) : status === "error" && !product ? (
        <div className="empty">
          <strong>Could not read the vault.</strong>
          <p>{error}</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="empty">
          <strong>No index on this chain yet.</strong>
          <p>StocksOnBase is on Base.</p>
        </div>
      ) : (
        <div className="card-grid">
          {visible.map((product) => (
            <ProductCard key={product.slug} product={product} to={`/indexes/${product.slug}`} />
          ))}
        </div>
      )}
    </div>
  );
}
