import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { readStocksOnBase } from "./readIndex";
import type { Product } from "../data/catalog";

interface LiveIndex {
  status: "loading" | "ready" | "error";
  product: Product | null;
  error: string | null;
}

const IndexContext = createContext<LiveIndex>({
  status: "loading",
  product: null,
  error: null,
});

export function IndexProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LiveIndex>({ status: "loading", product: null, error: null });

  useEffect(() => {
    let stopped = false;

    async function load() {
      try {
        const product = await readStocksOnBase();
        if (!stopped) setState({ status: "ready", product, error: null });
      } catch (error) {
        if (stopped) return;
        const message = error instanceof Error ? error.message : "Could not read the vault on Base.";
        setState((current) => ({
          status: current.product ? "ready" : "error",
          product: current.product,
          error: message,
        }));
      }
    }

    void load();
    const timer = window.setInterval(() => void load(), 20_000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, []);

  return <IndexContext.Provider value={state}>{children}</IndexContext.Provider>;
}

export function useLiveIndex() {
  return useContext(IndexContext);
}
