# Character animation system

The player combines the GLB's base locomotion clips with custom procedural bone animations.

## Imported locomotion
The rigged GLB supplies Idle, Walk, Sprint, and Jump. The loader removes the Hips.position root-motion track so world movement and jumping remain controlled by the game movement controller.

## Custom gestures
animation-system.js layers keyframed local-bone rotation offsets on top of the active GLB clip. It indexes the actual bones in the imported Rigbake skeleton, including the finger joints, and crossfades between custom animations.

Keyboard controls:
- 1: looping wave
- 2: point
- 3: two-handed fist
- 4: thumbs up
- 5: peace sign
- 6: open both hands
- 0: clear the custom gesture

Pressing the active gesture key again also fades it out. Locomotion continues underneath the upper-body and finger gesture.

## Runtime API
The active character exposes the animation system at window.Jupiter2011.character.animations:
- play(name, options) — play a registered animation.
- setPose(name, fadeSeconds) — apply a non-looping pose.
- stop(fadeSeconds) — fade the custom layer away.
- register(name, definition) — add a custom keyframed animation.
- list() — list registered animation names.
- getBoneNames() — list bone names found in the loaded rig.

Custom animation definitions use radians for Euler rotations and seconds for keyframe times. The tracks object maps each exact bone name to an array of [time, [x, y, z]] keyframes.