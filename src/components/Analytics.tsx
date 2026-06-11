"use client";

import { useEffect } from "react";
import { initAnalytics } from "@/lib/analytics";

/** Initializes PostHog once on the client. Funnel events are captured
 *  from within the booking flow components via `track()`. */
export function Analytics() {
  useEffect(() => {
    initAnalytics();
  }, []);
  return null;
}
