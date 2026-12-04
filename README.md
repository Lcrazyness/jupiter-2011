# Jupiter Incident 2011

A browser-based 3D open-world prototype inspired by the fictional Jupiter Incident 2011 meme. The visual target is early-2000s, low-poly console graphics with a simple third-person player foundation.

## Play

Open `index.html` through GitHub Pages or run a local static web server from the repository root. Three.js 0.160.0 is loaded from jsDelivr, so an internet connection is required.

## Project structure

```
jupiter-2011/
├── index.html
├── styles/
│   └── game.css
├── src/
│   ├── main.js
│   ├── player/
│   │   ├── movement-controller.js
│   │   └── third-person-camera.js
│   ├── ui/
│   │   └── hud.js
│   └── world/
│       ├── create-baseplate.js
│       └── create-world.js
└── characters/
    ├── README.md
    └── ishow speed/
        ├── index.js
        ├── model/
        ├── materials/
        ├── rig/
        ├── animations/
        └── textures/
```

Each playable character owns its own model, materials, rig, animation controller, and texture assets. Reusable movement, camera, HUD, and world systems stay outside the character folders.

## Current playable prototype

- Real Three.js 3D low-poly IShowSpeed character assembled from separate meshes.
- Black freeform dreadlocks hanging forward, a faded side cut, small eyes, no beard, faint mustache, and neutral idle mouth.
- Named bone hierarchy with independently animated arms, elbows, legs, knees, ankles, spine, and head.
- Runtime texture maps for the red shirt, pants, and shoes.
- Textured 100 × 100 baseplate playground, spawn marker, crates, and light poles.
- Third-person camera with drag orbit, optional pointer-lock mouse look, and scroll-wheel zoom.
- Camera-relative movement, sprinting, jumping, and idle/walk/sprint/jump animation states.

## Controls

| Input | Action |
| --- | --- |
| W / A / S / D | Move relative to camera |
| Shift | Sprint |
| Space | Jump |
| Drag mouse | Orbit camera |
| Mouse wheel | Zoom camera |
| Enable mouse look | Lock pointer for mouse-look; press Escape to release |

This is the playable foundation. The character is currently assembled procedurally in Three.js; a final hand-painted UV atlas, Blender-authored weighted rig/GLB, and full open-world systems are future asset steps.
