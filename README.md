# SGI 2025/2026

## M.EIC005 (Interactive Graphics Systems)

This repository contains the practical works developed for the [Interactive Graphics Systems](https://sigarra.up.pt/feup/en/ucurr_geral.ficha_uc_view?pv_ocorrencia_id=560269) course.

## Group T06G06
| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| Bernardo Costa        | 202207579 | up202207579@up.pt               |
| Diogo Venade         | 202207805 | up202207805@up.pt                |
| Vasco Costa         | 202109923 | up202109923@up.pt                |

----

# PW2 - Underwater ecosystem

## Design Choices, Optimizations, Shader Implementations, and Limitations

### Design Choices
- **Modular Structure:** The project is organized into logical folders (objects, utils, shaders) to separate scene objects, utility classes, and custom shaders for maintainability and clarity.
- **Procedural Content:** Many scene elements (fish, seaweed, marine snow, sand particles) are generated procedurally for variety and performance.
- **Post-Processing Effects:** Visual enhancements such as color tint, vignette, scratch overlay, and crosshair are implemented using custom post-processing passes (utils/PostProcessingManager.js).

### Optimizations
- **BVH Acceleration:** A custom BVH manager (utils/BVHManager.js) is used for efficient spatial queries, improving performance for collision and proximity checks.
- **Level of Detail (LOD):** Fish, corals and bubbles use LOD (utils/LODManager.js) to reduce geometry complexity based on camera distance.
- **Instancing and BufferGeometry:** Particle systems (marine snow, sand) use `BufferGeometry` and instancing for efficient rendering of large numbers of particles.

### Shader Implementations
- **Fish Skin Shader:** Custom GLSL shaders (shaders/FishShader.js) generate procedural patterns on fish bodies using Perlin noise for natural variation.
- **Shield Effect:** The submarine’s shield uses a custom shader with Fresnel and animated pulse effects (objects/Submarine.js).
- **Post-Processing Shaders:** Color tint, vignette, scratch, and crosshair overlays are implemented as custom `ShaderPass`es (utils/ColorTintPass.js, utils/CircularVignettePass.js, utils/ScratchOverlayPass.js, utils/CrosshairOverlayPass.js).

### Known Limitations
- **Boids Movement:** The boids movement does not always look fully natural and is highly sensitive to flocking parameter changes, which can lead to unrealistic or erratic behavior.
- **Perlin Noise Quality:** The Perlin noise used for procedural textures could be visually improved for more natural and appealing results.
- **Performance:** While several optimizations are in place, the frame rate can drop to poor levels, especially on less powerful hardware and when using cameras other than 'Perspective'.

## Distribution of Work

The tasks developed by each member aren't mutually exclusive and ocasionally overlapped, but overall these were the main areas for which each student was more responsible for:

- **Bernardo Costa:** Basic scene setup, stochastic L-systems, seaweed and corals (incl. animation), submarine movement, BVH, textures, shield and periscope HUD, cameras
- **Diogo Venade:** Basic scene setup, LOD, submarine, rocks, flocking/boids (incl. avoidance), Perlin Noise shader, lighting and shadows (week 8), marine snow
- **Vasco Costa:** Basic scene setup, fish geometry, fish animation, keyframe animator, submarine, video texture, periscope HUD, bubbles, seabed/terrain, shark

## Screenshots

## Screenshots

![Screenshot 1](pw2/screenshots/s1.png)
![Screenshot 2](pw2/screenshots/s2.png)
![Screenshot 3](pw2/screenshots/s3.png)
![Screenshot 4](pw2/screenshots/s4.png)
![Screenshot 5](pw2/screenshots/s5.png)
![Screenshot 6](pw2/screenshots/s6.png)
