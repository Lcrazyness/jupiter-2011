# Character animations

## Imported locomotion
The rigged GLB provides the base `Idle`, `Walk`, `Sprint`, and `Jump` animation clips.

The loader removes the imported `Hips.position` root-motion tracks from these clips. Character translation and jumping are controlled by the game's movement controller, while the clips animate the skeleton in place. This prevents the character from drifting or moving on its own.

## Custom bone gestures
`custom-poses.js` layers procedural local-bone rotations on top of the active GLB animation after each mixer update. It uses the Rigbake bone names, including individual finger joints.

Controls:
- `1`: wave
- `2`: point
- `3`: fist
- `4`: thumbs up
- `0`: return to the base animation

Number keys toggle a gesture on/off. The first version targets the character's right arm and hand. Gesture blending fades in and out rather than snapping instantly.
