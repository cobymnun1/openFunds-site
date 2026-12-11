import type { ReactNode } from "react";

function Stroke({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export function IconHome() {
  return (
    <Stroke>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5.2v-6.2H10.2V21H5a1 1 0 0 1-1-1z" />
    </Stroke>
  );
}

export function IconFunds() {
  return (
    <Stroke>
      <path d="M12 3.5 4.5 7.5 12 11.5l7.5-4L12 3.5z" />
      <path d="M4.5 12 12 16l7.5-4" />
      <path d="M4.5 16.5 12 20.5l7.5-4" />
    </Stroke>
  );
}

export function IconIndexes() {
  return (
    <Stroke>
      <rect x="4" y="4" width="7" height="7" rx="1.6" />
      <rect x="13" y="4" width="7" height="7" rx="1.6" />
      <rect x="4" y="13" width="7" height="7" rx="1.6" />
      <rect x="13" y="13" width="7" height="7" rx="1.6" />
    </Stroke>
  );
}

export function IconTrade() {
  return (
    <Stroke>
      <path d="M7 7h11" />
      <path d="m15 4 3 3-3 3" />
      <path d="M17 17H6" />
      <path d="m9 14-3 3 3 3" />
    </Stroke>
  );
}

export function IconDocs() {
  return (
    <Stroke>
      <path d="M6.5 4.5h8.2A2.3 2.3 0 0 1 17 6.8V19H8.8A2.3 2.3 0 0 0 6.5 21.3z" />
      <path d="M6.5 19.2A2.3 2.3 0 0 1 8.8 17H17" />
    </Stroke>
  );
}

export function IconSearch() {
  return (
    <Stroke>
      <circle cx="11" cy="11" r="6.25" />
      <path d="m16 16 4 4" />
    </Stroke>
  );
}

export function IconArrow() {
  return (
    <Stroke>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </Stroke>
  );
}

export function IconClose() {
  return (
    <Stroke>
      <path d="M6 6l12 12M18 6 6 18" />
    </Stroke>
  );
}

export function IconSwap() {
  return (
    <Stroke>
      <path d="M8 6v12" />
      <path d="m5.5 15.5 2.5 2.5 2.5-2.5" />
      <path d="M16 18V6" />
      <path d="m13.5 8.5 2.5-2.5 2.5 2.5" />
    </Stroke>
  );
}

export function IconBars() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="13" width="4.2" height="7" rx="1.3" fill="#2F6BFF" opacity="0.35" />
      <rect x="9.9" y="8.5" width="4.2" height="11.5" rx="1.3" fill="#2F6BFF" opacity="0.62" />
      <rect x="16.3" y="4" width="4.2" height="16" rx="1.3" fill="#2F6BFF" />
    </svg>
  );
}

export function IconCube() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#2F6BFF" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.2 20 7.6v8.8L12 20.8 4 16.4V7.6z" />
      <path d="M12 12.2 20 7.6M12 12.2 4 7.6M12 12.2v8.6" />
    </svg>
  );
}

export function IconBack() {
  return (
    <Stroke>
      <path d="M15 6 9 12l6 6" />
    </Stroke>
  );
}
