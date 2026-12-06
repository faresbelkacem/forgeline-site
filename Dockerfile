# Forgeline showcase: a static page served by Caddy on port 8080.
FROM caddy:2.10.2-alpine

COPY Caddyfile /etc/caddy/Caddyfile
COPY index.html /srv/index.html
COPY site/ /srv/site/
COPY assets/ /srv/assets/
COPY console/ /srv/console/

USER 1000:1000
EXPOSE 8080
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
