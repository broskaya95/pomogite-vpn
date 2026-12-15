# POMOGITE VPN

A premium cyber-winter VPN interface built as a responsive Progressive Web App.

## Current experience

The dashboard uses the **Aurora Gate** concept: a cinematic northern-lights portal, an illuminated crystalline snowflake, layered snowfall and an integrated tactile CONNECT / DISCONNECT control. The previous snow globe, miniature train, railway, pedestal and hanging-bulb garland concepts have been retired and their artwork assets removed.

The frontend includes:

- **Dashboard** — Aurora Gate winter scene, animated aurora ribbons, global snowfall, a second snowfall layer inside the portal, connection-reactive crystal lighting and the primary connection control.
- **Servers** — searchable sample locations, region filters, sorting and favorites.
- **Statistics** — clearly marked illustrative IP, speed, traffic, duration, ping and packet-loss values.
- **Ping test** — simulated route comparison; no live probes are sent.
- **Subscription** — Free and Premium plan presentation with monthly/yearly pricing placeholders.
- **Profile** — guest account overview, subscription summary and security placeholders.
- **Settings** — local app preferences and clearly disabled native/backend-dependent controls.

All interface copy is in English. The app is mobile-first and supports desktop, tablet and phone layouts.

## Important: VPN is not connected yet

The CONNECT / DISCONNECT control currently simulates the interface state and activates the winter animations. It does **not** create an operating-system VPN tunnel.

The server directory, ping results, statistics, account information and subscription prices are sample data. They are marked as preview/demo content and must not be presented as live network measurements or confirmed server availability.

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
- Leave the build command empty.
- Set the build output directory to the repository root.
- Deploy the \`main\` branch.

The service worker caches the application shell for offline interface use. The Aurora Gate scene is rendered directly in the page; no old snow-globe or train artwork files are required.

## Source structure

- \`index.html\` — semantic app shell and all view markup.
- \`styles.css\` — design tokens, responsive layout, visual system and animations.
- \`app.js\` — navigation, demo state, server directory, sample diagnostics, local settings and canvas effects.
- \`manifest.webmanifest\` — PWA identity and install metadata.
- \`sw.js\` — versioned offline cache.
- \`assets/icon.svg\` — Aurora Gate app icon.
