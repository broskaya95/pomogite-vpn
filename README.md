# POMOGITE VPN

Responsive Progressive Web App for a private VPN service.

## Frontend

The Dashboard follows the original premium cyber-winter design brief. It is centred on a photorealistic glass snow globe: a round glass shell, a miniature snow-covered Christmas village, a decorated fir tree, a glowing crystalline snowflake, and a reflective metal pedestal. The primary CONNECT / DISCONNECT control is integrated into the pedestal's front panel.

A detailed red-and-gold Christmas steam train travels around an oval metal track when the connection preview is active. The top LED garland and lightweight snowfall respond to the connection state. The original rendered globe and train are stored as WebP assets rather than being approximated with geometric SVG drawings.

Screens retained:
- Dashboard — photorealistic globe, integrated connection control, animated train, seasonal lights and snowfall.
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
