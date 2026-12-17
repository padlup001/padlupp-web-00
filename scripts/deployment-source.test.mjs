// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { verifyDeploymentSource } from "./verify-deployment-source.mjs";

const source = JSON.parse(readFileSync(new URL("../deployment-source.json", import.meta.url), "utf8"));
const commit = "a".repeat(40);
const fetchCommand = "fetch --no-tags padlupp refs/heads/main:refs/remotes/padlupp/main";

function fixture(overrides = {}) {
  const calls = [];
  const responses = {
    "status --porcelain": "",
    "branch --show-current": "main",
    "remote get-url padlupp": "https://github.com/padlup001/padlupp-web-00.git",
    [fetchCommand]: "",
    "rev-parse HEAD": commit,
    "rev-parse refs/remotes/padlupp/main": commit,
    ...overrides,
  };
  return {
    calls,
    runGit(args) {
      const key = args.join(" ");
      calls.push(key);
      if (!Object.hasOwn(responses, key)) throw new Error(`Unexpected Git command: ${key}`);
      if (responses[key] instanceof Error) throw responses[key];
      return responses[key];
    },
  };
}

describe("marketing deployment source", () => {
  it("pins the canonical marketing main branch", () => {
    expect(source).toEqual({
      remote: "padlupp",
      repository: "https://github.com/padlup001/padlupp-web-00.git",
      branch: "main",
    });
  });

  it("fetches the canonical branch before accepting its exact commit", () => {
    const git = fixture();
    expect(verifyDeploymentSource({ source, runGit: git.runGit })).toEqual({ ...source, commit });
    expect(git.calls).toEqual([
      "status --porcelain",
      "branch --show-current",
      "remote get-url padlupp",
      fetchCommand,
      "rev-parse HEAD",
      "rev-parse refs/remotes/padlupp/main",
    ]);
  });

  it.each([" M src/LandingPage.tsx", "M  package.json", "?? secret.env"])(
    "blocks modified, staged or untracked files: %s", (status) => {
      const git = fixture({ "status --porcelain": status });
      expect(() => verifyDeploymentSource({ source, runGit: git.runGit })).toThrow(/clean Git working tree/);
      expect(git.calls).toEqual(["status --porcelain"]);
    },
  );

  it.each(["feature", ""])("blocks a different branch or detached checkout: %s", (branch) => {
    const git = fixture({ "branch --show-current": branch });
    expect(() => verifyDeploymentSource({ source, runGit: git.runGit })).toThrow(/require the main branch/);
    expect(git.calls).not.toContain(fetchCommand);
  });

  it.each([
    "https://github.com/pkaylabs/padlupp-web-00.git",
    "https://github.com/padlup001/padlupp.git",
  ])("blocks a mirror or another project's remote: %s", (repository) => {
    const git = fixture({ "remote get-url padlupp": repository });
    expect(() => verifyDeploymentSource({ source, runGit: git.runGit })).toThrow(/must point to/);
    expect(git.calls).not.toContain(fetchCommand);
  });

  it("fails closed if the canonical remote is missing", () => {
    const git = fixture({ "remote get-url padlupp": new Error("No such remote") });
    expect(() => verifyDeploymentSource({ source, runGit: git.runGit })).toThrow("No such remote");
    expect(git.calls).not.toContain(fetchCommand);
  });

  it("blocks stale, ahead or diverged local commits", () => {
    const git = fixture({ "rev-parse refs/remotes/padlupp/main": "b".repeat(40) });
    expect(() => verifyDeploymentSource({ source, runGit: git.runGit })).toThrow(
      /HEAD must match the latest padlupp\/main/,
    );
  });

  it("never trusts a cached remote ref after a fetch failure", () => {
    const git = fixture({ [fetchCommand]: new Error("Fetch failed") });
    expect(() => verifyDeploymentSource({ source, runGit: git.runGit })).toThrow("Fetch failed");
    expect(git.calls.some((call) => call.startsWith("rev-parse"))).toBe(false);
  });

  it.each([
    { ...source, remote: "--all" },
    { ...source, remote: "" },
    { ...source, branch: "--help" },
    { ...source, branch: "main with spaces" },
    { ...source, repository: "" },
    { ...source, repository: null },
  ])("rejects invalid configuration before running Git: %j", (invalid) => {
    const git = fixture();
    expect(() => verifyDeploymentSource({ source: invalid, runGit: git.runGit })).toThrow(
      /Invalid deployment-source/,
    );
    expect(git.calls).toEqual([]);
  });
});
