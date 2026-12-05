# IShowSpeed source texture assets

The active character loads individual image maps from `maps/`:

- `speed-atlas.webp` — shirt front/back, sleeves, arm strips, pants, and shoe regions.
- `head-left.webp` and `head-right.webp` — the two halves of the original head/face sheet. Each image wraps a complete left or right hemisphere from the front centre seam, around the side, to the rear centre seam.
- `hand-left.webp` and `hand-right.webp` — separate hand images with their dark source background removed. They are vertically oriented so the wrist joins the forearm at the top and the fingers point down.

`texture-regions.js` contains only regions that are still cropped from the clothing atlas. The face and hand images load directly as their own maps.
