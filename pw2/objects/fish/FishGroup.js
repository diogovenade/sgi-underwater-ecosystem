import * as THREE from 'three';
import { FishWithProperties } from './FishWithProperties.js';

class FishGroup extends THREE.Group {
  constructor(properties, useBoids, activeCamera) {
    super();
    
    this.properties = properties;
    this.useBoids = useBoids;
    this.activeCamera = activeCamera;
    this.fishArray = [];

    this.boidProperties = {
      cohesion: 2,
      separation: 2.2,
      alignment: 2,
      maxSpeed: 5,
      awareness: 4
    };

    this.time = 0;

    this.createFishes();
  }

  /**
   * Creates fish with LOD and optional boid behavior
   */
  createFishes() {
    for (let i = 0; i < this.properties.numberFish; i++) {
      const fishWithProperties = new FishWithProperties(
        this.properties.worldSize,
        this.useBoids,
        this.boidProperties
      );

      this.fishArray.push(fishWithProperties);
      this.add(fishWithProperties);
    }
  }

  /**
   * Update all fish (movement, animation, LOD)
   */
  update(delta) {
    if (!this.useBoids) {
      // TODO
    } else {
      for (let fish of this.fishArray) {
        fish.updateBoidProperties(this.boidProperties);
      }

      for (let fish of this.fishArray) {
        fish.flock(this.fishArray); // Calculate flocking forces
      }

      for (let fish of this.fishArray) {
        fish.updateBoid(delta); // Update positions and animate
        
        if (fish.getCurrentLevel() === 0) {
          fish.animateSkeleton(this.time); // Only animate skeleton for close fish (LOD level 0)
        }
      }

      this.time += delta;
    }

    // Update LOD based on camera distance
    for (let fish of this.fishArray) {
      fish.update(this.activeCamera);
    }
  }

}

export { FishGroup };