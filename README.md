# ApartmentInfo — Peaks Place Laax 3D Digital Twin & Renter Wayfinding

Survey-calibrated interactive 3D digital twin and indoor wayfinding guide for **Peaks Place Apartment-Hotel & Spa** (*Via Uletsch 1 / 1a–1h, 7031 Laax, Switzerland*) and **Apartment A4.1** (*Haus A · Floor 4 / 10. OG Attika*), served via Docker and Nginx (multi-arch `nginx:alpine`, works on both desktop and Raspberry Pi).

## Key Features

- **Survey-Exact 8-House Crescent (`Haus A` through `Haus H`) & Valser-Stone Front Podium**: Calibrated directly to official Swisstopo LV95 cadastral boundaries (`Via Uletsch 1a`–`1h`), 5 cm/10 cm `SWISSIMAGE` orthophotos, `swissALTI3D` elevation profiles, and the architect BIM/CAD vector streams from the brochure PDF—including the projecting 3D natural-oak *Windfang* hotel entrance under the sea-green glass & timber-ribbed canopy, recessed Valser-stone *s'nani* dining windows, sheltered *ZG* `"Rothlin"` mailbox & sliding-door alcove under `Haus G` Bay 0's Floor 1 balcony, sculpted concrete *Tiefgarage* stairwell headhouse, and true 3D descending ramp cut through the plaza.
- **Fully Connected 3D Underground & Indoor Wayfinding (`Inside Hotel X-Ray`)**:
  - **Two Connected Underground Garage Floors (`Floor -1` & `Floor -2`)**: Connected directly from the outdoor *Tiefgarage* ramp onto `Floor -1` (`1. UG`, `-3.0 m`), down the internal inter-floor ramp to `Floor -2` (`2. UG`, `-6.0 m`) where reserved stalls **`105` & `106` (`"A4.1 PRIVAT"`)** sit 12 m from the separate `"-2 HAUS F"` twin-elevator room.
  - **Straight, Level `Level M` Hallway (`+2.15 m`, Zero Stairs) & Separate Side Elevator Rooms**: Reached via 7 stone steps from the Lobby/Bar (`+0.85 m`) and running completely flat and co-planar with the Spa behind `Haus G–A` (with glass fire-door thresholds and backlit mountain panorama lightboxes). At every house (`Haus A`–`Haus H`), the elevators sit inside a **separate enclosed room next to the hallway**, entered via a light-oak side door.
  - **850 m² `La Senda` Wellness, 15m Pool & Technogym Fitness (`+2.15 m`)**: Co-planar with the `Level M` hallway via the sunlit forest-mural sconce corridor, featuring the 15-meter panoramic sports swimming pool, 35 °C Valser-stone fireplace whirlpool grotto (*Sprudelgrotte*), 90 °C Finnish sauna, 65 °C bio-sauna, 45 °C steam bath (*Dampfbad*), Kneipp foot-massage basin, curtain-divided *Ruheraum* with fireplace, NW V-notch open-air terrace, Kids Playroom, and Technogym fitness room.
- **1:100 CAD + 4K Video Apartment A4.1 (`70 m²` + `11.85 m²` Balcony)**: Millimeter-exact vector walls, `3.00 m → 2.30 m` skewed SW balcony with open bronze-mesh West corner, flush plaster-framed `Garderobe` alcove, `"4 HAUS A"` top-floor elevator room, co-planar North rear facade flush with `Haus A`, and interactive `3D Top-Down`, `1:100 Flat Plan`, `3D Perspective`, and `North / Rear` camera views.

## Project Structure

```text
ApartmentInfo/
├── docker/
│   └── nginx.conf                  # Nginx configuration (live updates, gzip, caching)
├── src/
│   ├── data/                       # <-- EDITABLE 3D MODEL DATA (separate from engine)
│   │   ├── hotelData.js            # 8 houses (A-H), podium, 2-floor garage, flat M hallway, Spa & routes
│   │   ├── apartmentData.js        # Exact 1:100 CAD Apartment A4.1 + flush 4 HAUS A landing (meters)
│   │   └── sceneConfig.js          # Material palette, lighting, sky, camera presets & flight
│   ├── js/
│   │   ├── builders/
│   │   │   ├── hotelBuilder.js     # Builds 8-house exterior, Oak Windfang, ZG alcove & Tiefgarage ramp
│   │   │   ├── interiorBuilder.js  # Builds Garages -1/-2, ZG Skiraum, M Lobby, flat M hallway, Spa & routes
│   │   │   ├── apartmentBuilder.js # Builds detailed 3D Apartment A4.1 interior, balcony & 4 HAUS A room
│   │   │   └── terrainBuilder.js   # Builds Swisstopo hillside, ramp-cutout plaza, roads & Lag Isla
│   │   ├── utils/
│   │   │   └── textures.js         # High-res bump-mapped Valser stone, Sichtbeton, oak, cobble & murals
│   │   ├── scene.js                # Three.js renderer, OrbitControls, X-Ray fading & camera flight
│   │   └── main.js                 # UI state, wayfinding route cards, deep-links & projected 3D HUD pins
│   ├── css/
│   │   └── styles.css              # Full-viewport canvas & glassmorphic HUD styling
│   └── index.html                  # Main entry page (Tailwind CDN + Three.js import map)
└── docker-compose.yml              # Live bind-mounted Nginx service
```

## Quick Start (Local Development & Raspberry Pi)

1. Start the container:
   ```bash
   docker compose up -d
   ```
2. Open `http://localhost:8080` (or `http://<raspberry-pi-ip>:8080`).
