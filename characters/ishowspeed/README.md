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
- Sleeve panels and arm skin strips use their own atlas regions. Each full hand image is a dedicated transparent map, stretched over a correctly oriented palm/hand surface with no black source background; the fingers hang down from the wrist.
- Pants waistband, individual front/back trouser panels, shoe sides, shoe tops, and heels each have mapped materials.

The head uses a short egg-shaped low-poly mesh. The split face wraps supply the front hairline and facial details; a shallow, atlas-textured crown and a few side locks provide scalp depth without creating a large black helmet. The thigh meshes are offset from the hip pivots to meet the knee/shin meshes, and the shoulder sleeves overlap the torso so the body reads as one connected character.
