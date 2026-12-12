/**
 * Google Analytics 4, loaded only after someone accepts analytics cookies.
 * Shares the `padlupp_consent` cookie on .padlupp.com with the web app
 * (app.padlupp.com), so one choice covers both sites, and reports to the same
 * GA4 property. Nothing loads off the live site (localhost, tests).
 */

export const CONSENT_COOKIE = "padlupp_consent";
export const MEASUREMENT_ID = "G-5D95FX4QSR";
export type Consent = "granted" | "denied";
const LIVE_HOSTS = ["padlupp.com", "www.padlupp.com"];
const SIX_MONTHS = 60 * 60 * 24 * 182;

export function analyticsEnabled(hostname: string): boolean {
  return LIVE_HOSTS.includes(hostname);
}

export function readConsent(cookies: string): Consent | null {
  for (const part of cookies.split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === CONSENT_COOKIE && (value === "granted" || value === "denied")) return value;
  }
  return null;
}

export function consentCookie(value: Consent, hostname: string): string {
  const shared = hostname === "padlupp.com" || hostname.endsWith(".padlupp.com");
  return `${CONSENT_COOKIE}=${value}; Path=/; Max-Age=${SIX_MONTHS}; SameSite=Lax${shared ? "; Domain=.padlupp.com; Secure" : ""}`;
}

/** "signup" / "signin" for a link into the web app, otherwise null. */
export function appLinkKind(href: string): "signup" | "signin" | null {
  try {
    const url = new URL(href);
    if (url.hostname !== "app.padlupp.com") return null;
    if (url.pathname.startsWith("/signup")) return "signup";
    if (url.pathname.startsWith("/signin")) return "signin";
    return null;
  } catch {
    return null;
  }
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let started = false;

/** Starts Google Analytics if the visitor has accepted. Safe to call repeatedly. */
export function startAnalytics(): void {
  if (started || typeof window === "undefined") return;
  if (!analyticsEnabled(window.location.hostname) || readConsent(document.cookie) !== "granted") return;
  started = true;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", MEASUREMENT_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(script);
  // Count clicks on the Sign up / Sign in buttons (the funnel's first step).
  document.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest?.("a");
    const kind = link ? appLinkKind(link.href) : null;
    if (kind) window.gtag!("event", kind === "signup" ? "sign_up_click" : "sign_in_click", { link_text: link!.textContent?.trim().slice(0, 50) ?? "" });
  });
}

export function setConsent(value: Consent): void {
  document.cookie = consentCookie(value, window.location.hostname);
  if (value === "granted") startAnalytics();
}
