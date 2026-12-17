# Marketing production releases

Pushes to `main` in `padlup001/padlupp-web-00` trigger
[Deploy marketing production](https://github.com/padlup001/padlupp-web-00/actions/workflows/deploy-production.yml).
Pull requests run Checks only. Neither forks, tags nor feature branches deploy.
For a retry, select **Run workflow** on **main**. The site is served by Nginx
at https://padlupp.com and https://www.padlupp.com, not GitHub Pages.

## Release path

1. A GitHub-hosted runner checks out the triggering commit, installs the
   lockfile on Node 22, runs the identity tests, lint and Vitest, and runs
   `npm run release:build`. The source check requires a clean checkout of
   current canonical main. No deployment credentials are used in the build.
2. Only the static `dist/` archive (including a source manifest) crosses to
   the deployment runner. The artifact expires after one day. That runner
   does not check out or execute project code. It checks SHA-256, checks
   current main again and requests a short-lived GitHub OIDC token with the
   archive digest in its audience. A newer push supersedes queued releases;
   in-progress releases are not cancelled.
3. The SSH transport key is limited to a single forced command. The server
   independently checks the GitHub signature, token lifetime, audience,
   repository and owner IDs, ref, event, workflow, SHA and current public
   GitHub main. The SSH key alone cannot authorize an upload. The controller
   checks the archive checksum, path safety and canonical source manifest.
4. The controller serializes activation with other releases, preserves hashed
   assets from the previous site, saves the previous target and Nginx config,
   and atomically switches only the marketing link. A failed activation
   health check restores the previous site. Marketing never writes application
   data, uploads or database migrations.

## Operations

- Monitor the run summary and check both live domains, the account links and
  the cookie banner. On the server, compare the commit in
  `/var/lib/padlupp-deploy/state/marketing.json` to the resolved
  `/var/lib/padlupp-deploy/current/marketing` link. Protected logs live under
  `/var/log/padlupp-deploy`. Backups live under `/var/backups/padlupp-auto`.
- To roll back a healthy but unwanted change, revert it through a reviewed
  pull request. This produces a new verified main release. Do not overwrite
  a release directory or restore application data. Failed candidates are
  preserved for inspection; use a new commit if the candidate already exists.
- Monitor disk space. Releases and backups are retained on the host. The
  controller refuses deployments below its 2 GiB reserve.
- Anyone able to merge to main can change production code. Review workflow
  edits carefully. The server enforces the branch restriction, not an
  unprotected GitHub environment.

## Administrator setup

Repository Actions secrets: `PADLUPP_DEPLOY_HOST`, `PADLUPP_DEPLOY_KNOWN_HOSTS`
(independently pinned host key) and `PADLUPP_DEPLOY_SSH_KEY` (dedicated
marketing transport key only). Do not use an admin, backend or web key.
Use a separate host-pinned SSH connection for administration.

The root-owned copy of `deployment/marketing_entry.py` is installed separately
under `/usr/local/libexec/padlupp-deploy/`. Test it with Python 3.12, PyJWT
and cryptography: `python3 -B -m unittest discover -s deployment`. Its forced
SSH command uses isolated system Python as the restricted deployment account.
It calls the existing controller only for the marketing target. The controller
requires an initialized marketing link pointing at the last healthy static
release, a matching Nginx root and an accessible marketing releases directory.
The server must be able to reach GitHub's public Git and OIDC endpoints.
Changes to host configuration and the installed verifier are never applied
by the workflow; coordinate any changes to the verifier or workflow identity
with a server administrator before merging.
