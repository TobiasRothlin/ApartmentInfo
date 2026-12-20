# ApartmentInfo

A static HTML page to provide information about the apartment, served via Docker and Nginx (multi-arch `nginx:alpine`, works on both desktop and Raspberry Pi).

## Project Structure

```text
ApartmentInfo/
├── docker/
│   └── nginx.conf         # Nginx configuration (live updates, gzip, caching)
├── src/
│   ├── assets/
│   │   ├── images/        # Static images
│   │   └── models/        # 3D models (.glb / .gltf)
│   ├── css/
│   │   └── styles.css     # Custom styles alongside Tailwind CSS
│   ├── js/
│   │   ├── main.js        # App entry point
│   │   └── scene.js       # Three.js 3D scene module
│   └── index.html         # Main HTML page
├── .env.example           # Optional port override example
├── .gitignore
└── docker-compose.yml     # Live bind-mounted Nginx service
```

## Quick Start (Local Development & Raspberry Pi)

1. Start the container:
   ```bash
   docker compose up -d
   ```
2. Open the site in your browser:
   - `http://localhost:8080` (or `http://<raspberry-pi-ip>:8080`)
3. Optionally change the exposed port by copying `.env.example` to `.env` and editing `PORT`.

## Live Updates (No Rebuild Needed)

`./src` and `./docker/nginx.conf` are bind-mounted into the running container, and Nginx serves HTML/CSS/JS with `Cache-Control: no-cache, must-revalidate` and `sendfile off`.

- **During dev:** Edit any file under `src/` and refresh your browser.
- **On Raspberry Pi:** Run `git pull`—updated files in `src/` are served immediately without rebuilding or redeploying the container.
  *(If you edit `docker/nginx.conf`, reload Nginx with `docker compose exec web nginx -s reload`.)*

## Tech Stack

- **Web Server:** `nginx:alpine` via Docker Compose
- **Styling:** Tailwind CSS (CDN, zero build step) + `src/css/styles.css`
- **3D Graphics:** Three.js (ES module import map, zero bundler required)
