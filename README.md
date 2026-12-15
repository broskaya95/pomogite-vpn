# POMOGITE VPN

A rebuilt cyber-winter VPN interface built as a responsive Progressive Web App, with full-screen animated snowfall, premium LED garlands, a reflective glass snow globe, a miniature winter village and a moving Christmas railway. The previous train and railway concept has been removed.

## Product status

The repository contains a complete frontend preview with a shared dark visual system and the following screens:

- Dashboard — reflective glass snow globe, pedestal connection control, global and in-globe snowfall, reactive LED garland, miniature winter village and a continuously moving Christmas train.
- Servers — searchable sample locations, region filters, sorting and favorites.
- Statistics — clearly marked illustrative IP, speed, traffic, duration, ping and packet-loss values.
- Ping test — simulated route comparison; no live probes are sent.
- Subscription — Free and Premium plan presentation with monthly/yearly pricing placeholders.
- Profile — guest account overview, subscription summary and security placeholders.
- Settings — local app preferences and clearly disabled native/backend-dependent controls.

All interface copy is in English. The app is mobile-first and supports desktop, tablet and phone layouts.

## Important: VPN is not connected yet

The CONNECT / DISCONNECT control currently simulates the interface state and activates the winter animations. It does **not** create an operating-system VPN tunnel.

The server directory, ping results, statistics, account information and subscription prices are sample data. They are labelled as preview/demo content and must not be presented as live network measurements or confirmed server availability.

A production VPN requires a backend and a native connection handoff:
- Provision and configure the VPS infrastructure.
- Install and manage WireGuard on each server.
- Create a secure API for authentication, server selection and client configuration.
- Generate separate peer keys and profiles for each device.
- Deliver client profiles securely; never commit private keys or real WireGuard configurations to this repository.
- For a true in-app iOS VPN toggle, build a native app with the Network Extension capability. A PWA alone cannot enable an OS-level VPN tunnel.

## Run locally

Serve the repository root over HTTP:

\`\`\`
python -m http.server 8080
\`\`\`

Open \`http://localhost:8080\`.

## Deploy

This is a static PWA. For Cloudflare Pages:
- Connect the GitHub repository.
- Build command: leave empty.
- Build output directory: \`/\` (repository root).
- Deploy the \`main\` branch.

The service worker caches the application shell for offline interface use. The snow globe village and miniature railway are rendered directly with inline SVG and CSS; the app does not depend on the previous chunked artwork assets.

## Current redesign update

The dashboard uses a custom SVG winter village inside a mathematically circular glass globe, with layered reflections, snowfall and an SVG motion path for the miniature Christmas train. The app persists the selected sample location and favorite locations locally. Server selection is shared between the dashboard, server directory and ping comparison. Canvas snowfall runs across the app and inside the globe; the LED garland and globe lighting react to the simulated connection state. The train follows a closed SVG railway path and pauses when the app is hidden or Reduced Motion is enabled. All connection, telemetry, account and billing actions remain explicitly preview-only until their respective backend/native integrations exist.

## Source structure

- \`index.html\` — semantic app shell and all view markup.
- \`styles.css\` — design tokens, responsive layout, visual system and animations.
- \`app.js\` — navigation, demo state, server directory, sample diagnostics, local settings and canvas effects.
- \`manifest.webmanifest\` — PWA identity and install metadata.
- \`sw.js\` — versioned offline cache.
- \`assets/\` — app icon and local visual assets.
