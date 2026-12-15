# POMOGITE VPN

A dark, winter-themed Progressive Web App prototype for a personal VPN service.

## Current status

This repository contains the PWA interface and offline app shell. It is **not yet a working VPN client**: a website cannot create or enable an OS-level VPN tunnel on iOS or Windows by itself.

The first MVP connection flow will use a per-device WireGuard configuration imported into the official WireGuard app. Each device must have its own peer keys and profile. Never commit private keys or real VPN configuration files to this repository.

## Run locally

Serve the repository root over HTTP, for example:

```bash
python -m http.server 8080
```

Open http://localhost:8080.

## Deploy

The repository is static and can be deployed with GitHub Pages or Cloudflare Pages using the repository root as the build output directory. No build command is required.

## Next steps

1. Deploy the PWA over HTTPS.
2. Provision the Frankfurt VPS.
3. Install and configure WireGuard on the server.
4. Generate separate client profiles for each device.
5. Add secure profile delivery and a native connection handoff. A full in-app VPN toggle on iOS requires a native Network Extension app.
