import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { chainById, formatNav, formatQuote, getProduct, products } from "../data/catalog";
import { Band } from "../components/Band";
import { BrandLogo } from "../components/Brand";
import { IconSwap } from "../components/Icons";
import { Modal } from "../components/Modal";
import { useWallet } from "../components/Wallet";

export function Trade() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { openWallet } = useWallet();
  const product = getProduct(slug ?? "") ?? products[1] ?? products[0];
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("1000");
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    document.title = `Trade ${product.symbol} · openFunds`;
  }, [product.symbol]);

  useEffect(() => {
    if (!slug) navigate(`/trade/${product.slug}`, { replace: true });
  }, [slug, product.slug, navigate]);

  const parsed = Number(amount);
  const valid = Number.isFinite(parsed) && parsed > 0;
  const receive = useMemo(() => {
    if (!valid) return 0;
    return side === "buy" ? parsed / product.nav : parsed * product.nav;
  }, [valid, parsed, side, product.nav]);

  const paySymbol = side === "buy" ? product.reserve : product.symbol;
  const receiveSymbol = side === "buy" ? product.symbol : product.reserve;
  const balance = side === "buy" ? 25000 : 1200;
  const chain = chainById(product.chain);

  function sanitize(value: string) {
    const clean = value.replace(/[^\d.]/g, "");
    const [whole, ...rest] = clean.split(".");
    if (rest.length === 0) return whole;
    return `${whole}.${rest.join("").slice(0, 4)}`;
  }

  function setPortion(portion: number) {
    const next = Math.round(balance * portion * 100) / 100;
    setAmount(String(next));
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
        {products.map((item) => (
          <button
            key={item.slug}
            type="button"
            className={item.slug === product.slug ? "fund-chip on" : "fund-chip"}
            onClick={() => navigate(`/trade/${item.slug}`)}
          >
            <BrandLogo id={item.chain} size={18} />
            {item.symbol}
          </button>
        ))}
      </div>
      <div className="trade-grid">
        <section className="panel swap">
          <div className="swap-box">
            <div className="swap-label">
              <span>You pay</span>
              <div className="portions">
                <button type="button" onClick={() => setPortion(0.25)}>25%</button>
                <button type="button" onClick={() => setPortion(0.5)}>50%</button>
                <button type="button" onClick={() => setPortion(1)}>Max</button>
              </div>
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
            <div className="swap-foot">Balance {balance.toLocaleString("en-US")}</div>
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
              <div className="swap-input ghost">{valid ? formatQuote(receive) : "0"}</div>
              <span className="token-pill">{receiveSymbol}</span>
            </div>
            <div className="swap-foot">NAV {formatNav(product.nav)} per share</div>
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
          <button className="btn btn-primary btn-block" type="button" disabled={!valid} onClick={() => setPreview(true)}>
            {valid ? "Preview quote" : "Enter an amount"}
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
            <Band now={product.reserveNowBps} target={product.reserveRatioBps} />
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
            {product.name} on {chain.name}. This quote is local. Nothing is signed.
          </p>
          <ul className="facts flush">
            <li>
              <span>You pay</span>
              <b>
                {formatQuote(parsed)} {paySymbol}
              </b>
            </li>
            <li>
              <span>You receive</span>
              <b>
                {formatQuote(receive)} {receiveSymbol}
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
