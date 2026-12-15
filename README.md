# BRØS — Private Network

A clean, responsive VPN dashboard concept. This branch is a fresh redesign and does not reuse the previous POMOGITE / Winter Express interface.

Brand: **BRØS** (slashed O). Tagline: **Your internet, your rules.**

Visual direction: near-black interface, restrained violet and ice-cyan light, glass-like surfaces, fine typography and subtle snowfall.

## Preview
- Responsive desktop sidebar and iPhone bottom navigation.
- Overview dashboard, connection preview, selected location and sample network metrics.
- Searchable server locations and region filters.
- Activity, plans, settings and account screens.
- Lightweight animated snowfall and reduced-motion support.
- PWA manifest and service worker.

## Important
The connection button is a UI prototype only. It does not establish a VPN tunnel. Server names, latency and speed values are sample data. Settings are local preview state. Production requires WireGuard on the VPS, a secure API, authentication, per-device peer provisioning, subscription/payment logic and a native iOS Network Extension client.

## Run locally
~~~bash
python -m http.server 8080
~~~
Open http://localhost:8080.

## Cloudflare Pages
Select branch **brand/bros-fresh**. Build command: empty. Build output directory: repository root.
