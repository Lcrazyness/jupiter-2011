# Character animation system

The player combines the GLB's base locomotion clips with custom procedural bone animations.

## Imported locomotion
The rigged GLB supplies `Idle`, `Walk`, `Sprint`, and `Jump`. The loader removes the `Hips.position` root-motion track so world movement and jumping remain controlled by the game movement controller.

## Rig-aware custom gestures
`animation-system.js` uses the imported skeleton's actual child-joint directions to aim the upper arm and forearm segments. This avoids guessing rotation axes for the arm pose.

The Rigbake finger chains run predominantly along local X. Finger curl is therefore applied around local Y (with mirrored signs for left and right hands), rather than rotating around the finger's lengthwise axis.

Keyboard gestures:
- `1`: wave (raises the right arm and waves the wrist)
- `2`: point (aims the right arm forward and extends the index finger)
- `3`: fist (brings both arms forward and curls both hands)
- `4`: thumbs up (raises the right hand and curls the other fingers)
- `5`: peace sign (extends index and middle fingers)
- `6`: open hands
- `0`: clear the custom gesture

All gestures fade between poses. Locomotion remains controlled by the imported animation clips and the game movement controller.

## Runtime API
The active character exposes the system at `window.Jupiter2011.character.animations`:
- `play(name, options)` — play a registered animation.
- `setPose(name, fadeSeconds)` — apply a non-looping pose.
- `stop(fadeSeconds)` — fade the custom layer away.
- `register(name, definition)` — add custom keyframed bone rotations or direction tracks.
- `list()` — list registered animation names.
- `getBoneNames()` — list bone names in the loaded rig.

Custom rotation tracks use radians and seconds: `tracks: { Head: [[0, [0, 0, 0]], [0.5, [0.25, 0, 0]]] }`.

Direction tracks aim a bone's child segment in character-local space: `directions: { RightArm: [[0, [-0.1, 0.8, 0.5]]] }`.

Finger curls are specified in radians per side, for example `fingerCurls: { Right: { default: 1.1, Index: 0 } }`.