import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { chains, percent, type ChainId } from "../data/catalog";
import { Band } from "../components/Band";
import { BrandLogo } from "../components/Brand";
import { IconBack } from "../components/Icons";
import { Modal } from "../components/Modal";
import { useWallet } from "../components/Wallet";

const reserves = ["USDC", "WETH"];

export function CreateFund() {
  const { openWallet } = useWallet();
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [symbolTouched, setSymbolTouched] = useState(false);
  const [chain, setChain] = useState<ChainId>("base");
  const [kind, setKind] = useState<"index" | "vault">("index");
  const [reserve, setReserve] = useState("USDC");
  const [ratio, setRatio] = useState(20);
  const [review, setReview] = useState(false);

  useEffect(() => {
    document.title = "New fund · openFunds";
  }, []);

  function onName(value: string) {
    setName(value);
    if (!symbolTouched) {
      const letters = value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase();
      setSymbol(letters);
    }
  }

  const ready = name.trim().length > 1 && symbol.trim().length > 1;
  const displayName = name.trim() || "Untitled fund";
  const displaySymbol = symbol.trim() || "SYMBOL";

  return (
    <div className="page">
      <Link to="/funds" className="back">
        <IconBack />
        Funds
      </Link>
      <div className="page-head">
        <div>
          <h1>New fund</h1>
          <p>Name it, pick a chain, and set the reserve sleeve. Deploy stays off until a wallet is connected.</p>
        </div>
      </div>
      <div className="create-grid">
        <form
          className="panel form"
          onSubmit={(event) => {
            event.preventDefault();
            if (ready) setReview(true);
          }}
        >
          <label className="field">
            <span>Name</span>
            <input className="input" value={name} placeholder="Broad market" onChange={(event) => onName(event.target.value)} />
          </label>
          <label className="field">
            <span>Symbol</span>
            <input
              className="input mono"
              value={symbol}
              placeholder="BROAD"
              onChange={(event) => {
                setSymbolTouched(true);
                setSymbol(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8));
              }}
            />
          </label>
          <div className="field">
            <span>Chain</span>
            <div className="choice-row">
              {chains.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={chain === item.id ? "choice on" : "choice"}
                  onClick={() => setChain(item.id)}
                >
                  <BrandLogo id={item.id} size={28} />
                  <b>{item.name}</b>
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <span>Kind</span>
            <div className="choice-row kinds">
              <button type="button" className={kind === "index" ? "choice on" : "choice"} onClick={() => setKind("index")}>
                <b>Index</b>
                <small>openIndex book. Weights plus a reserve.</small>
              </button>
              <button type="button" className={kind === "vault" ? "choice on" : "choice"} onClick={() => setKind("vault")}>
                <b>Custom vault</b>
                <small>Your own mint logic on the same hook.</small>
              </button>
            </div>
          </div>
          <div className="field">
            <span>Reserve</span>
            <div className="choice-row compact">
              {reserves.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={reserve === item ? "choice on" : "choice"}
                  onClick={() => setReserve(item)}
                >
                  <b>{item}</b>
                </button>
              ))}
            </div>
          </div>
          <label className="field">
            <span className="split-label">
              Reserve ratio
              <b>{ratio}%</b>
            </span>
            <input
              className="slider"
              type="range"
              min={5}
              max={50}
              value={ratio}
              style={{ ["--fill" as string]: `${((ratio - 5) / 45) * 100}%` }}
              onChange={(event) => setRatio(Number(event.target.value))}
            />
          </label>
          <button className="btn btn-primary" type="submit" disabled={!ready}>
            Review draft
          </button>
        </form>
        <aside className="preview-sticky">
          <section className="panel preview-card">
            <div className="product-top">
              <span className="chain-pill">
                <BrandLogo id={chain} size={18} />
                {chains.find((item) => item.id === chain)?.name}
              </span>
              <span className={kind === "index" ? "pill" : "pill vault"}>{kind === "index" ? "Index" : "Vault"}</span>
            </div>
            <h2>{displayName}</h2>
            <div className="sym">{displaySymbol}</div>
            <p className="summary">
              {kind === "index"
                ? `An openIndex book reserved in ${reserve}. Constituents are chosen at deploy.`
                : `A custom vault on the shared hook, reserved in ${reserve}.`}
            </p>
            <Band now={ratio * 100} target={ratio * 100} />
            <ul className="facts flush">
              <li>
                <span>Token</span>
                <b>{displaySymbol} · B20</b>
              </li>
              <li>
                <span>Reserve</span>
                <b>
                  {reserve} · {percent(ratio * 100)}
                </b>
              </li>
              <li>
                <span>Oracle</span>
                <b>One, at deploy</b>
              </li>
            </ul>
          </section>
        </aside>
      </div>
      {review ? (
        <Modal title="Review draft" onClose={() => setReview(false)}>
          <p className="modal-copy">
            {displayName} would deploy as {displaySymbol} on {chains.find((item) => item.id === chain)?.name}. This preview stops before a transaction.
          </p>
          <ul className="facts flush">
            <li>
              <span>Kind</span>
              <b>{kind === "index" ? "openIndex" : "Custom vault"}</b>
            </li>
            <li>
              <span>Reserve</span>
              <b>
                {reserve} · {ratio}%
              </b>
            </li>
            <li>
              <span>Hook</span>
              <b>Shared</b>
            </li>
            <li>
              <span>Vault and oracle</span>
              <b>One of each</b>
            </li>
          </ul>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setReview(false)}>
              Keep editing
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setReview(false);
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
