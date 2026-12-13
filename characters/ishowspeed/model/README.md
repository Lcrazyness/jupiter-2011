# IShowSpeed player model

The game loads the repaired Rigbake-exported character from:

`ishowspeed-rigged-fixed.glb`

Place the binary file in this directory. It contains the restored T-pose character geometry, skin weights, 65-joint humanoid skeleton with finger joints, and four animation clips: `Idle`, `Walk`, `Sprint`, and `Jump`.

The game loader measures the skinned mesh's bind-pose vertex positions, keeps the outer movement root at floor level, and runs the animation mixer on the imported GLTF scene. The game maps `Sprint` to Shift and plays `Jump` while airborne. Keep the geometry, inverse bind matrices, skin weights, and animation clips together when replacing this file.
