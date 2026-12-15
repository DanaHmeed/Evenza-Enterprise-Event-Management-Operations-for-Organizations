"use client";

import { Menu } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

export default function MobileSidebar({
  label, background, children,
}: {
  label: string;
  background: string;
  children: (close: () => void) => ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  useEffect(() => {
    const desktop = matchMedia("(min-width: 64rem)");
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <div className="lg:hidden shrink-0" style={{ background }}>
      <button
        type="button"
        className="flex min-h-12 items-center gap-3 px-4 text-sm font-medium"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
      >
        <Menu size={20} /> {label}
      </button>
      <dialog
        ref={dialog}
        aria-label={label}
        className="m-0 h-dvh max-h-dvh w-64 max-w-[90vw] text-inherit backdrop:bg-black/60 [&_a]:min-h-11 [&_button]:min-h-11 [&_button]:min-w-11"
        style={{ background, marginInlineEnd: "auto" }}
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      >
        {children(close)}
      </dialog>
    </div>
  );
}
