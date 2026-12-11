import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, useLocation, useParams } from "react-router-dom";
import { docGroups, docs, getDoc, hashRedirects, type DocBlock } from "../data/docs";

function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, index) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code key={index}>{part.slice(1, -1)}</code>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className="docs-copy"
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1200);
        });
      }}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function Block({ block }: { block: DocBlock }) {
  switch (block.type) {
    case "p":
      return (
        <p>
          <Rich text={block.text} />
        </p>
      );
    case "h2":
      return (
        <h2 id={block.id}>
          <Rich text={block.text} />
        </h2>
      );
    case "h3":
      return (
        <h3 id={block.id}>
          <Rich text={block.text} />
        </h3>
      );
    case "ul":
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>
              <Rich text={item} />
            </li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <aside className={`docs-callout ${block.tone}`}>
          <b>{block.title}</b>
          <p>
            <Rich text={block.text} />
          </p>
        </aside>
      );
    case "code":
      return (
        <div className="docs-code">
          <div className="docs-code-bar">
            <span>{block.lang}</span>
            <CopyButton value={block.code} />
          </div>
          <pre>
            <code>{block.code}</code>
          </pre>
        </div>
      );
    case "addresses":
      return (
        <div className="addr-list">
          {block.rows.map((row) => (
            <div key={row.address} className="addr-row">
              <div className="addr-copy">
                <b>{row.name}</b>
                <span>{row.note}</span>
              </div>
              <div className="addr-actions">
                <CopyButton value={row.address} />
                <a href={`https://basescan.org/address/${row.address}`} target="_blank" rel="noreferrer">
                  Basescan
                </a>
              </div>
              <code>{row.address}</code>
            </div>
          ))}
        </div>
      );
  }
}

export function Docs() {
  const { slug } = useParams();
  const { hash } = useLocation();
  const page = getDoc(slug);
  const headings = page?.blocks.filter((block) => block.type === "h2") ?? [];
  const firstHeading = headings[0];
  const [active, setActive] = useState(firstHeading && firstHeading.type === "h2" ? firstHeading.id : "");
  const [seen, setSeen] = useState(slug);

  if (seen !== slug) {
    setSeen(slug);
    setActive(firstHeading && firstHeading.type === "h2" ? firstHeading.id : "");
  }

  useEffect(() => {
    document.title = page ? `${page.title} · Docs · openFunds` : "Docs · openFunds";
  }, [page]);

  useEffect(() => {
    if (!hash || !page) return;
    const node = document.getElementById(hash.slice(1));
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [hash, page]);

  useEffect(() => {
    if (!page) return;
    const nodes = page.blocks.flatMap((block) => {
      if (block.type !== "h2") return [];
      const node = document.getElementById(block.id);
      return node ? [node] : [];
    });
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: [0, 1] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [page]);

  if (!slug) {
    const id = hash.startsWith("#") ? hash.slice(1) : "";
    return <Navigate to={`/docs/${hashRedirects[id] ?? "introduction"}`} replace />;
  }

  if (!page) return <Navigate to="/docs/introduction" replace />;

  const index = docs.findIndex((item) => item.slug === page.slug);
  const prev = docs[index - 1];
  const next = docs[index + 1];

  return (
    <div className="page docs">
      <nav className="docs-tree" aria-label="Documentation">
        {docGroups.map((group) => (
          <div key={group} className="docs-group">
            <div className="docs-group-label">{group}</div>
            {docs
              .filter((item) => item.group === group)
              .map((item) => (
                <NavLink key={item.slug} to={`/docs/${item.slug}`} end>
                  {item.title}
                </NavLink>
              ))}
          </div>
        ))}
      </nav>

      <article className="docs-article">
        <p className="docs-kicker">{page.group}</p>
        <h1>{page.title}</h1>
        <p className="docs-lead">{page.description}</p>
        <div className="docs-blocks">
          {page.blocks.map((block, blockIndex) => (
            <Block key={`${block.type}-${blockIndex}`} block={block} />
          ))}
        </div>
        <nav className="docs-turn" aria-label="Pages">
          {prev ? (
            <Link to={`/docs/${prev.slug}`}>
              <small>Previous</small>
              <b>{prev.title}</b>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className="next" to={`/docs/${next.slug}`}>
              <small>Next</small>
              <b>{next.title}</b>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>

      <aside className="docs-toc" aria-label="On this page">
        <p>On this page</p>
        {headings.map((heading) =>
          heading.type === "h2" ? (
            <Link key={heading.id} to={`/docs/${page.slug}#${heading.id}`} className={active === heading.id ? "on" : ""}>
              {heading.text}
            </Link>
          ) : null,
        )}
      </aside>
    </div>
  );
}
