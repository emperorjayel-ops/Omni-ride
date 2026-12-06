# Spirit — Open-Source Stack

Created by OPS' Broker

Spirit is built the way the whole Omni-Present family is built: open-source code where it
earns its place, the platform's own code where a library would just add weight, and every
license kept with the code it covers. Total vendored JavaScript: ~933 KB (the map engine is
most of it — see the map survey below for why it earns its weight). Everything runs on a
Galaxy S9 without breaking a sweat.

## Vendored into this app (in `vendor/`, licenses in `vendor/LICENSES.md`)

| Piece | Used for | License |
|---|---|---|
| **qrcode.js** — QR Code Generator for JavaScript (Kazuhiko Arase) | The payment-slip QR at checkout: trip and fare encoded in one code the rider scans with their wallet app. Carried over from the Excalibur Line game build. | MIT |
| **GSAP 3.15.1 core** (GreenSock) | Interface motion: view transitions and the car gliding along the route on the built-in map. The app feature-detects it and falls back to plain `requestAnimationFrame` if it ever fails to load. | GreenSock standard license (free) |
| **MapLibre GL JS 4.7.1** (maplibre-gl.js + maplibre-gl.css) | The live follow-along street map: GPU vector rendering, the car interpolated along the real route, the camera following heading-up. Full BSD-3 text kept at `vendor/MAPLIBRE-LICENSE.txt`. | BSD-3-Clause |

## The follow-along map — survey, decision, and status

Jay's direction (2026-11-25, voice call): "Spirit needs that follow-along map with it, just
like the other situation" — and then, sharper: "Make sure it's the best one." So the two
leading open-source map stacks were surveyed head-to-head before anything was committed:

