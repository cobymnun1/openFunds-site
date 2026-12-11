import { useEffect } from "react";
import { Link } from "react-router-dom";
import { builtOn, chains } from "../data/catalog";
import { BrandLogo } from "../components/Brand";
import { IconArrow, IconBars, IconCube } from "../components/Icons";

const steps = [
  { n: "01", title: "Hook", body: "One Uniswap v4 hook is the market for every fund." },
  { n: "02", title: "Vault", body: "Each fund has its own vault. Assets sit there, not in the hook." },
  { n: "03", title: "Oracle", body: "Each fund has its own oracle. Swaps clear at net asset value." },
  { n: "04", title: "Token", body: "The fund token is minted and burned against the reserve." },
];

export function Home() {
  useEffect(() => {
    document.title = "openFunds";
  }, []);

  return (
    <div className="page home">
      <section className="hero">
        <div className="hero-blob" aria-hidden="true" />
        <div className="hero-copy">
          <h1>
            Build on-chain
            <br />
            managed funds
          </h1>
          <p className="lede">
            Launch, manage, and trade funds on the openFunds hook, starting with openIndex.
          </p>
          <Link to="/funds/new" className="btn btn-primary">
            Start building
            <IconArrow />
          </Link>
        </div>
        <div className="hero-stats">
          <article className="stat">
            <div className="stat-icon">
              <IconBars />
            </div>
            <div>
              <div className="stat-value">$24.7M</div>
              <div className="stat-meta">
                <span>Total TVL</span>
                <span className="delta">▲ 7.3%</span>
              </div>
            </div>
          </article>
          <article className="stat">
            <div className="stat-icon">
              <IconCube />
            </div>
            <div>
              <div className="stat-value">12.4K</div>
              <div className="stat-meta">
                <span>Funds created</span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Supported chains</h2>
        </div>
        <div className="chain-grid">
          {chains.map((chain) => (
            <Link
              key={chain.id}
              to={`/funds?chain=${chain.id}`}
              className={chain.live ? "chain-card" : "chain-card soon"}
            >
              <span className={chain.live ? "chain-flag live" : "chain-flag soon"}>
                {chain.live ? "Live" : "Coming soon"}
              </span>
              <BrandLogo id={chain.id} size={64} />
              <strong>{chain.name}</strong>
              <span className="chain-line">{chain.line}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Built on</h2>
        </div>
        <div className="built-grid">
          {builtOn.map((item) => (
            <Link key={item.id} to={item.href} className={`built-card ${item.id}`}>
              <BrandLogo id={item.id} size={52} />
              <span className="built-copy">
                <strong>{item.name}</strong>
                <span>{item.line}</span>
              </span>
              <span className="go" aria-hidden="true">
                <IconArrow />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>How a fund is put together</h2>
        </div>
        <div className="steps">
          {steps.map((step) => (
            <article key={step.n} className="step">
              <em>{step.n}</em>
              <strong>{step.title}</strong>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
