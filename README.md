# Jupiter Incident 2011

A browser-based 3D open-world prototype inspired by the fictional Jupiter Incident 2011 meme. The visual direction is low-poly and early-2000s console inspired.

## Play

Open `index.html` through GitHub Pages or run a local static web server from the repository root. Three.js 0.160.0 is loaded from jsDelivr, so an internet connection is required.

## Project structure

- `index.html` — game page and HUD
- `styles/game.css` — interface styling
- `src/main.js` — game startup and render loop
- `src/world/` — baseplate, lighting, and playground props
- `src/player/` — movement controller and third-person camera
- `src/ui/` — speed and movement HUD
- `characters/ishowspeed/` — imported textured model and animation loader

## IShowSpeed player

The player is loaded from `characters/ishowspeed/model/ishowspeed.glb`. The GLB is expected to contain the textured skinned mesh, shared humanoid skeleton, and three animation clips: `Idle`, `Walk`, and `Run`.

The loader uses the embedded textures, normalizes the model to 1.8 world units tall, and blends between the animation clips. The existing WASD movement, Shift sprint, Space jump, and third-person camera systems remain separate from the model.

## Controls

| Input | Action |
| --- | --- |
| W / A / S / D | Move relative to camera |
| Shift | Sprint |
| Space | Jump |
| Drag mouse | Orbit camera |
| Mouse wheel | Zoom camera |
| Enable mouse look | Lock pointer for mouse-look; press Escape to release |
