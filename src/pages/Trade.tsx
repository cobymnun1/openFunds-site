import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { quoteReceive } from "../chain/readIndex";
import { useLiveIndex } from "../chain/IndexState";
import { chainById, formatNav, INDEX_SLUG } from "../data/catalog";
import { Band } from "../components/Band";
import { BrandLogo } from "../components/Brand";
import { IconSwap } from "../components/Icons";
import { Modal } from "../components/Modal";
import { useWallet } from "../components/Wallet";

export function Trade() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { openWallet } = useWallet();
  const { status, product: live, error } = useLiveIndex();
  const product = !slug || slug === INDEX_SLUG ? live : null;
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("1000");
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    document.title = product ? `Trade ${product.symbol} · openFunds` : "Trade · openFunds";
  }, [product]);

  useEffect(() => {
    if (!slug && product) navigate(`/trade/${product.slug}`, { replace: true });
  }, [slug, product, navigate]);

  const parsed = Number(amount);
  const valid = Number.isFinite(parsed) && parsed > 0;
  const receive = useMemo(() => {
    if (!product || !valid) return null;
    return quoteReceive(product, side, amount);
  }, [product, valid, side, amount]);

  if (!product) {
    return (
      <div className="page">
        <div className="empty">
          <strong>{status === "loading" ? "Reading Base…" : "This fund is not live."}</strong>
          <p>{status === "loading" ? "Pulling the StocksOnBase quote from the vault." : error}</p>
        </div>
      </div>
    );
  }

  const paySymbol = side === "buy" ? product.reserve : product.symbol;
  const receiveSymbol = side === "buy" ? product.symbol : product.reserve;
  const chain = chainById(product.chain);
  const sellBlocked = side === "sell" && !product.seeded;

  function sanitize(value: string) {
    const clean = value.replace(/[^\d.]/g, "");
    const [whole, ...rest] = clean.split(".");
    if (rest.length === 0) return whole;
    return `${whole}.${rest.join("").slice(0, 4)}`;
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Trade</h1>
          <p>Swap the reserve and the fund token at net asset value. The quote stays on this page.</p>
        </div>
      </div>
      <div className="fund-switch" role="tablist" aria-label="Choose a fund">
        <button type="button" className="fund-chip on" onClick={() => navigate(`/trade/${product.slug}`)}>
          <BrandLogo id={product.chain} size={18} />
          {product.symbol}
        </button>
      </div>
      <div className="trade-grid">
        <section className="panel swap">
          <div className="swap-box">
            <div className="swap-label">
              <span>You pay</span>
            </div>
            <div className="swap-row">
              <input
                className="swap-input"
                inputMode="decimal"
                value={amount}
                aria-label="Amount to pay"
                onChange={(event) => setAmount(sanitize(event.target.value))}
              />
              <span className="token-pill">{paySymbol}</span>
            </div>
            <div className="swap-foot">
              {sellBlocked ? "No shares have been minted yet." : "Quoted from the vault on Base."}
            </div>
          </div>
          <button
            className="flip"
            type="button"
            aria-label={side === "buy" ? "Switch to sell" : "Switch to buy"}
            onClick={() => {
              setSide((current) => (current === "buy" ? "sell" : "buy"));
              setAmount("");
            }}
          >
            <IconSwap />
          </button>
          <div className="swap-box">
            <div className="swap-label">
              <span>You receive</span>
            </div>
            <div className="swap-row">
              <div className="swap-input ghost">{receive ?? "0"}</div>
              <span className="token-pill">{receiveSymbol}</span>
            </div>
            <div className="swap-foot">
              {product.nav === null ? "NAV starts when the first shares mint." : `NAV ${formatNav(product.nav)} per share`}
            </div>
          </div>
          <ul className="quote-list">
            <li>
              <span>Fund</span>
              <b>
                {product.name} · {chain.name}
              </b>
            </li>
            <li>
              <span>Price</span>
              <b>{formatNav(product.nav)}</b>
            </li>
            <li>
              <span>Pool fee</span>
              <b>Zero · hook settles</b>
            </li>
          </ul>
          <button
            className="btn btn-primary btn-block"
            type="button"
            disabled={!valid || !receive}
            onClick={() => setPreview(true)}
          >
            {sellBlocked ? "Nothing to sell yet" : valid ? "Preview quote" : "Enter an amount"}
          </button>
        </section>
        <div className="trade-side">
          <section className="panel">
            <div className="panel-head">
              <h2>Reserve band</h2>
            </div>
            <p className="panel-copy">
              {product.name} targets {product.reserve} at {Math.round(product.reserveRatioBps / 100)}% of value.
            </p>
            {product.seeded ? (
              <Band now={product.reserveNowBps} target={product.reserveRatioBps} />
            ) : (
              <p className="panel-copy">The vault is empty, so the reserve band has not started.</p>
            )}
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>{side === "buy" ? "Buying shares" : "Selling shares"}</h2>
            </div>
            <ol className="path">
              <li>{side === "buy" ? "Reserve comes into the vault." : "Shares come back to the vault."}</li>
              <li>{side === "buy" ? "The vault mints the fund token at NAV." : "The vault burns the token and pays reserve."}</li>
              <li>If the band breaks, CoW rebalances the book.</li>
            </ol>
          </section>
        </div>
      </div>
      {preview ? (
        <Modal title="Quote preview" onClose={() => setPreview(false)}>
          <p className="modal-copy">
            {product.name} on {chain.name}. This quote is the vault’s net asset value. Nothing is signed.
          </p>
          <ul className="facts flush">
            <li>
              <span>You pay</span>
              <b>
                {amount} {paySymbol}
              </b>
            </li>
            <li>
              <span>You receive</span>
              <b>
                {receive} {receiveSymbol}
              </b>
            </li>
            <li>
              <span>NAV</span>
              <b>{formatNav(product.nav)}</b>
            </li>
            <li>
              <span>Route</span>
              <b>Hook · vault · oracle</b>
            </li>
          </ul>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setPreview(false)}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setPreview(false);
                openWallet();
              }}
            >
              Connect wallet
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
