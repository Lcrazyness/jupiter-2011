# IShowSpeed player model

The game loads the Rigbake-exported character from:

`ishowspeed-rigged.glb`

The GLB contains one skinned character mesh, a 65-joint humanoid skeleton with finger joints, and four animation clips: `Idle`, `Walk`, `Sprint`, and `Jump`.

The loader keeps the game's outer movement root at floor level and offsets the imported model inside it. This prevents the movement controller's gravity from pulling the model origin below the floor. The animation mixer targets the imported GLTF scene so every skeleton joint remains connected to its animation tracks.

The game normalizes the character to 1.8 world units tall, maps `Sprint` to Shift, and plays `Jump` while airborne. Keep the embedded skeleton, inverse bind matrices, skin weights, and animation clips when replacing this file.
