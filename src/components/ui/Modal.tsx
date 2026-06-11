"use client";

import { useEffect, useRef } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: number;
}

/** Accessible modal: role=dialog, Escape to close, click-outside, focus on open,
 *  and scroll lock while open. */
export function Modal({ open, onClose, title, children, maxWidth = 600 }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-ink/70 p-0 sm:items-center sm:p-5"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ animation: "fadeSlide 0.2s ease" }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-paper outline-none sm:rounded-3xl"
        style={{ maxWidth }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black/8 bg-paper px-6 py-4">
          <h2 className="type-h3">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-[18px] hover:bg-black/10">×</button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
