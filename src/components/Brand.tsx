export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" rx="11" fill="#2F6BFF" />
      <rect x="8" y="13" width="16" height="12" rx="3" fill="#fff" opacity="0.38" />
      <rect x="12" y="9" width="16" height="12" rx="3" fill="#fff" />
    </svg>
  );
}

export function BaseMark({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 1280 1280" aria-hidden="true">
      <path
        fill="#0000FF"
        d="M0,101.12c0-34.64,0-51.95,6.53-65.28,6.25-12.76,16.56-23.07,29.32-29.32C49.17,0,66.48,0,101.12,0h1077.76c34.63,0,51.96,0,65.28,6.53,12.75,6.25,23.06,16.56,29.32,29.32,6.52,13.32,6.52,30.64,6.52,65.28v1077.76c0,34.63,0,51.96-6.52,65.28-6.26,12.75-16.57,23.06-29.32,29.32-13.32,6.52-30.65,6.52-65.28,6.52H101.12c-34.64,0-51.95,0-65.28-6.52-12.76-6.26-23.07-16.57-29.32-29.32-6.53-13.32-6.53-30.65-6.53-65.28V101.12Z"
      />
    </svg>
  );
}

export function EthereumMark({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path fill="#8A92B2" d="M16 1 6.2 16.3 16 21.4V1Z" />
      <path fill="#627EEA" d="M16 1v20.4l9.8-5.1L16 1Z" />
      <path fill="#8A92B2" d="M16 23.1 6.2 18 16 31V23.1Z" />
      <path fill="#627EEA" d="M16 31V23.1l9.8-5.1L16 31Z" />
      <path fill="#C1CCF5" d="m16 21.4 9.8-5.1L16 12.2v9.2Z" />
      <path fill="#8A92B2" d="M6.2 16.3 16 21.4V12.2L6.2 16.3Z" />
    </svg>
  );
}

export function B20Mark({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="#0000FF" />
      <circle cx="32" cy="32" r="24.5" fill="none" stroke="#fff" strokeWidth="1.7" opacity="0.92" />
      <text
        x="32"
        y="37.5"
        textAnchor="middle"
        fill="#fff"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="14"
        fontWeight="800"
      >
        B20
      </text>
    </svg>
  );
}

const files: Record<string, string> = {
  base: "/brands/base.png",
  ethereum: "/brands/ethereum.png",
  robinhood: "/brands/robinhood.png",
  uniswap: "/brands/uniswap.png",
  cow: "/brands/cow.png",
};

export function BrandLogo({ id, size = 56 }: { id: string; size?: number }) {
  if (id === "base") return <BaseMark size={size} />;
  if (id === "ethereum") return <EthereumMark size={size} />;
  if (id === "b20") return <B20Mark size={size} />;

  return (
    <img
      className={id === "robinhood" ? "logo squircle" : "logo"}
      src={files[id]}
      alt=""
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size }}
    />
  );
}
