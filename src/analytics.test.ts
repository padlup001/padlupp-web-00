import { describe, expect, it } from "vitest";
import { analyticsEnabled, appLinkKind, consentCookie, readConsent } from "./analytics";

describe("analytics", () => {
  it("only runs on the live site", () => {
    expect(analyticsEnabled("padlupp.com")).toBe(true);
    expect(analyticsEnabled("www.padlupp.com")).toBe(true);
    expect(analyticsEnabled("localhost")).toBe(false);
  });

  it("reads and writes the shared choice", () => {
    expect(readConsent("")).toBeNull();
    expect(readConsent("x=1; padlupp_consent=granted")).toBe("granted");
    expect(consentCookie("denied", "padlupp.com")).toMatch(/^padlupp_consent=denied; .*Domain=\.padlupp\.com; Secure$/);
    expect(consentCookie("granted", "localhost")).not.toMatch(/Domain/);
  });

  it("recognises the sign-up and sign-in buttons", () => {
    expect(appLinkKind("https://app.padlupp.com/signup?utm_source=x")).toBe("signup");
    expect(appLinkKind("https://app.padlupp.com/signin")).toBe("signin");
    expect(appLinkKind("https://padlupp.com/#tools")).toBeNull();
    expect(appLinkKind("not a url")).toBeNull();
  });
});
