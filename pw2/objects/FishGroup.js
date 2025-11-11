import * as THREE from 'three';
import { FishLOD } from './FishLOD.js';

class FishGroup extends THREE.Object3D {

  constructor(properties, boids, activeCamera) {
    super();
    this.mainProperties = properties;
    this.boids = boids;
    this.activeCamera = activeCamera;
    this.fishArray = [];

    this.boidProperties = {
      cohesion: 2,
      separation: 2,
      alignment: 2,
      maxSpeed: 5,
      awareness: 4
    }

    this.time = 0;

    this.createFishes();
  }

  /**
   * Creates animated fish with LOD and keyframe animations
   */
  createFishes() {
    for (let i = 0; i < this.mainProperties.numberFish; i++) {
      const fishLOD = new FishLOD(this.mainProperties.worldSize, this.boids, this.boidProperties);

      this.fishArray.push(fishLOD);
      this.add(fishLOD);
    }
  }

  update(delta) {    
    if (!this.boids) {
      // TODO
    } else {
      for (let i = 0; i < this.fishArray.length; i++) {
          this.fishArray[i].boidProperties = this.boidProperties;
      }

      for (let i = 0; i < this.fishArray.length; i++)
        this.fishArray[i].flock(this.fishArray);

      for (let i = 0; i < this.fishArray.length; i++) {
        this.fishArray[i].updateBoid(delta);
        if (this.fishArray[i].getCurrentLevel() == 0) {
          this.fishArray[i].animateSkeleton(this.time);
        }
      }  

      this.time = (this.time || 0) + delta;

    }
    
    // Update LOD based on camera distance
    this.fishArray.forEach(fishLOD => {
      fishLOD.update(this.activeCamera);
    });
  }

}

export { FishGroup };