# IShowSpeed character

This folder owns the player character. It is isolated from the world and movement code so additional playable characters can be added under characters/ without rewriting the controller.

## Files
- model.js assembles the low-poly 3D body from separate head, hair locks, torso, arms, hands, legs, and shoes.
- materials.js creates the current procedural fabric, skin, hair, and face materials.
- animation.js drives idle, walk, and sprint poses using the model joint pivots.
- index.js is the public character entry point used by the game.

## Visual specification
Black, mostly straight freeform dreadlocks with many locks falling forward from the crown over the forehead; faded sides; natural small eyes; no beard; faint transparent mustache; neutral idle mouth; red shirt, dark pants, and light shoes.

## Asset folders
textures/ is reserved for final painted texture maps. rig/ is reserved for exported skeleton data or a future GLB/GLTF rig. animations/ is reserved for authored animation clips. Current meshes and procedural materials are generated in JavaScript, so the prototype runs without external character downloads.
