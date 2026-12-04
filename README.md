# Jupiter Incident 2011

A browser-based 3D open-world prototype inspired by the fictional Jupiter Incident 2011 meme. The visual direction is low-poly and early-2000s console inspired.

## Play
Open index.html through GitHub Pages or run a local static web server from the repository root. Three.js 0.160.0 is loaded from jsDelivr, so an internet connection is required.

## Project structure
- index.html — game page shell
- styles/game.css — interface styling
- src/main.js — game startup and render loop
- src/world/ — baseplate, lighting, and playground props
- src/player/ — movement controller and third-person camera
- src/ui/ — speed and movement HUD
- characters/ishowspeed/ — this character's 3D model, materials, animations, rig notes, and texture folders

## Character system
Each playable character gets its own folder under characters/. The IShowSpeed prototype is assembled as a real Three.js 3D character from separate low-poly head, hair, torso, arms, hands, legs, and shoe meshes. The head has black freeform dreadlocks hanging forward over the forehead, a side fade, small natural eyes, no beard, a faint transparent mustache, and a neutral idle mouth.

The character folder owns its model, materials, rig pivots, animation logic, and future texture/rig/animation assets. Player movement and camera systems do not depend on this one character.

## Controls
| Input | Action |
| --- | --- |
| W / A / S / D | Move relative to camera |
| Shift | Sprint |
| Space | Jump |
| Drag mouse | Orbit camera |
| Mouse wheel | Zoom camera |
| Enable mouse look | Lock pointer for mouse-look; press Escape to release |

## Current prototype
- 3D low-poly character assembled from individual meshes.
- Procedural character materials and tiled baseplate texture.
- Large playground with low-poly props and lighting.
- Third-person follow camera with mouse orbit, pointer-lock mouse look, and scroll-wheel zoom.
- Idle, walk, sprint, and jump movement.
- Character-specific folders and separated game systems.

This is a playable foundation, not yet a complete open world, vehicle system, mission system, or final painted texture-atlas/GLB production character.
