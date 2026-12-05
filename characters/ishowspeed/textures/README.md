# IShowSpeed source texture assets

The files under `maps/` are used by the active character model:

- `speed-atlas.webp` — downscaled source atlas for the shirt, sleeves, arms, hands, pants, and shoes.
- `head-left.webp` — left half of the original face/head art.
- `head-right.webp` — right half of the original face/head art.
- `texture-regions.js` — crop coordinates into the atlas.

The face is intentionally two separate image wraps on the front of the head. Do not replace those maps with procedural eye, nose, mouth, or skin geometry.
