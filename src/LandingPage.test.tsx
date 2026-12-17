import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { LandingPage } from "./LandingPage";

vi.mock("gsap", () => ({ default: { registerPlugin: vi.fn() } }));
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: {} }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", vi.fn(() => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })));
  // jsdom has no IntersectionObserver; Framer Motion's scroll reveals need one.
  vi.stubGlobal("IntersectionObserver", class {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    takeRecords = vi.fn(() => []);
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function expectAuthLinks(container: HTMLElement) {
  const account = within(screen.getByRole("navigation", { name: "Account" }));
  const hero = within(container.querySelector<HTMLElement>("#hero")!);

  for (const section of [account, hero]) {
    expect(section.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "https://app.padlupp.com/signin"
    );
    expect(section.getByRole("link", { name: "Sign up" })).toHaveAttribute(
      "href",
      "https://app.padlupp.com/signup"
    );
  }

  const signUpLinks = screen.getAllByRole("link", { name: "Sign up" });
  expect(signUpLinks).toHaveLength(4);
  for (const link of signUpLinks) {
    expect(link).toHaveAttribute("href", "https://app.padlupp.com/signup");
    expect(link).not.toHaveAttribute("target");
  }
  expect(screen.getAllByRole("link", { name: "Sign in" })).toHaveLength(2);
  expect(screen.queryByRole("button", { name: /sign in|sign up/i })).not.toBeInTheDocument();
}

describe("marketing app entry points", () => {
  it.each([320, 375, 768, 1280])("links every CTA to the app at %ipx", (width) => {
    vi.stubGlobal("innerWidth", width);
    const { container } = render(<LandingPage />);

    expectAuthLinks(container);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Big goals? You're not alone"
    );
    for (const id of ["group-chats", "paddie-pods", "check-ins"]) {
      expect(container.querySelector(`#${id}`)).not.toBeNull();
    }
    expect(container).not.toHaveTextContent(/waitlist|launch\s*day|closed beta|started 1st/i);
    expect(container.querySelector("form, canvas, .countdown")).toBeNull();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
    expect(screen.getByRole("link", { name: "Terms of Use" })).toHaveAttribute("href", "/terms");
    expect(screen.getByRole("link", { name: "hello@padlupp.com" })).toHaveAttribute(
      "href",
      "mailto:hello@padlupp.com"
    );
  });

  it("closes the mobile menu before the browser follows a section link", () => {
    const { container } = render(<LandingPage />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(toggle);

    const menu = screen.getByRole("navigation", { name: "Sections (mobile)" });
    const link = within(menu).getByRole("link", { name: "Check-ins" });
    expect(link).toHaveAttribute("href", "#check-ins");
    expect(container.querySelector("#check-ins")).toBeInTheDocument();
    expect(fireEvent.click(link)).toBe(true);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(menu).not.toBeInTheDocument();
  });

  it("keeps app links when switching between desktop and mobile layouts", () => {
    vi.stubGlobal("innerWidth", 1280);
    const { container } = render(<LandingPage />);

    for (const width of [375, 1280]) {
      vi.stubGlobal("innerWidth", width);
      fireEvent(window, new Event("resize"));
      expectAuthLinks(container);
    }
  });
});

describe("campaign links", () => {
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("passes a visitor's campaign tags on to every sign-up and sign-in link", () => {
    window.history.replaceState(null, "", "/?utm_source=instagram&utm_campaign=launch&other=ignored");
    render(<LandingPage />);
    const links = screen.getAllByRole("link").filter((link) => link.getAttribute("href")?.startsWith("https://app.padlupp.com/"));
    expect(links.length).toBe(6);
    for (const link of links) {
      const url = new URL(link.getAttribute("href")!);
      expect(url.searchParams.get("utm_source")).toBe("instagram");
      expect(url.searchParams.get("utm_campaign")).toBe("launch");
      expect(url.searchParams.has("other")).toBe(false);
    }
  });
});

describe("cookie banner", () => {
  it("is not shown off the live site, and no analytics loads", () => {
    render(<LandingPage />);
    expect(screen.queryByRole("region", { name: "Cookies" })).toBeNull();
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull();
  });
});
