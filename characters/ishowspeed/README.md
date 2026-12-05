# IShowSpeed character

This character is a self-contained low-poly 3D model. The shared player controller and camera load it through `index.js`.

## Character files

- `model/build-model.js` — rounded, individually assembled body meshes and face.
- `materials/index.js` — assigns the matching material to every body-part group.
- `textures/create-textures.js` — generates skin, hair, shirt, sleeve, pants, and shoe texture maps.
- `rig/create-rig.js` — named bone hierarchy for head, torso, arms, hands, legs, and feet.
- `animations/controller.js` — idle, walk, sprint, and jump poses.
- `index.js` — public entry point used by the game.

## Modeling and texture layout

The head uses a short egg-shaped profile rather than a tall sphere. The torso is a custom rounded ring mesh with UVs, wider at the chest and tapering toward the waist. Arms and legs use rounded capsule meshes, with separate palms, fingers, and shoes.

Textures are assigned by body part:
- Skin texture: head, neck, ears, arms, and hands.
- Hair texture: scalp, individual dreadlocks, and eyebrows; fade texture: closely cropped side hair.
- Shirt texture: torso.
- Plain shirt fabric: sleeves.
- Pants texture: hips, thighs, and lower legs.
- Shoe texture: shoe uppers, with a separate sole material.

The face is oriented toward local +Z. Hair remains black, with dense mostly straight freeform dreadlocks falling forward over the forehead and a short fade on the sides. The face has small eyes, no beard, a faint mustache, and a neutral idle mouth.

The current texture maps are generated in the browser to keep the prototype self-contained. They can later be replaced by hand-painted UV texture images without changing the player controls or rig contract.
