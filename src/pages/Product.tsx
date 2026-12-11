import { useEffect } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useLiveIndex } from "../chain/IndexState";
import { chainById, formatNav, INDEX_SLUG, percent, shortAddress, tone } from "../data/catalog";
import { Band, WeightBar } from "../components/Band";
import { BrandLogo } from "../components/Brand";
import { IconArrow, IconBack } from "../components/Icons";

export function ProductPage() {
  const { slug } = useParams();
  const { pathname } = useLocation();
  const { status, product: live, error } = useLiveIndex();
  const product = slug === INDEX_SLUG ? live : null;
  const fromIndexes = pathname.startsWith("/indexes");

  useEffect(() => {
    document.title = product ? `${product.name} · openFunds` : "Fund · openFunds";
  }, [product]);

  if (!product) {
    const waiting = slug === INDEX_SLUG && status === "loading";
    return (
      <div className="page">
        <div className="empty">
          <strong>{waiting ? "Reading Base…" : "This fund is not live."}</strong>
          <p>{waiting ? "Pulling StocksOnBase from the vault." : error}</p>
          <Link to={fromIndexes ? "/indexes" : "/funds"} className="btn btn-ghost">
            Back
          </Link>
        </div>
      </div>
    );
  }

  const chain = chainById(product.chain);
  const maxBps = Math.max(product.reserveRatioBps, ...product.constituents.map((item) => item.weightBps), 1);
  const barWidth = (bps: number) => `${38 + (bps / maxBps) * 62}%`;

  return (
    <div className="page">
      <Link to={fromIndexes ? "/indexes" : "/funds"} className="back">
        <IconBack />
        {fromIndexes ? "Indexes" : "Funds"}
      </Link>
      <div className="detail-hero">
        <div>
          <div className="detail-kicker">
            <BrandLogo id={product.chain} size={20} />
            <span>
              {chain.name} · {product.kind === "index" ? "openIndex" : "Custom vault"}
            </span>
          </div>
          <h1>{product.name}</h1>
          <p className="lede tight">{product.summary}</p>
        </div>
        <Link to={`/trade/${product.slug}`} className="btn btn-primary">
          Trade
          <IconArrow />
        </Link>
      </div>
      <div className="detail-stats">
        <article className="detail-stat">
          <span>Value</span>
          <b>{product.tvl}</b>
        </article>
        <article className="detail-stat">
          <span>NAV</span>
          <b>{formatNav(product.nav)}</b>
        </article>
        <article className="detail-stat">
          <span>Reserve</span>
          <b>
            {product.reserve} · {percent(product.reserveRatioBps)}
          </b>
        </article>
        <article className="detail-stat">
          <span>Shares</span>
          <b>{product.shares}</b>
        </article>
      </div>
      <div className="split">
        <section className="panel">
          <div className="panel-head">
            <h2>{product.kind === "index" ? "Book" : "Reserve"}</h2>
          </div>
          {product.constituents.length > 0 ? (
            <div className="book">
              {product.constituents.map((item, index) => (
                <div key={item.address} className="crow">
                  <i style={{ background: tone(index, product.constituents.length) }} />
                  <b>{item.symbol}</b>
                  <span className="px">{item.price}</span>
                  <div className="crow-bar">
                    <span style={{ width: barWidth(item.weightBps) }} />
                  </div>
                  <em>{item.holding}</em>
                </div>
              ))}
              <div className="crow reserve">
                <i />
                <b>{product.reserve}</b>
                <span className="px">{product.reservePrice}</span>
                <div className="crow-bar">
                  <span style={{ width: barWidth(product.reserveRatioBps) }} />
                </div>
                <em>{product.reserveHolding}</em>
              </div>
            </div>
          ) : (
            <p className="panel-copy">
              This vault does not publish an index book. It still holds a reserve and quotes the hook at net asset value.
            </p>
          )}
          <div className="band-block">
            <WeightBar product={product} />
            {product.seeded ? (
              <Band now={product.reserveNowBps} target={product.reserveRatioBps} />
            ) : (
              <p className="panel-copy">
                The vault is empty, so the reserve band has not started. Target reserve is {percent(product.reserveRatioBps)}.
              </p>
            )}
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>Structure</h2>
          </div>
          <ul className="facts">
            <li>
              <span>Index id</span>
              <b>{product.indexId}</b>
            </li>
            <li>
              <span>Hook</span>
              <b className="addr">{shortAddress(product.hook)}</b>
            </li>
            <li>
              <span>Vault</span>
              <b className="addr">{shortAddress(product.vault)}</b>
            </li>
            <li>
              <span>Oracle</span>
              <b className="addr">{shortAddress(product.oracle)}</b>
            </li>
            <li>
              <span>Token</span>
              <b className="addr">{shortAddress(product.token)}</b>
            </li>
            <li>
              <span>Reserve</span>
              <b>
                {product.reserve} · {percent(product.reserveRatioBps)}
              </b>
            </li>
            <li>
              <span>Chain</span>
              <b>{chain.name}</b>
            </li>
          </ul>
          <p className="callout">
            {product.kind === "index"
              ? "If reserve leaves the band, the vault posts a Dutch auction on CoW."
              : "A custom vault can quote, mint, and auction its own way, as long as it speaks the hook’s interface."}
          </p>
        </section>
      </div>
    </div>
  );
}
