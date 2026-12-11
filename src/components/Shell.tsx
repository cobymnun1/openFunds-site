import { useEffect, useRef, useState, type ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useLiveIndex } from "../chain/IndexState";
import { chainById } from "../data/catalog";
import { searchDocs } from "../data/docs";
import { BrandLogo, LogoMark } from "./Brand";
import { IconArrow, IconDocs, IconFunds, IconHome, IconIndexes, IconSearch, IconTrade } from "./Icons";
import { useWallet } from "./Wallet";

const nav = [
  { to: "/", label: "Home", icon: IconHome, end: true },
  { to: "/funds", label: "Funds", icon: IconFunds, end: false },
  { to: "/indexes", label: "Indexes", icon: IconIndexes, end: false },
  { to: "/trade", label: "Trade", icon: IconTrade, end: false },
  { to: "/docs", label: "Docs", icon: IconDocs, end: false },
];

const jumps = [
  { to: "/", label: "Home", hint: "Overview" },
  { to: "/funds", label: "Funds", hint: "Vaults on the hook" },
  { to: "/indexes", label: "Indexes", hint: "openIndex books" },
  { to: "/trade", label: "Trade", hint: "Quote at net asset value" },
  { to: "/docs", label: "Docs", hint: "Hook, vault, oracle" },
];

export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { openWallet } = useWallet();
  const { product } = useLiveIndex();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState(pathname);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  if (path !== pathname) {
    setPath(pathname);
    setQuery("");
    setOpen(false);
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
      if (event.key === "/" && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onDown(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const q = query.trim().toLowerCase();
  const fundHits =
    q && product
      ? [product].filter((item) =>
          [item.name, item.symbol, item.summary, item.reserve, ...item.constituents.map((part) => part.symbol)]
            .join(" ")
            .toLowerCase()
            .includes(q),
        )
      : [];
  const docHits = q ? searchDocs(q) : [];

  function go(to: string) {
    setOpen(false);
    setQuery("");
    navigate(to);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <NavLink to="/" className="brand" end>
          <LogoMark />
          <span className="brand-name">openFunds</span>
        </NavLink>
        <nav className="side-nav" aria-label="Primary">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="promo">
          <h2>Build the next fund.</h2>
          <p>One vault, one oracle, and a token on a reserve curve.</p>
          <NavLink to="/funds/new" className="btn btn-primary btn-block">
            Get started
            <IconArrow />
          </NavLink>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="topbar-inner">
            <NavLink to="/" className="mobile-brand" end>
              <LogoMark size={32} />
              <span>openFunds</span>
            </NavLink>
            <div className="search" ref={wrapRef}>
              <IconSearch />
              <input
                ref={inputRef}
                value={query}
                placeholder="Search funds, indexes, or docs..."
                aria-label="Search funds, indexes, or docs"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setOpen(true);
                }}
                onFocus={() => setOpen(true)}
              />
              {query ? null : <kbd>/</kbd>}
              {open ? (
                <div className="search-pop">
                  {!q ? (
                    <>
                      <div className="search-label">Jump to</div>
                      {jumps.map((item) => (
                        <button key={item.to} type="button" className="search-item" onClick={() => go(item.to)}>
                          <span>
                            <b>{item.label}</b>
                            <small>{item.hint}</small>
                          </span>
                        </button>
                      ))}
                    </>
                  ) : null}
                  {q && fundHits.length === 0 && docHits.length === 0 ? (
                    <div className="search-empty">Nothing matches “{query.trim()}”.</div>
                  ) : null}
                  {fundHits.length > 0 ? (
                    <>
                      <div className="search-label">Funds</div>
                      {fundHits.map((product) => (
                        <button
                          key={product.slug}
                          type="button"
                          className="search-item"
                          onClick={() => go(product.kind === "index" ? `/indexes/${product.slug}` : `/funds/${product.slug}`)}
                        >
                          <BrandLogo id={product.chain} size={22} />
                          <span>
                            <b>{product.name}</b>
                            <small>
                              {product.symbol} · {chainById(product.chain).name}
                            </small>
                          </span>
                        </button>
                      ))}
                    </>
                  ) : null}
                  {docHits.length > 0 ? (
                    <>
                      <div className="search-label">Docs</div>
                      {docHits.map((hit) => (
                        <button
                          key={`${hit.slug}#${hit.hash}`}
                          type="button"
                          className="search-item"
                          onClick={() => go(`/docs/${hit.slug}${hit.hash ? `#${hit.hash}` : ""}`)}
                        >
                          <span>
                            <b>{hit.title}</b>
                            <small>{hit.hint}</small>
                          </span>
                        </button>
                      ))}
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
            <button className="btn btn-primary btn-connect" type="button" onClick={openWallet}>
              Connect wallet
            </button>
          </div>
        </header>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
