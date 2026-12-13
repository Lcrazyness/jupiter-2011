# IShowSpeed player model

The game loads the Rigbake-exported character from:

`ishowspeed-rigged.glb`

Place the binary file in this directory. It contains one skinned character mesh, a 65-joint humanoid skeleton with finger bones, and four animation clips: `Idle`, `Walk`, `Sprint`, and `Jump`.

The game loader maps `Sprint` to the sprint movement state and plays `Jump` while the player is airborne. The model is normalized to 1.8 world units tall and grounded automatically. Keep the embedded skeleton, skin weights, and animations when exporting or replacing this file.
