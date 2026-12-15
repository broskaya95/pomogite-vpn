# POMOGITE VPN

Responsive Progressive Web App for a private VPN service.

## Frontend

The Dashboard follows the Winter Express product direction:
- A photoreal glass snow globe with a detailed winter village.
- A separate metallic pedestal WebP that already contains the oval railway track.
- A script **Easy VPN** engraving and a tactile CONNECT / DISCONNECT control integrated into the pedestal face.
- A red-and-gold miniature steam train that follows the pedestal's actual oval track using measured geometry and transform-only animation.
- An animated pink, violet, icy-blue and warm-white LED garland.
- Lightweight animated snowfall across the application and inside the globe.
- Responsive desktop and iPhone layouts with safe-area-aware mobile navigation.

The original rendered globe, pedestal/track and train are stored as WebP assets in \`assets/hero-realistic/\`. They are not recreated with flat vector placeholders.

## Screens

- Dashboard — winter centerpiece, connection control, selected route and sample network health.
- Servers — searchable locations, region filters, sorting and favorites.
- Statistics — sample IP, bandwidth, usage and packet-loss metrics.
- Ping Test — simulated latency comparison.
- Subscription — Free and Premium plan placeholders.
- Profile — guest account overview and security placeholders.
- Settings — local interface preferences and future native VPN controls.

## Honest connection status

CONNECT / DISCONNECT currently controls the **interface preview state only**. It does not activate a system VPN tunnel. Server locations, ping, load, traffic and speed values are sample data.

A production VPN requires a VPS with WireGuard, a secure backend API, separate peer keys and profiles for each device, and a native iOS Network Extension client for an in-app iOS VPN switch. Never commit real private keys or client configurations to this repository.

## Run locally

Run a local HTTP server in the repository root:

\`\`\`bash
python -m http.server 8080
\`\`\`

Open http://localhost:8080

## Cloudflare Pages

Connect the GitHub repository, leave the build command empty, set the build output directory to the repository root, and deploy branch \`main\`.
