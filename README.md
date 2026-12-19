# Space 3D — Milky Way & Solar System Observatory

Interactive, lightweight, zero-build Three.js 3D models of the **Milky Way Galaxy** and the **Solar System**, designed with an observatory-grade aesthetic (Cosmos × DjSadhu Helical Vortex × GPU Spectral Star Shader).

## Live Views
- **Milky Way 3D:** `milkyway.html` — Barred-spiral galaxy with 100K / 500K / 1M GPU spectral stars, 14,000 3D absorbing dark dust clouds, Sgr A* core & Fermi Bubbles, Magellanic Clouds, 150+ calibrated IAU `(l, b, d)` landmarks, real-time Solar System & 5 NASA `.glb` interstellar probes, Galactic Habitable Zone, True Light Sphere (`c`), and Milkomeda merger.
- **Solar System 3D:** `solar-system.html` — Full 3D Keplerian J2000 orbits for all 8 planets, dwarf planets, 10 moons, dual-tail comets (`Halley`, `Hale-Bopp`, `NEOWISE`, `67P`), and 10 NASA `.glb` spacecraft (`JWST`, `ISS`, `Hubble`, `Parker Solar Probe`, `Juno`, `Voyager 1/2`, `Pioneer 10/11`, `New Horizons`). Includes 2K NASA surface textures, real-time UTC Earth Day/Night Black Marble city lights, Helical Vortex 60°, Einstein Gravity Well, Earth–Venus Spirograph, True Speed of Light (`c`), and Ancient Sky / Polaris Precession.
- **Bilingual Astro-Wiki (`VI / EN`):** Real NASA/ESA/Wikipedia photos, Earth/Galactic scale telemetry, and live multi-paragraph Wikipedia encyclopedia profiles.
- **3D Distance Ruler (`D`) & Full Keyboard Shortcuts (`?`):** Measure live 3D distances (AU / km / ly / parsec / light-time / Voyager 1 travel time), jump to historical dates (`1000-01-01`, `-2600`, `-66M`), set custom speeds (`S`), or toggle Full-Bright 360° (`B`).

## Local Run
```bash
python3 -m http.server 8765
```
Then open `http://localhost:8765/milkyway.html` or `http://localhost:8765/solar-system.html`.
