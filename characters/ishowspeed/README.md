# IShowSpeed character

The game character uses the user's uploaded texture sheet as actual image maps. The source is stored at `textures/maps/speed-atlas.webp`; the face is split vertically into two independent images, `head-left.webp` and `head-right.webp`.

## Character files

- `model/build-model.js` — separate 3D head, torso, sleeves, arms, hands, legs, and shoes.
- `materials/index.js` — loads supplied image maps and creates per-region materials.
- `textures/maps/` — source atlas and split left/right face textures.
- `textures/texture-regions.js` — original atlas crop coordinates.
- `rig/create-rig.js` — named character bone hierarchy.
- `animations/controller.js` — idle, walk, sprint, and jump poses.
- `index.js` — public entry point.

## Texture mapping

- Left and right halves of the uploaded face are wrapped onto separate front-left and front-right head shells. The eyes, nose, lips, ears, and front hair visible on the face come from the supplied images, not geometric substitutes.
- Shirt front and back use different torso shells.
- Sleeve panels, arm skin strips, and both hands each use their own source regions.
- Pants waistband, individual front/back trouser panels, shoe sides, shoe tops, and heels each have mapped materials.

The head uses a short egg-shaped low-poly mesh. The torso and limbs use rounded profiles and are separate for animation. Black, mostly straight freeform dreadlocks are modeled over the head-wrap hair silhouette while keeping the face visible.
