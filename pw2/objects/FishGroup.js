import * as THREE from 'three';
import { Fish } from './Fish.js';
import { BoidBehavior } from '../utils/BoidBehavior.js';
import { LODManager } from '../utils/LODManager.js';
import { getRandomColor } from '../utils/utils.js';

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
      awareness: 4,
      dangerAwareness: 8,
      dangerAvoidance: 12
    };

    this.time = 0;
    
    // Array to store dangerous entities
    this.dangerousEntities = [];

    this.createFishes();
  }

  /**
   * Creates fish with LOD and optional boid behavior
   */
  createFishes() {
    const fishColor = getRandomColor(); // so all fish from a fish group have the same color
    for (let i = 0; i < this.properties.numberFish; i++) {
      const fishLOD = this.createFishLOD(fishColor);
      
      const boidBehavior = this.useBoids 
        ? new BoidBehavior(this.properties.worldSize, this.boidProperties)
        : null;
      
      const fishData = {
        lod: fishLOD,
        boid: boidBehavior
      };

      this.fishArray.push(fishData);
      this.add(fishLOD);
    }
  }

  /**
   * Creates a fish LOD object with all detail levels
   */
  createFishLOD(fishColor) {
    const lodManager = new LODManager(LODManager.getFishDistances());
    const fishRand = 1 + (Math.random() * 1.5);
    
    // Create all LOD levels
    const detailedFish = Fish.createDetailed({
      color: fishColor,
      rand: fishRand
    });
    detailedFish.scale.setScalar(0.15);
    
    const mediumFish = Fish.createMedium({ color: fishColor });
    const simpleFish = Fish.createSimple({ color: fishColor });
    
    const levels = [detailedFish, mediumFish, simpleFish];
    const lod = lodManager.createLOD(levels);
    
    // Set random position
    lod.position.set(
      (Math.random() - 0.5) * 2 * this.properties.worldSize,
      -4 + Math.random() * this.properties.worldSize,
      (Math.random() - 0.5) * 2 * this.properties.worldSize
    );
    
    return lod;
  }

  /**
   * Set dangerous entities (submarine, shark, etc.)
   */
  setDangerousEntities(entities) {
    this.dangerousEntities = entities;
  }

  /**
   * Update all fish (movement, animation, LOD)
   */
  update(delta) {
    if (!this.useBoids) {
      // TODO: Implement non-boid movement
    } else {
      // Update boid properties
      for (let fishData of this.fishArray) {
        if (fishData.boid) {
          fishData.boid.updateProperties(this.boidProperties);
        }
      }

      // Calculate flocking forces
      for (let fishData of this.fishArray) {
        if (fishData.boid) {
          // Create array of boid objects with required structure
          const allBoids = this.fishArray.map(f => ({
            position: f.lod.position,
            quaternion: f.lod.quaternion,
            boidBehavior: f.boid
          }));
          
          fishData.boid.calculateFlockingForces(
            fishData.lod.position, 
            fishData.lod.quaternion, 
            allBoids
          );
          
          // Calculate danger avoidance forces
          fishData.boid.calculateDangerAvoidance(
            fishData.lod.position,
            this.dangerousEntities
          );
          
          fishData.boid.calculateBoundaryForces(fishData.lod.position);
        }
      }

      // Update positions and animate
      for (let fishData of this.fishArray) {
        if (fishData.boid) {
          fishData.boid.update(delta, fishData.lod.position, fishData.lod.quaternion);
        }
        
        if (fishData.lod.getCurrentLevel() === 0) {
          // Only animate skeleton for close fish (LOD level 0)
          const detailedFish = fishData.lod.levels[0].object;
          if (detailedFish.animateSkeleton) {
            detailedFish.animateSkeleton(this.time);
          }
        }
      }

      this.time += delta;
    }

    // Update LOD based on camera distance
    for (let fishData of this.fishArray) {
      fishData.lod.update(this.activeCamera);
    }
  }

}

export { FishGroup };