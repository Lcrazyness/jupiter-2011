# IShowSpeed character

This is a self-contained playable character. The shared player controller and camera never import code from this folder; the game loads the character through `index.js`.

## Folder layout

- `model/build-model.js` — assembles individual 3D mesh pieces.
- `materials/index.js` — defines the character's low-poly materials.
- `textures/create-textures.js` — builds the shirt, pants, and shoe texture maps at runtime.
- `rig/create-rig.js` — creates the character's named bone hierarchy.
- `animations/controller.js` — idle, walk, sprint, and jump pose controller.
- `index.js` — public entry point used by the game.

## Character design

The model is made from separate head, dreadlock, torso, upper/lower arm, hand, upper/lower leg, and shoe meshes. The face is oriented toward local +Z. The hair is black with dense, mostly straight freeform dreadlocks coming from the crown and falling forward over the forehead, with a short faded side cut. The face has small natural eyes, no beard, a very faint mustache, and a neutral mouth at idle.

The clothing textures are currently generated procedurally in the browser so the character works without external downloads. The texture folder is where final hand-painted maps/UV atlases can replace them later.

## Adding another character

Create another sibling folder under `characters/` with the same public `index.js` contract: export a function returning `{ group, animate }`. Keep its mesh, materials, rig, textures, and animation controller in that character's own folder.
