# Forgeline showcase

A one-page static site about Forgeline, meant for https://forgeline.kayto.dev.
Plain HTML, CSS and a few lines of JavaScript. No build step, no framework, no tracking.
The only outside request is Google Fonts (IBM Plex Sans and IBM Plex Mono).

## Files

| Path | What it is |
|---|---|
| `index.html` | The page, with the two diagrams as inline SVG |
| `site/style.css`, `site/main.js` | Styles (light and dark) and the scroll reveal |
| `assets/` | Six Console pictures (WebP), the Open Graph image and the favicon |
| `Caddyfile`, `Dockerfile` | A small Caddy server on port 8080, with gzip, cache headers and a strict CSP |
| `checks/` | Screenshots from the last visual check (not served, not in the image) |

## Build and run

```sh
docker build -t forgeline-site:2026-12-06 .
docker run -d --name forgeline-site --restart unless-stopped -p 127.0.0.1:8080:8080 forgeline-site:2026-12-06
```

Then open http://127.0.0.1:8080. The image is `caddy:2.10.2-alpine`, runs as user 1000, and serves
`index.html` with a 5-minute cache and `assets/` and `site/` with a 7-day cache.

Without Docker, any static server works for a quick look:

```sh
python3 -m http.server 8000
```

## Reverse proxy for forgeline.kayto.dev

On the homelab's Caddy, in front of the container:

```caddyfile
forgeline.kayto.dev {
	encode zstd gzip
	reverse_proxy 127.0.0.1:8080
}
```

If the proxy runs in Docker on the same network as the container, use the container name instead:
`reverse_proxy forgeline-site:8080`, and drop the `-p` from `docker run`.

## Before publishing

- **Contact links.** In `index.html`, the footer has a `CONTACT LINKS` comment and a `Contact` link
  with `href="#"`. Put the LinkedIn and CV addresses there.
- **If you edit the small inline script in `<head>`**, update its `sha256-...` hash in the
  `Content-Security-Policy` line of `Caddyfile`, or the browser will block it. To print the new hash:

  ```sh
  python3 -c "import re,hashlib,base64;s=open('index.html').read();m=re.search(r'<script>(.*?)</script>',s,re.S);print('sha256-'+base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode())"
  ```

## Content sources

The facts come from the Forgeline repository: the README (status, numbers, stack), the slice 5 notes
(the real run of 29 November 2026), the gaps in the connect-a-repository runbook (the lessons) and the
Epic 32 and 33 goals (where it is going). The Console pictures come from its picture set and show sample
data, which the captions say.