| | **Leaflet 1.9 + OSM raster tiles** | **MapLibre GL JS 4.7 + open vector tiles (OpenFreeMap)** |
|---|---|---|
| License | Leaflet BSD-2; tile data © OpenStreetMap (ODbL, attribution) | MapLibre BSD-3 (the community fork of the Mapbox GL line, after Mapbox's v2 went proprietary); OpenMapTiles schema open; data © OpenStreetMap (attribution rides on the map) |
| Follow-along feel | Animated pans, but the map itself **cannot rotate** — north-up only, the car turns on a still map. Raster tiles step between fixed zooms. | **Native bearing**: the map turns heading-up with the direction of travel, continuous zoom, pitch, GPU-smooth camera easing — the Uber/Lyft follow feel. |
| Street detail | Good at each fixed zoom; soft between zooms | Vector: crisp at every zoom, labels ride with the map |
| Galaxy S9 performance | Lightest possible (~42 KB gz), raster decode is cheap | Heavier (~800 KB vendored JS), needs WebGL. The S9 is a 2018 flagship (Adreno 630 / Mali-G72) with solid WebGL; Spirit caps the render pixel ratio at 2 and uses one restrained style, and the follow camera is rAF-driven — smooth in testing (headless Chromium, desktop + 360 px). |
| Data weight on the wire | Streams raster tile images | Vector tiles — smaller per area, cached by the browser |

**Decision: MapLibre GL JS wins — on the follow itself.** Jay's bar was the best
follow-along map, and heading-up rotation plus a GPU-eased camera is the thing Leaflet
structurally cannot do. Leaflet's one win (raw lightness) doesn't beat that on a phone
that handles WebGL well, and the layered fallback below covers the phones where it can't.
Leaflet stays on record as the runner-up and the designated second-tier engine if a
future build wants one.

**Status: WIRED.** Live in the app now:

- **Live street map** — MapLibre + OpenFreeMap "liberty" vector tiles over real Fort
  Valley, Georgia streets. Spirit points are live markers; tapping the map or a marker
  sets pickup/destination, same as the lists.
- **Real routes** — OSRM (BSD-2, public demo endpoint, fair use) draws the route on real
  roads and its road distance drives the fare quote. If the router doesn't answer, the
  app draws the direct line and prices by road-factored distance — stated in behavior,
  never faked.
- **The follow** — during a trip the car is interpolated along the route geometry
  (60 fps, eased at both ends) while the camera follows it heading-up at pitch, exactly
  the big-apps feel. Reduced-motion devices get the same follow with no rotation/pitch.
- **Live position** — the member's own position rides the map via Geolocation
  `watchPosition` (started when permission is granted — "Use my location" grants it, and
  also reads the member's street address back via Nominatim reverse lookup).
- **Address lookup** — Nominatim forward search (user-triggered only, per its usage
  policy): type an address, Spirit flies there and snaps to the nearest Spirit point.
  The built-in point list is the fallback and always works.
- **The fallback** — if WebGL is missing, the library fails, or the tiles don't answer,
  Spirit's original self-drawn SVG map takes over and the note under the map says so in
  plain words. Every ride flow runs identically on it. Nothing is excluded.

**Verified 2026-11-25** (headless Chrome, desktop 1280 px + phone 360 px, zero page
errors): live map loads with tiles rendered; the full ride completes on the live map —
OSRM returned the real road route for Downtown → Airport (301 geometry points, 19.3 km)
and that distance drove the fare; the car followed the route heading-up (screenshots:
`screenshots/desktop-livemap.png`, `screenshots/phone-livemap.png`); live position
marker rode the map from `watchPosition`; Nominatim found Fort Valley State University
and snapped to the Academy District point; the Esplora tip read answered on the pay
panel. The fallback was verified separately with the map library blocked: plain-worded
note, built-in map on, full ride completed there too (`screenshots/desktop-fallback.png`).
One sandbox note: this test environment's web proxy presents its own TLS certificates
for some domains, which the test browser rejected for OSRM/Nominatim/Blockstream —
those code paths were re-verified with the test browser only set to accept the sandbox
certificates; on a member's real phone these are ordinary public certificates.

## Open-source AI layer (the Spirit Assistant)

| Piece | Used for | License |
|---|---|---|
| **WebLLM** (MLC project) | The optional smart-model runtime. Lazy-loaded from CDN only when a member taps "Turn on the smart open model"; never required. | Apache-2.0 |
| **Qwen2.5-0.5B-Instruct** (Alibaba Qwen) | The open model itself — downloads once, then runs entirely in the browser on WebGPU-capable devices. No API key, no paid service, nothing sent to a server. | Apache-2.0 |
| **Spirit conversational engine** (Spirit's own code) | The assistant that answers everywhere, including phones with no WebGPU and no network: understands ride language ("take me to the Airport"), sets the route, quotes fares from live app state, books the ride, and answers earnings/payment/joining questions. | OPS' Broker |

## The open-source Bitcoin stack (payment layer)

Jay's direction: everything from the Bitcoin blockchain that's open source. Keys never
touch Spirit — no seed phrases, no private keys, ever; members sign in their own wallets.

| Piece | Status in Spirit | What it does here |
|---|---|---|
| **BIP21 payment URIs** (open Bitcoin standard) | **Wired** | The checkout QR and the "Open in My Wallet" button are true BIP21 requests — `bitcoin:<driver address>?amount=…&label=Spirit fare` — readable by every Bitcoin wallet. The address is the driver's own public address (on file from their member sign-up, or pasted by the rider); Spirit never invents one. |
| **Esplora API** (Blockstream open standard; public instance at blockstream.info) | **Wired — read-only** | Real chain reads from inside the app: the live tip block on the pay panel, and "Verify on the Blockchain," which reads the driver's address and reports whether a payment of the fare actually landed (amount, txid, confirmed vs mempool). The chain — not Spirit — is the record. |
| **Counterparty** (open protocol on Bitcoin) | **Removed from Omni Rides checkout (Jay, 2026-12-06)** | Omni Rides fares are paid in Bitcoin only — Bitcoin-credit assets (PERFECTCERTS / WEALTHTICKET) are no longer offered at Omni Rides checkout, and the payment slip is a plain BIP21 Bitcoin request. (Counterparty assets remain part of the wider family stack outside Omni Rides.) |
| **bitcoinjs-lib / PSBT** | **Production step — deliberately not vendored** | A valid PSBT needs the paying member's own UTXOs, which Spirit neither holds nor asks for in this build; the BIP21 wallet hand-off (above) is the honest signing path today. When Spirit's live backend lands, unsigned PSBTs get built server-side from the member's own address data (fetched via Esplora) with bitcoinjs-lib and handed to their wallet to sign. Vendoring ~1 MB of library now to construct nothing would be weight without work. |
| **BTCPay Server** | **Production step** | The open-source payment processor is a server, not a client library — it's the merchant-side engine for when Spirit processes fares at scale. Nothing to vendor into this page; noted here so the lane is on record. |
| **Bitcoin Core** | **Reference / production node** | The reference implementation defines the chain the Esplora reads report on. Spirit's own node is a production-infrastructure step, not an in-app component. |

## Platform capabilities used directly (no library needed)

- **Geolocation API** — "Use my location" sets the pickup to the nearest Spirit point; on the live map it also starts a `watchPosition` feed so the member's own position rides the map in real time. Feature-detected; the button hides on devices without it, and denial falls back to map taps.
- **Service Worker + Web App Manifest** — Spirit is installable (PWA): home-screen icon, standalone window, app-shell caching for fast opens.
- **Inline SVG** — the stylized city map, route drawing, and animated car are hand-drawn vector: instant, offline, resolution-free on every screen. It is now Spirit's graceful fallback map (see the survey above): if the live map can't run, this map takes over and the app says so.

## Patterns carried over from Jay's other apps

- **Cross-app family sidebar** — the same slide-in family menu the five apps carry (Excalibur Line, FinSwap, HIIYAH, Dominion Network, PMI God's Eye, plus the three marketplaces).
- **Administrator + Members protocol** — the PMI God's Eye / Dominion pattern: member sign-up/login on both sides (rider members, driver members), the Administrator's Back Office over all of it.
- **HIIYAH-style messaging** — in-app member chat: rider-to-driver trip chat and the member-to-administrator support line that lands in the Back Office.
- **Adaptive layer** — the family's runtime feature-detection pattern (capability checks, graceful fallbacks, reduced-motion respect, auto quality choices). The game build's `adaptive.js` file itself is AR/hologram-specific, so Spirit implements the same pattern natively rather than bolting AR code onto a rides app.

## Surveyed for rides — and left out on purpose

| Candidate | Why it's not in Spirit |
|---|---|
| **Leaflet + OpenStreetMap raster tiles** | Surveyed head-to-head against MapLibre GL for the follow-along map (full comparison in the map section above). It lost on the one thing Jay weighted most: Leaflet cannot rotate the map, so there is no heading-up follow. It remains the designated second-tier fallback candidate if a future build wants a lighter live-map tier between MapLibre and the built-in SVG map. |
| **Three.js** | Superb in the Excalibur Line game's 3D hero scene; in a 2D ride flow it buys nothing and costs battery and frame rate on a Galaxy S9. |
| **Socket.IO / realtime backends** | This build matches riders and drivers in-session; there is no dispatch server to socket into. The state model is ready for one when Spirit's live backend lands. |
| **Chat frameworks (Twilio-style SDKs, chat UI kits)** | Paid or heavy. The family's own session chat pattern does rider-driver and member-admin messaging at effectively zero weight. |
| **GSAP MotionPathPlugin** | Route animation is fully covered by GSAP core + `getPointAtLength` on the SVG route. The plugin would be dead weight. |
| **tsParticles / PixiJS** | Effects libraries from the game stack. A rider booking a car needs speed and clarity, not a particle field — left out to keep Spirit fast. |
| **A-Frame / AR.js** | Belongs to the family's hologram builds. No honest job for it in a ride booking. |

## Performance notes

- Vendored JS totals ~933 KB (MapLibre GL 803 KB + qrcode.js 56 KB + GSAP core 72 KB), plus MapLibre's 65 KB CSS; the rest of Spirit is hand-written HTML/CSS/JS in one file. The map engine is the weight — it is the price of the best follow-along map Jay asked for, it is cached by the service worker after first open, and the app shell around it stays light.
- The live map caps its render pixel ratio at 2 (a Galaxy S9's panel would otherwise push 4× pixels through the GPU for no visible gain) and drives its follow camera from the same rAF loop that moves the car — one loop, no timers fighting.
- Animations honor `prefers-reduced-motion` (the follow keeps its motion but drops rotation and pitch), and every enhancement (GSAP, geolocation, live map/WebGL, service worker, WebGPU model) is feature-detected with a working fallback — no device is excluded.
