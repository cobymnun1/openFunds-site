import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLiveIndex } from "../chain/IndexState";
import { byTvl, chains } from "../data/catalog";
import { IconArrow } from "../components/Icons";
import { ProductCard } from "../components/ProductCard";

const kindChips = [
  { id: "index", label: "Indexes" },
  { id: "vault", label: "Vaults" },
];

export function Funds() {
  const [params, setParams] = useSearchParams();
  const chain = params.get("chain");
  const kind = params.get("kind");

  useEffect(() => {
    document.title = "Funds · openFunds";
  }, []);

  function select(next: { chain?: string; kind?: string }) {
    const following = new URLSearchParams();
    if (next.chain) following.set("chain", next.chain);
    if (next.kind) following.set("kind", next.kind);
    setParams(following);
  }

  const { status, product, error } = useLiveIndex();
  const visible = byTvl(
    (product ? [product] : []).filter((item) => {
      if (chain && item.chain !== chain) return false;
      if (kind && item.kind !== kind) return false;
      return true;
    }),
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Funds</h1>
          <p>Every fund is a vault behind the shared hook. An index is the openIndex vault.</p>
        </div>
        <Link to="/funds/new" className="btn btn-primary">
          New fund
          <IconArrow />
        </Link>
      </div>
      <div className="filters" role="tablist" aria-label="Filter funds">
        <button type="button" className={!chain && !kind ? "chip on" : "chip"} onClick={() => select({})}>
          All
        </button>
        {kindChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            className={kind === chip.id ? "chip on" : "chip"}
            onClick={() => select({ kind: chip.id })}
          >
            {chip.label}
          </button>
        ))}
        <span className="filter-gap" aria-hidden="true" />
        {chains.map((item) => (
          <button
            key={item.id}
            type="button"
            className={chain === item.id ? "chip on" : "chip"}
            onClick={() => select({ chain: item.id })}
          >
            {item.name}
          </button>
        ))}
      </div>
      {status === "loading" && !product ? (
        <div className="empty">
          <strong>Reading Base…</strong>
          <p>StocksOnBase is the live fund.</p>
        </div>
      ) : status === "error" && !product ? (
        <div className="empty">
          <strong>Could not read the vault.</strong>
          <p>{error}</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="empty">
          <strong>Nothing live on this filter.</strong>
          <p>StocksOnBase is the only fund on Base.</p>
          <button type="button" className="btn btn-ghost" onClick={() => select({})}>
            Show all funds
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {visible.map((product) => (
            <ProductCard
              key={product.slug}
              product={product}
              to={product.kind === "index" ? `/indexes/${product.slug}` : `/funds/${product.slug}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
