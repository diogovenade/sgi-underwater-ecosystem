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
    
    this.bvhManager = null;
    
    this.allFishGroups = [];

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
   * Set BVH manager for accelerated spatial queries
   */
  setBVHManager(bvhManager) {
    this.bvhManager = bvhManager;
  }

  /**
   * Set all fish groups for cross-group flocking
   */
  setAllFishGroups(fishGroups) {
    this.allFishGroups = fishGroups;
  }

  /**
   * Helper to find fish data by LOD reference
   */
  findFishDataByLOD(lod, groups) {
    for (const group of groups) {
      const found = group.fishArray.find(f => f.lod === lod);
      if (found) return found;
    }
    return null;
  }

  /**
   * Fallback method when BVH is disabled - manually collect nearby entities
   */
  getFallbackNearbyEntities(currentLod, position, maxRange) {
    const radiusSquared = maxRange * maxRange;
    const allFish = [];
    const groupsToCheck = this.allFishGroups.length > 0 ? this.allFishGroups : [this];
    
    // Collect all fish within range
    groupsToCheck.forEach(group => {
      group.fishArray.forEach(f => {
        if (f.lod.uuid !== currentLod.uuid) {
          const distSq = position.distanceToSquared(f.lod.position);
          if (distSq <= radiusSquared) {
            allFish.push(f.lod);
          }
        }
      });
    });
    
    // Check dangerous entities within range
    const nearbyDangers = this.dangerousEntities.filter(danger => {
      const distSq = position.distanceToSquared(danger.position);
      return distSq <= radiusSquared;
    });
    
    // Separate into sharks and submarines
    const sharks = nearbyDangers.filter(d => d.constructor.name === 'Shark');
    const submarines = nearbyDangers.filter(d => d.constructor.name === 'Submarine');
    
    return {
      fish: allFish,
      shark: sharks,
      submarine: submarines
    };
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

      // Calculate flocking forces using BVH-accelerated queries
      for (let fishData of this.fishArray) {
        if (fishData.boid) {
          const position = fishData.lod.position;
          const quaternion = fishData.lod.quaternion;
          const maxRange = Math.max(
            fishData.boid.properties.awareness,
            fishData.boid.properties.dangerAwareness
          );
          
          // Use BVH to find nearby entities by querying indexed objects
          const nearbyEntities = (this.bvhManager && this.bvhManager.enabled)
            ? this.bvhManager.findNearbyEntities(
                position,
                maxRange,
                ['fish', 'shark', 'submarine'],
                fishData.lod.uuid
              )
            : this.getFallbackNearbyEntities(fishData.lod, position, maxRange);
          
          // Combine shark and submarine into dangers array for avoidance
          nearbyEntities.dangers = [
            ...(nearbyEntities.shark || []),
            ...(nearbyEntities.submarine || [])
          ];
          
          // Convert nearby fish to boid format
          const groupsToCheck = this.allFishGroups.length > 0 ? this.allFishGroups : [this];
          const nearbyBoids = nearbyEntities.fish
            .map(f => {
              const fishArray = this.findFishDataByLOD(f, groupsToCheck);
              return fishArray ? {
                position: f.position,
                quaternion: f.quaternion,
                boidBehavior: fishArray.boid
              } : null;
            })
            .filter(b => b !== null);
          
          fishData.boid.calculateFlockingForces(position, quaternion, nearbyBoids);
          fishData.boid.calculateDangerAvoidance(position, nearbyEntities.dangers);
          fishData.boid.calculateBoundaryForces(position);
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