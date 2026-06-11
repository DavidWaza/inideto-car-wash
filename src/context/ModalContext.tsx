"use client";

import { createContext, useCallback, useContext, useState } from "react";

type LegalType = "privacy" | "terms" | null;

interface ModalContextValue {
  legal: LegalType;
  helpOpen: boolean;
  openLegal: (t: "privacy" | "terms") => void;
  closeLegal: () => void;
  openHelp: () => void;
  closeHelp: () => void;
}

const Ctx = createContext<ModalContextValue | null>(null);

export function useModals() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useModals must be used within ModalProvider");
  return v;
}

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [legal, setLegal] = useState<LegalType>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const openLegal = useCallback((t: "privacy" | "terms") => setLegal(t), []);
  const closeLegal = useCallback(() => setLegal(null), []);
  const openHelp = useCallback(() => setHelpOpen(true), []);
  const closeHelp = useCallback(() => setHelpOpen(false), []);
  return (
    <Ctx.Provider value={{ legal, helpOpen, openLegal, closeLegal, openHelp, closeHelp }}>
      {children}
    </Ctx.Provider>
  );
}
