# Characters

Every playable character belongs in a separate folder under this directory.

Example:
```
characters/
  README.md
  ishow speed/
    README.md
    model/
    materials/
    rig/
    animations/
    textures/
```

Character-specific meshes, materials, rig data, animation controllers, and texture generation stay inside that character's folder. Shared systems such as player movement, camera, and world logic stay in `src/` and should not contain character-specific model code.
