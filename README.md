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
- `characters/ishowspeed/` — dedicated model, materials, rig, animation, and source textures

## IShowSpeed character

The player model is assembled from separate low-poly 3D body parts on a named rig. It uses the uploaded source texture sheet in-game:
- The face is split vertically into left and right head-wrap images and applied directly to the head UV surfaces.
- Shirt front/back, sleeves, skin strips, hands, pants panels, and shoe panels each use their own region from the source atlas.
- The head is a short egg-shaped profile; the torso and limbs use rounded profiles rather than box-shaped body parts.
- Black mostly straight freeform dreadlocks are modeled over the top/front of the head, with a close fade at the sides.

The face is not recreated with geometric eyes/nose/mouth. It comes from the actual two face texture images in `characters/ishowspeed/textures/maps/`.

## Controls

| Input | Action |
| --- | --- |
| W / A / S / D | Move relative to camera |
| Shift | Sprint |
| Space | Jump |
| Drag mouse | Orbit camera |
| Mouse wheel | Zoom camera |
| Enable mouse look | Lock pointer for mouse-look; press Escape to release |

This is a GTA III-era inspired low-poly browser prototype, not a photorealistic scan or a final Blender-authored GLB. The 3D silhouette, UV texture mapping, rig, and movement are in place for further art refinement.
