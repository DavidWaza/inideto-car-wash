import posthog from "posthog-js";

let initialized = false;

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://app.posthog.com",
    persistence: "localStorage",
    capture_pageview: true,
    autocapture: true,
  });
  initialized = true;
}

/** Funnel event capture — mirrors the original PostHog instrumentation. */
export function track(event: string, props?: Record<string, unknown>) {
  if (typeof window === "undefined" || !initialized) return;
  try {
    posthog.capture(event, props);
  } catch {
    /* analytics must never break the booking flow */
  }
}

export function identifyByPhone(phone: string) {
  if (typeof window === "undefined" || !initialized || !phone) return;
  try {
    posthog.identify(phone.replace(/\s/g, ""));
  } catch {
    /* no-op */
  }
}
