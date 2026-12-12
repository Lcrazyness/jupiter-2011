# IShowSpeed player model

The live player model is:

`ishowspeed3d-textured-compressed-1-pack.glb`

It is loaded by `characters/ishowspeed/index.js` with Three.js `GLTFLoader`. The GLB contains the skinned character mesh, embedded textures, one shared humanoid skeleton, and the `Walk`, `Run`, and `Idle` animation clips.

The game uses the model's local +Z direction as forward and normalizes its height to 1.8 world units. Keep the embedded textures and animation clips when replacing this file.
