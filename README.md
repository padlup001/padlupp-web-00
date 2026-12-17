# Padlupp Marketing Website

React, TypeScript and Vite marketing site for Padlupp. Public Sign In and Sign Up
links navigate to `https://app.padlupp.com/signin` and
`https://app.padlupp.com/signup`. Deployment changes do not change this UI.

## Local Development

Use Node.js 22 and the committed npm lockfile. Do not use Yarn for this repo.

```sh
npm ci
npm run dev
npm test -- --run
npm run build
```

`npm run build` is an ordinary local production-mode build; it does not deploy.

## Canonical Release Source

`deployment-source.json` pins production releases to:

- Remote: `padlupp`
- Repository: `https://github.com/padlup001/padlupp-web-00.git`
- Branch: `main`

```sh
npm run verify:deployment-source
npm run release:build
```

The preflight requires a clean working tree (including no staged or untracked
files), the `main` branch, and the exact canonical URL on the `padlupp` remote.
It fetches canonical `main` and requires `HEAD` to match that remote commit.
Missing remotes, fetch failures, detached checkouts, and stale, ahead or diverged
commits fail closed. `release:build` runs this guard before the existing build.

Local remote/upstream configuration is managed separately; these commands do
not silently repoint remotes or switch branches.

## Automatic Production Deployment

`.github/workflows/deploy-production.yml` defines deployment on pushes to `main`
in **padlup001/padlupp-web-00** only. Manual `workflow_dispatch` runs are also
restricted to that repository's `main` branch. Other repositories, mirrors and
branches do not automatically deploy marketing production.

Tests and the production build run before an isolated deployment job publishes
the checked archive. The server validates a short-lived GitHub identity bound
to this workflow, commit and archive, and rejects superseded releases.
See [DEPLOYING.md](DEPLOYING.md) for operations, configuration and rollback.
