# BreathPath • Clean Air Walking Route Planner

> **A single-screen walking route comparison tool that evaluates routes by estimated pollutant exposure, duration, and distance, with one-tap handoff to external maps.**

Built from the [PRD.md](file:///c:/Users/prave/Downloads/stitch_breathpath_walking_route_planner/stitch_breathpath_walking_route_planner/PRD.md) and the Warm Transit Mobility Design System specifications.

---

## 🚀 Live Local Access

The local web server is currently active and running on your laptop:

- **Local Web Access**: [http://localhost:3000](http://localhost:3000)
- **Local Network Access (for phone testing)**: `http://192.168.1.64:3000`

---

## ✨ Features Implemented

### 1. Origin & Destination Search (US-001)
- **Autocomplete & Quick Pickers**: Direct search with filtered suggestions from city landmarks, transit stations, and parks.
- **GPS / "Use Current Location"**: One-click geolocation integration with fallback to Civic Center.
- **Swap Control**: Instant tactile route reversal with animated micro-interaction.
- **1-Tap Suggested Corridors**: Quick pre-configured clean routes (e.g. *Civic Center to Salesforce Park*, *Market & Montgomery*, *City Hall to Library*).

### 2. Walking Route Comparison Cards (US-001 & US-002)
- **3 Route Options Compared**:
  - **Cleanest Corridor** (`ECO A+` ribbon, e.g. *24 min, -28% PM2.5 exposure via Elm Park Greenway*).
  - **Fastest Direct Route** (`FAST 1.6km` ribbon, e.g. *20 min, baseline arterial exposure*).
  - **Waterfront Alternative** (`WATER 2.1km` ribbon, e.g. *26 min, -12% exposure along canal path*).
- **Segmented Exposure Breakdown**: Visual representation of clean park canopy (78%), moderate crossings (17%), and vehicle exhaust spikes (5%).

### 3. Synchronized Interactive Map (US-002)
- **Full Leaflet Vector/Tile Map**: Integrated CartoDB Positron tiles tuned to the Warm Transit light palette.
- **Synchronized Polylines**: Selecting a route card visually emphasizes that polyline with glowing gradients/borders, while dimming alternative paths with distinct stroke dashes (not color alone).
- **Interactive Duration Badges**: Floating route pills on the map (`Cleanest 24m`, `Fastest 20m`, etc.) update and switch routes on click.
- **Map Control Floating Cluster**: Recenter view, toggle live AQI dispersion heatmap, and toggle tree canopy corridors.

### 4. Data Freshness & Graceful Sensor Degradation (US-003)
- **Live Freshness Indicator**: Real-time badge (*"Sensors Live • 14m ago"*).
- **Simulate Degraded State Toggle**: Header pill allows switching between **Live Sensors** and **Offline Sensors** to experience the graceful degradation state:
  - Non-blocking system alert: *"Air sensors currently offline. Showing reliable standard walking paths."*
  - Exposure badges switch to **"AQI Unavailable"** (scores are never fabricated).

### 5. Turn-by-Turn Navigation Handoff (US-004)
- **"Open in Maps" Primary CTA**: One-tap trigger launching Google Maps walking directions in a new tab with exact coordinates.
- **Clipboard Fallback**: Simultaneously copies a formatted route breakdown to the system clipboard.

### 6. Transparency & Exposure Modeling Explainer
- **Explainer Modal**: Explains microclimate dispersion models, the cumulative exposure formula ($\sum \text{Segment Concentration} \times \text{Duration}$), and highlights non-medical estimation disclaimers.

---

## 🛠️ Tech Stack & Scripts

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite 6
- **Mapping**: Leaflet.js, CartoDB Positron Tiles
- **Design Tokens**: Plus Jakarta Sans, Warm Transit Mobility Palette (`#ff6b35`, `#00a896`, `#f8f9fc`)
- **Icons**: Google Material Symbols Outlined

### Available Commands

```bash
# Start local development server (already running)
npm run dev

# Run TypeScript check and production build
npm run build

# Preview production build locally
npm run preview
```
