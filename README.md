# MRYT — Private Network

Responsive, mobile-first VPN dashboard prototype. The current brand name is a working title and can be changed independently of the interface.

## Frontend

A fresh dark premium interface with:
- Near-black surfaces, icy cyan and violet accents, subtle glass effects.
- Lightweight animated snowfall and reduced-motion support.
- Responsive desktop sidebar and iPhone bottom navigation.
- Dashboard, server locations, plans, proxy & routing, security, and settings screens.
- Local preview interactions for connection state, location selection, favorites, switches, and proxy form.
- PWA manifest and service worker for later installable web-app testing.

## Honest preview behavior

The Connect / Disconnect control changes the **interface preview state only**. It does not create a VPN tunnel. Server locations, latency, load, traffic and speed values are sample data. Settings are saved locally in the browser.

## Production architecture still required

A production service needs a WireGuard server on the VPS, a secure backend/API for issuing and revoking per-device peer configurations, authentication and subscription handling, and a native iOS Network Extension client for a true system-level VPN switch. Do not commit private keys, client configs, API secrets, or credentials to this repository.

## Run locally

From the repository root:

```bash
python -m http.server 8080
```

Open http://localhost:8080.

## Cloudflare Pages

Connect the GitHub repository, use the selected branch, leave the build command empty, and set the build output directory to the repository root. No framework build step is required.
