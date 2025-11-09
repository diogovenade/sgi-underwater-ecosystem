import * as THREE from 'three';
import { Fish } from './Fish.js';

class FishGroup extends THREE.Object3D {

  constructor(properties, boids, activeCamera) {
    super();
    this.mainProperties = properties;
    this.boids = boids;
    this.activeCamera = activeCamera;
    this.fishArray = [];
    this.lodDistances = [0, 60];

    this.boidProperties = {
      cohesion: 2,
      separation: 2,
      alignment: 2,
      moveSpeed: 5,
      awareness: 4
    }

    this.createFish();
  }

  /**
   * Creates a simple box representation for distant fish
   */
  createBasicFish(properties) {
    const geometry = new THREE.BoxGeometry(
      properties.bodyLength,
      properties.bodyWidth,
      properties.bodyWidth,
    );
    const material = new THREE.MeshPhongMaterial({
      color: properties.bodyColor,
      shininess: 30
    });
    return new THREE.Mesh(geometry, material);
  }

  /**
   * Creates animated fish with LOD and keyframe animations
   */
  createFish() {
    for (let i = 0; i < this.mainProperties.numberFish; i++) {
      const fishLOD = new THREE.LOD();

      // Create fish with random parameters
      const fishProperties = {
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

      // Level 0: Detailed fish with skeleton animation
      const detailedFish = new Fish(fishProperties, this.boids, this.mainProperties, this.boidProperties);
      fishLOD.addLevel(detailedFish, this.lodDistances[0]);

      // Level 1: Simple box for distant viewing
      const basicFish = this.createBasicFish(fishProperties);
      fishLOD.addLevel(basicFish, this.lodDistances[1]);

      // fish.skinnedMesh.material.wireframe = true;
      // const skeletonHelper = new THREE.SkeletonHelper(fish);
      // skeletonHelper.material.linewidth = 2; // optional (ignored on some GPUs)
      // this.add(skeletonHelper);

      // Set random position
      fishLOD.position.set(
        (Math.random() - 0.5) * 18,
        -4 + Math.random() * 8,
        (Math.random() - 0.5) * 18
      );

      // Store detailed fish reference for animation
      fishLOD.userData = {
        detailedFish: detailedFish
      };

      if (!this.boids) {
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

          detailedFish.addKeyframe(j * 2, [x, y, z]); // 2s apart between keyframes
        }

        // Loop back to start
        const first = detailedFish.keyframes[0].position;
        detailedFish.addKeyframe(numKeyframes * 2, [first.x, first.y, first.z]);
      }

      this.fishArray.push(fishLOD);
      this.add(fishLOD);
    }
  }

  update(delta) {
    
    if (!this.boids) {
      this.animationTime = (this.animationTime || 0) + delta;
      
      // Animate fish and update LOD
      this.fishArray.forEach(fishLOD => {
        const detailedFish = fishLOD.userData.detailedFish;
        
        // Animate skeleton and keyframes for detailed fish
        detailedFish.animateSkeleton(this.animationTime);
        detailedFish.animateWithKeyframe(this.animationTime);
      });
    } else {
      const detailedFishes = this.fishArray.map(fishLOD => fishLOD.userData.detailedFish);

      for (let i = 0; i < detailedFishes.length; i++) {
          detailedFishes[i].boidProperties = this.boidProperties;
      }

      for (let i = 0; i < detailedFishes.length; i++)
        detailedFishes[i].flock(detailedFishes);

      for (let i = 0; i < detailedFishes.length; i++) {
        detailedFishes[i].updateBoid(delta);
        detailedFishes[i].animateSkeleton((this.animationTime || 0) + delta);
      }  

      this.animationTime = (this.animationTime || 0) + delta;

    }
    
    // Update LOD based on camera distance
    this.fishArray.forEach(fishLOD => {
      fishLOD.update(this.activeCamera);
    });
  }

}

export { FishGroup };