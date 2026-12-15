# POMOGITE VPN

Responsive Progressive Web App for a private VPN service.

## Frontend

The current design is a restrained, professional cyber-winter interface: graphite and deep-navy surfaces, cold cyan accents, a low-overhead, sprite-based snowfall system, compact data cards, and **Northbyte**, a compact autonomous polar network relay built as an inline SVG. The mascot is part of the UI code, not a flattened screenshot or external image.

Screens:
- Overview — connection controls, Northbyte mascot, selected route, route health and sample traffic metrics.
- Locations — search, region filters, sorting and favorites.
- Traffic — sample IP, bandwidth, usage and packet-loss metrics.
- Diagnostics — simulated latency comparison.
- Plan & billing — subscription placeholders.
- Profile — guest account overview and security placeholders.
- Settings — local interface preferences and future native VPN controls.

## Honest connection status

CONNECT / DISCONNECT currently controls the **interface preview state only**. It does not activate a system VPN tunnel. Server locations, ping, load, traffic and speed values are sample data.

A production VPN requires a VPS with WireGuard, a secure backend API, separate peer keys and profiles for each device, and a native iOS Network Extension client for an in-app iOS VPN switch. Never commit real private keys or client configurations to this repository.

## Run locally

Run a local HTTP server in the repository root with: python -m http.server 8080

Open http://localhost:8080

## Cloudflare Pages

Connect the GitHub repository, leave the build command empty, set the build output directory to the repository root, and deploy branch main.

The service worker uses a versioned cache for offline access to the application shell.
