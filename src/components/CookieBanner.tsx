import { useState, type FC } from "react";
import { analyticsEnabled, readConsent, setConsent } from "../analytics";

/**
 * Asks once whether Padlupp may use Google Analytics cookies. Accept and Reject
 * look the same; nothing is set before a choice. Only shown on the live site.
 */
export const CookieBanner: FC = () => {
  const [open, setOpen] = useState(
    () => typeof window !== "undefined" && analyticsEnabled(window.location.hostname) && readConsent(document.cookie) === null,
  );
  if (!open) return null;
  const choose = (value: "granted" | "denied") => {
    setConsent(value);
    setOpen(false);
  };
  const button =
    "min-h-10 flex-1 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue sm:flex-none";
  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-4 text-sm text-ink shadow-lg sm:left-auto sm:right-4 sm:mx-0 sm:max-w-sm"
    >
      <p>
        Can we use analytics cookies? They help us see how people find Padlupp (Google Analytics).
        Nothing is set unless you accept.{" "}
        <a href="https://app.padlupp.com/privacy" className="text-brand-blue underline">
          Privacy policy
        </a>
      </p>
      <div className="mt-3 flex gap-2 sm:justify-end">
        <button type="button" className={button} onClick={() => choose("denied")}>
          Reject
        </button>
        <button type="button" className={button} onClick={() => choose("granted")}>
          Accept
        </button>
      </div>
    </section>
  );
};
