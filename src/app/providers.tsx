"use client";

import { BookingProvider } from "@/context/BookingContext";
import { ModalProvider } from "@/context/ModalContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ModalProvider>
      <BookingProvider>{children}</BookingProvider>
    </ModalProvider>
  );
}
