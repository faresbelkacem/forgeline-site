#!/bin/sh
# Builds dist/, the folder Cloudflare serves (see wrangler.jsonc). Only the public
# files go in; _headers carries the same security headers as the Caddyfile.
set -eu
cd "$(dirname "$0")"
rm -rf dist
mkdir -p dist
cp -r index.html site assets console dist/
cat > dist/_headers <<'HEADERS'
/*
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'sha256-fGJVc4KOUj7Ypfg2NZ3wgeVzJuLgoTJm4qNpGG7Qs4I='; base-uri 'none'; form-action 'none'; frame-ancestors 'self'
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()

/
  Cache-Control: public, max-age=300, must-revalidate

/assets/*
  Cache-Control: public, max-age=604800

/site/*
  Cache-Control: public, max-age=300, must-revalidate

/console/*
  Cache-Control: public, max-age=86400
HEADERS
echo "dist/ ready: $(du -sh dist | cut -f1)"
