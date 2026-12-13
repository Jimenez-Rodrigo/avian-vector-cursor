# Avian Vector Cursor

![Avian Vector Cursor](src/assets/images/avian_social_share_card_v2_1797165264916.jpg)

A responsive web showcase and standalone code generator featuring a **top-down flying bird silhouette SVG cursor** that reacts to vertical and horizontal scrolling by beating its wings across 8 parametric keyframes, pivoting smoothly along the flight direction, and banking naturally into turns.

**Live Demo:** [avian-vector-cursor.ai.studio](https://avian-vector-cursor.ai.studio)

---

## Features

- **Precision Top-Down Avian SVG (`viewBox="0 0 100 100"`)**
  - Minimalist silhouette with streamlined head, pointed beak, anatomical carpal wrist curvature, 6 notched primary flight feathers per wing, and a fanned tail.
  - **Exact Beak-Tip Hotspot at `(50, 8)`**: Pinned via `translate(-50%, -8%)` on the fixed pointer-safe overlay (`pointer-events: none`) and `transform-origin: 50% 8%` on the rotation pivot, keeping clicks exact in every heading.
  - **Toggleable Optical Reticle**: Subtle crosshair and calibrated red hotspot dot at `(50, 8)` plus an expanding hover ring over interactive controls.

- **8-Frame Cosine-Eased Wing Morphing Engine**
  - Smoothly interpolates symmetrical left and right SVG wing paths across 8 keyframes: *High Upstroke*, *Mid Upstroke*, *Full Horizontal Glide*, *Early Downstroke*, *Mid Downstroke*, *Deep Power Downstroke*, *Recovery Lift*, and *Wing Spread*.
  - **Three Wing Drive Modes**:
    - **Scroll**: Wings beat purely from scroll impulses and settle gently into *Full Horizontal Glide* (Frame 3) after ~420 ms of idle.
    - **Auto + Scroll**: Continuous cruising wingbeats that surge faster whenever you scroll.
    - **Auto-Flap**: Constant rhythmic wingbeats independent of scroll speed while scroll still steers heading.
  - **Boundary-Free Sensing**: Listens simultaneously to `wheel`, `scroll`, and `touchmove` so the bird responds immediately even at `window.scrollY === 0` or the edges of a container.

- **Spin-Free Flight Orientation & 2D Banking (`±20°`)**
  - **Vertical-Only Mode (`0°` / `180°`)**: Strictly bounded linear heading interpolation clamped within `[0°, 180°]` (zero 360° wrap-around loops).
  - **Horizontal Scroll Mode (`0°` / `90°` / `180°` / `270°`)**: Shortest-arc 4-way heading turns triggered by horizontal trackpad swipes, `Shift + Wheel`, touch swipes, or the built-in horizontal crosswind runway.
  - **Direction-Aware Lateral Banking**: Damped roll tilt projected perpendicular to the active heading and clamped strictly to `[-20°, +20°]`.

- **Interactive Showcase & Standalone Code Exporter**
  - **Sticky Flight Deck**: Real-time tabular telemetry (heading badge, target/current/bank angles, active wing frame, simulated altitude) and quick heading, lock, and wing-mode controls.
  - **8-Frame Sprite Sheet & Precision Test Pad**: Click any keyframe to preview it on your cursor and test beak-tip click accuracy across headings.
  - **Horizontal Crosswind Track & 300vh+ Altitude Corridor**: Dedicated lateral (`000 NM–500 NM`) and vertical (`10,000 ft–500 ft`) flight test areas.
  - **Customization Studio**: Tune silhouette size (`42px–120px`), turn speed, flap sensitivity, color (including white with automatic dark contour), horizontal scroll flight, and crosshair visibility—then copy or download a single-file HTML/CSS/JS drop-in snippet.

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** + **Tailwind CSS v4**
- **Lucide React** icons
- Direct `requestAnimationFrame` SVG path & transform updates for 60–120 FPS responsiveness without React reconciliation overhead

---

## Project Structure

```text
├── index.html                                 # SEO, OpenGraph, Twitter Card & JSON-LD metadata
├── src/
│   ├── App.tsx                                # Kinetic animation loop & interactive showcase
│   ├── index.css                              # Tailwind v4 styles, cursor hiding & drafting grid
│   ├── engine/
│   │   └── flightKinematics.ts                # 8-frame wing geometry, cosine morphing & code exporter
│   └── components/
│       ├── BirdCursorOverlay.tsx              # Fixed pointer-safe SVG cursor overlay
│       ├── FlightDeckHeader.tsx               # Sticky telemetry bar & quick controls
│       ├── SpriteSheetAndTargets.tsx          # Interactive 8-frame sprite sheet & click precision pad
│       ├── HorizontalCrosswindTrack.tsx       # Lateral 000–500 NM horizontal scroll test runway
│       ├── AltitudeCorridor.tsx               # Scrollable 10,000 ft to 500 ft vertical strata
│       ├── StudioExporter.tsx                 # Parameter studio & standalone HTML/CSS/JS exporter
│       └── ShareCardModal.tsx                 # Social share preview & direct channel links
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev

# Type-check
npm run lint

# Build for production
npm run build
```

---

## Credits

Concept and design by [Rodrigo Jiménez](https://rodrigojimenez.com). Built with Google AI Studio.
