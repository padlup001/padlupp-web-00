# Deploying the landing page

Nothing deploys this repository automatically. Merging to `main` does **not**
change `padlupp.com`: someone has to build the site and upload it to the
server by hand.

The landing page is a static site. `npm run build` produces a `dist/` folder of
HTML, JS, CSS and images, and Nginx serves that folder for `padlupp.com` and
`www.padlupp.com`. The site shares one DigitalOcean server with the web app and
the backend API, which deploy themselves, so take care to touch only the
landing page's folder.

## You need

- Node.js 22 and npm, and Git.
- SSH access to the server, plus a user that can write to the landing page's
  web root (or `sudo`).

## 1. Build from an up-to-date `main`

```bash
git checkout main && git pull
```

```bash
npm ci
```

```bash
npx vitest run --environment jsdom && npm run build
```

Only continue if the tests pass and the build prints `✓ built`. The site is now
in `dist/`. To look at it before uploading:

```bash
npx vite preview
```

## 2. Find the web root on the server (first time only)

On the server, find the folder Nginx serves `padlupp.com` from:

```bash
grep -n "server_name\|root" /etc/nginx/sites-enabled/*
```

Look for the `root` line in the server block whose `server_name` is
`padlupp.com` / `www.padlupp.com` (probably in a site file called
`padluppsite`). The steps below call that folder `<WEB_ROOT>`.

Do not use the web app's or the API's folders, and do not touch
`/var/www/padlupp-releases/` or `/var/lib/padlupp-deploy/`: those belong to
their automatic deployments.

Once you know `<WEB_ROOT>`, write it down here so the next person doesn't have
to look it up.

## 3. Back up what's live

On the server:

```bash
sudo cp -a <WEB_ROOT> <WEB_ROOT>.bak-$(date +%Y%m%d-%H%M)
```

## 4. Upload the new build

From your computer, in this repository:

```bash
rsync -avz --delete dist/ <user>@<server>:<WEB_ROOT>/
```

- The trailing slashes matter: they copy the *contents* of `dist/` into
  `<WEB_ROOT>`.
- `--delete` removes old hashed files (`assets/index-xxxx.js`) that the new
  build no longer uses. Double-check `<WEB_ROOT>` before running it, because it
  deletes anything in that folder that isn't in `dist/`.
- If your SSH user can't write to `<WEB_ROOT>`, upload to a temporary folder
  first, then copy it into place on the server:

  ```bash
  rsync -avz --delete dist/ <user>@<server>:/tmp/padlupp-landing/
  ```

  ```bash
  sudo rsync -a --delete /tmp/padlupp-landing/ <WEB_ROOT>/
  ```

There's no need to reload Nginx: it serves the new files straight away. Only if
you changed the Nginx config, check and reload it:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## 5. Check it's live

Open `https://padlupp.com` and `https://www.padlupp.com` in a private window, on
a phone and on a laptop, and check that:

- the new content shows (hard-refresh if you see the old page);
- the *Sign up* and *Sign in* buttons go to `https://app.padlupp.com`;
- the cookie banner appears, and the browser console shows no errors.

## Rolling back

Copy the backup from step 3 back over the web root:

```bash
sudo rsync -a --delete <WEB_ROOT>.bak-YYYYMMDD-HHMM/ <WEB_ROOT>/
```

Old backups aren't cleaned up automatically; delete ones you no longer need.
