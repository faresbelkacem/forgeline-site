# forgeline-site

The showcase page for **Forgeline**, live at **[forgeline.kayto.dev](https://forgeline.kayto.dev)**.

Forgeline is a software factory run by AI agents: you write what you want in plain words, agents ask
questions, plan, build in a safe copy of the code and check the result, and people approve the plan and
anything risky. Every decision is on record, and most releases can be undone from one button. It is a solo
project; its code is private. This repository holds only the page that presents it.

## What is on the page

- **How a request flows**: the nine steps as an SVG diagram. The legend buttons show where an agent, a code
  check or a person decides. Below it, the eight guardrails.
- **The Console**: ten real Console screens as static HTML snapshots (sample data, no script), shown one at
  a time in tabs. They follow the page's light or dark theme and switch to their phone layout on narrow
  screens.
- **Proof from a real run**: the timeline and costs of a release done by real models on a real machine.
- **Lessons**: seven gaps that run found, each with what changed.
- **Architecture**: the host, the KVM guest and GitHub, with the trust boundaries between them.

## How it is built

Plain HTML, CSS and a little JavaScript. No framework, no bundler, no tracking. The only outside request
is Google Fonts.

- Light theme by default, dark on request, remembered in `localStorage`.
- Blocks come in and fade out with the scroll; nothing moves when the reader asks for reduced motion.
- Checked with axe (no violations) and for horizontal overflow at 320, 390, 768, 1280 and 1680 px, in both
  themes.
- A strict Content Security Policy: scripts only from the site itself plus one inline script allowed by its
  hash.

| Path | What it is |
|---|---|
| `index.html` | The page, with both diagrams as inline SVG |
| `site/` | `style.css` and `main.js` |
| `console/` | The Console snapshots, their stylesheet and fonts, and `screens.json` (tab labels and captions) |
| `assets/` | Favicon and social image |
| `build.sh` | Writes `dist/`, the public files plus a `_headers` file with the security headers |
| `wrangler.jsonc` | Cloudflare Workers static assets, served on the custom domain |
| `Caddyfile`, `Dockerfile` | The same site in a small Caddy container, for running it locally |
| `placeholder/` | A one-screen "on its way" page |

## Run it locally

```sh
docker build -t forgeline-site .
docker run --rm -p 127.0.0.1:8080:8080 forgeline-site
```

Then open http://127.0.0.1:8080. Any static server works too (`python3 -m http.server`), without the
security headers.

## Deploy

```sh
./build.sh
npx wrangler@4 deploy
```

If the inline script in `<head>` changes, update its `sha256-` hash in both `Caddyfile` and `build.sh`,
or the browser will block it:

```sh
python3 -c "import re,hashlib,base64;s=open('index.html').read();m=re.search(r'<script>(.*?)</script>',s,re.S);print('sha256-'+base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode())"
```

## Credits and license

Designed by Fares Belkacem; the code was written with Claude Code. The code is under the MIT license (see
`LICENSE`). The text, the diagrams' content, the Forgeline name and the Console snapshots are all rights
reserved.

Contact: contact@kayto.dev. A code walkthrough or a live demo of Forgeline is available on request.
