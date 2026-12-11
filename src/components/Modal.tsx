import { useEffect, useRef, type ReactNode } from "react";
import { IconClose } from "./Icons";

let locks = 0;

function lockScroll() {
  locks += 1;
  document.body.style.overflow = "hidden";
  return () => {
    locks -= 1;
    if (locks <= 0) {
      locks = 0;
      document.body.style.overflow = "";
    }
  };
}

export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const unlock = lockScroll();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") closeRef.current();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  }, []);

  return (
    <div className="backdrop" onMouseDown={() => closeRef.current()}>
      <div
        className={wide ? "modal wide" : "modal"}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" type="button" onClick={() => closeRef.current()} aria-label="Close">
            <IconClose />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
