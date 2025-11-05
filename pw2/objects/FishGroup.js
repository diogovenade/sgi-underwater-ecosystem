import * as THREE from 'three';
import { Fish } from './Fish.js';

class FishGroup extends THREE.Object3D {

  constructor(contents) {
    super();
    this.contents = contents;
    this.fishArray = [];
    this.animationTime = 0;
    this.createFish();
  }

  /**
   * Creates animated fish
   */
  createFish() {
    for (let i = 0; i < 15; i++) {
      // Create fish with random parameters
      const fishOptions = {
        bodyLength: 0.8 + Math.random() * 0.4,
        bodyWidth: 0.5 + Math.random() * 0.3,
        bodyHeight: 0.3 + Math.random() * 0.2,
        tailLength: 0.4 + Math.random() * 0.4,
        tailWidth: 0.4 + Math.random() * 0.2,
        dorsalFinHeight: 0.2 + Math.random() * 0.2,
        dorsalFinLength: 0.3 + Math.random() * 0.2,
        bellyFinLength: 0.15 + Math.random() * 0.1,
        bellyFinWidth: 0.1 + Math.random() * 0.1,
        bodyColor: [0xFF4500, 0xFF6347, 0xFFD700, 0x32CD32, 0x4169E1, 0xFF1493, 0x00CED1][Math.floor(Math.random() * 7)],
        finColor: [0xFF4500, 0xFF6347, 0xFFD700, 0x32CD32, 0x4169E1, 0xFF1493, 0x00CED1][Math.floor(Math.random() * 7)]
      };

      const fish = new Fish(fishOptions);

      // fish.skinnedMesh.material.wireframe = true;
      // const skeletonHelper = new THREE.SkeletonHelper(fish);
      // skeletonHelper.material.linewidth = 2; // optional (ignored on some GPUs)
      // this.add(skeletonHelper);

      // Set random position and movement properties
      fish.position.set(
        (Math.random() - 0.5) * 18,
        -4 + Math.random() * 8,
        (Math.random() - 0.5) * 18
      );

      fish.userData = {
        speed: 0.01 + Math.random() * 0.02,
        radius: 3 + Math.random() * 5,
        angle: Math.random() * Math.PI * 2,
        verticalOffset: Math.random() * 2 - 1,
        initialY: fish.position.y
      };

      // Generate circular path with vertical motion
      const numKeyframes = 8;
      const radius = 3 + Math.random() * 4;
      const center = new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        -2 + Math.random() * 4,
        (Math.random() - 0.5) * 12
      );

      // Vertical motion variation
      const verticalAmplitude = Math.random();
      const verticalFrequency = 1 + Math.random();

      // Create circle keyframes
      for (let j = 0; j < numKeyframes; j++) {
        const angle = (j / numKeyframes) * Math.PI * 2;
        const x = center.x + Math.cos(angle) * radius;
        const z = center.z + Math.sin(angle) * radius;
        const y = center.y + Math.sin(angle * verticalFrequency) * verticalAmplitude;

        fish.addKeyframe(j * 2, [x, y, z]); // 2s apart between keyframes
      }

      // Loop back to start
      const first = fish.keyframes[0].position;
      fish.addKeyframe(numKeyframes * 2, [first.x, first.y, first.z]);


      this.fishArray.push(fish);
      this.add(fish);
    }
  }

  update(t) {
    // Animate fish
    this.fishArray.forEach(fish => {
      fish.animateSkeleton(t)
      fish.animateWithKeyframe(t)
    });
  }

}

export { FishGroup };