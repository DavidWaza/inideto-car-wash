"use client";

import { useEffect } from "react";
import { useBooking } from "@/context/BookingContext";
import { IntroOverlay } from "./IntroOverlay";
import { TopBar } from "./TopBar";
import { Hero } from "./Hero";
import { ReturningBanner } from "./ReturningBanner";
import { ReturningBookerPanel } from "./ReturningBookerPanel";
import { BookingForm } from "./booking/BookingForm";
import { InidetoPromise } from "./InidetoPromise";
import { Footer } from "./Footer";
import { HelpModal } from "./HelpModal";
import { LegalModal } from "./LegalModal";
import { BookingLookupScreen } from "./BookingLookupScreen";
import { PaymentScreen } from "./screens/PaymentScreen";
import { PaymentPendingScreen } from "./screens/PaymentPendingScreen";
import { ReceiptScreen } from "./screens/ReceiptScreen";
import { TrackingScreen } from "./screens/TrackingScreen";
import { PostRatingScreen } from "./screens/PostRatingScreen";

/** Scroll-reveal: replaces the original IntersectionObserver `.fade-up` system. */
function useFadeUp(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const els = document.querySelectorAll<HTMLElement>(".fade-up");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("is-visible"), io.unobserve(e.target))),
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [active]);
}

export function AppShell() {
  const { screen } = useBooking();
  useFadeUp(screen === "form");

  return (
    <>
      <IntroOverlay />
      <TopBar />

      <main id="main">
        {screen === "form" && (
          <>
            <Hero />
            <div className="mx-auto w-full max-w-3xl">
              <ReturningBanner />
              <ReturningBookerPanel />
              <BookingForm />
              <InidetoPromise />
            </div>
          </>
        )}
        {screen === "lookup" && <BookingLookupScreen />}
        {screen === "payment" && <PaymentScreen />}
        {screen === "pending" && <PaymentPendingScreen />}
        {screen === "receipt" && <ReceiptScreen />}
        {screen === "tracking" && <TrackingScreen />}
        {screen === "rating" && <PostRatingScreen />}
      </main>

      <Footer />
      <HelpModal />
      <LegalModal />
    </>
  );
}
