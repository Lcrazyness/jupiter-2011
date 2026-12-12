# IShowSpeed player model

The live player model is the rigged, textured GLB at:

`ishowspeed.glb`

It is loaded by `characters/ishowspeed/index.js` with Three.js `GLTFLoader`. The GLB contains the skinned character mesh, embedded textures, one shared humanoid skeleton, and the `Idle`, `Walk`, and `Run` animation clips.

The game uses the model's local +Z direction as forward and normalizes its height to 1.8 world units. Keep the model's embedded textures and animation clips when replacing this file.
