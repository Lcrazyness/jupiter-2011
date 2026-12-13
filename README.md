# Jupiter Incident 2011

A browser-based 3D open-world prototype inspired by the fictional Jupiter Incident 2011 meme. The visual direction is low-poly and early-2000s console inspired.

## Play

Open index.html through GitHub Pages or run a local static web server from the repository root. Three.js 0.160.0 is loaded from jsDelivr, so an internet connection is required.

## Project structure

- index.html — game page and HUD
- styles/game.css — interface styling
- src/main.js — game startup and render loop
- src/world/ — baseplate, lighting, and playground props
- src/player/ — movement controller and third-person camera
- src/ui/ — speed and movement HUD
- characters/ishowspeed/ — imported rigged model and animation system

## IShowSpeed player

The player loads from characters/ishowspeed/model/ishowspeed-rigged-fixed.glb. It includes the skinned character mesh, 65-joint skeleton with finger joints, and the Idle, Walk, Sprint, and Jump clips.

The player uses a separate floor-level movement root. The GLB mixer animates the skeleton, while the custom animation system adds reusable bone poses and gestures on top. The character animation API is exposed at window.Jupiter2011.character.animations.

## Controls

| Input | Action |
| --- | --- |
| W / A / S / D | Move relative to camera |
| Shift | Sprint |
| Space | Jump |
| 1 | Wave |
| 2 | Point |
| 3 | Fist |
| 4 | Thumbs up |
| 5 | Peace sign |
| 6 | Open hands |
| 0 | Clear custom gesture |
| Drag mouse | Orbit camera |
| Mouse wheel | Zoom camera |
| Enable mouse look | Lock pointer for mouse-look; press Escape to release |