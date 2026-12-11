import { createContext, useContext, useState, type ReactNode } from "react";
import { BrandLogo } from "./Brand";
import { Modal } from "./Modal";

interface WalletContextValue {
  openWallet: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function useWallet() {
  const value = useContext(WalletContext);
  if (!value) throw new Error("useWallet must be used inside WalletProvider");
  return value;
}

const wallets = [
  { id: "metamask", name: "MetaMask", hint: "Browser" },
  { id: "coinbase", name: "Coinbase Wallet", hint: "Browser" },
  { id: "walletconnect", name: "WalletConnect", hint: "Mobile" },
  { id: "robinhood", name: "Robinhood Wallet", hint: "Robinhood Chain" },
];

function WalletGlyph({ id }: { id: string }) {
  if (id === "robinhood") return <BrandLogo id="robinhood" size={28} />;
  if (id === "coinbase") return <BrandLogo id="base" size={28} />;
  if (id === "metamask") {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="#F6851B" />
        <path d="M8 8.2 14.2 6l6 2.4-1.2 6.2L14.2 20 9.2 14.4z" fill="#E2761B" />
        <path d="M14.2 6 8 8.2l1.6 4.8 4.6-1.2z" fill="#F6851B" />
        <path d="m20.2 8.4-6 2.2 4.8 1.2z" fill="#CD6116" />
        <path d="M8 8.2 14.2 14l-4.6-1z" fill="#E4751F" />
        <path d="m14.2 14 4.8-2.2L14.2 20z" fill="#233447" />
        <path d="M9.6 13 14.2 20 8 8.2z" fill="#763D16" />
      </svg>
    );
  }
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <rect width="28" height="28" rx="8" fill="#3B99FC" />
      <path d="M8 14.2c2.2-4.2 5.4-6.4 9.6-6.6-1.8 2.4-2.6 4.6-2.4 6.6 2.4-.2 4.4.6 6 2.4-3.6 1.6-6.6 1.4-9 .2-1.6 2.2-2.2 4.4-1.6 6.6-2.6-2.2-3.8-5-3.6-8.2z" fill="white" />
    </svg>
  );
}

function WalletModal({ onClose }: { onClose: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = wallets.find((wallet) => wallet.id === picked);

  return (
    <Modal title="Connect wallet" onClose={onClose}>
      <p className="modal-copy">Pick a wallet to preview the sheet. Nothing is requested from a provider.</p>
      <div className="wallet-list">
        {wallets.map((wallet) => (
          <button
            key={wallet.id}
            type="button"
            className={picked === wallet.id ? "wallet-row on" : "wallet-row"}
            onClick={() => setPicked(wallet.id)}
          >
            <WalletGlyph id={wallet.id} />
            <span>
              <b>{wallet.name}</b>
              <small>{wallet.hint}</small>
            </span>
          </button>
        ))}
      </div>
      <p className="modal-note">
        {chosen
          ? `${chosen.name} stays disconnected in this preview.`
          : "Wallet connection arrives in a later pass."}
      </p>
    </Modal>
  );
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <WalletContext.Provider value={{ openWallet: () => setOpen(true) }}>
      {children}
      {open ? <WalletModal onClose={() => setOpen(false)} /> : null}
    </WalletContext.Provider>
  );
}
