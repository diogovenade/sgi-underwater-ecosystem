import * as THREE from 'three';
import { Fish } from './Fish.js';
import { BoidBehavior } from '../utils/BoidBehavior.js';
import { LODManager } from '../utils/LODManager.js';
import { getRandomColor } from '../utils/utils.js';
import { KeyframeAnimator } from '../utils/KeyframeAnimator.js';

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

    // Keyframe movement (non-boid)
    this.keyframeAnimators = [];
    this.baseSchoolPath = null;

    this.createFishes();
  }

  /**
   * Build a "school path" and per-fish variations (non-boid movement).
   */
  initKeyframeSchoolPath() {
    const ws = this.properties.worldSize;

    // Aquarium bounds (centered at origin)
    const bounds = {
      x: ws * 2,
      y: ws,
      z: ws * 2
    };

    const halfX = bounds.x / 2 - 2;
    const halfY = bounds.y / 2 - 2;
    const halfZ = bounds.z / 2 - 2;

    // Base path: circular loop
    const numPoints = 28;
    const duration = 18 + Math.random() * 10;

    const maxRadius = Math.max(3, Math.min(halfX, halfZ));
    const radius = Math.max(3, maxRadius * (0.35 + Math.random() * 0.25));

    const centerX = (Math.random() * 2 - 1) * Math.max(0, halfX - radius);
    const centerZ = (Math.random() * 2 - 1) * Math.max(0, halfZ - radius);
    const baseHeight = (Math.random() * 2 - 1) * Math.max(0, halfY - 2);

    const baseOffset = new THREE.Vector3(centerX, 0, centerZ);

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    const rawPath = KeyframeAnimator.generateCircularPath(radius, baseHeight, numPoints, duration);
    const timeOffset = rawPath.length > 0 ? rawPath[0].time : 0;

    const basePath = rawPath.map(kf => {
      const p = kf.position.clone().add(baseOffset);

      p.x = clamp(p.x, -halfX, halfX);
      p.y = clamp(p.y, -halfY, halfY);
      p.z = clamp(p.z, -halfZ, halfZ);

      return { position: p, time: kf.time - timeOffset };
    });

    this.baseSchoolPath = basePath;
  }

  /**
   * Creates fish with LOD and optional boid behavior
   */
  createFishes() {
    const fishColor = getRandomColor(); // so all fish from a fish group have the same color

    if (!this.useBoids) {
      this.initKeyframeSchoolPath();
    }

    for (let i = 0; i < this.properties.numberFish; i++) {
      const fishLOD = this.createFishLOD(fishColor);
      
      const boidBehavior = this.useBoids 
        ? new BoidBehavior(this.properties.worldSize, this.boidProperties)
        : null;

      let animator = null;

      if (!this.useBoids && this.baseSchoolPath) {
        // Spread fish around the school path
        const offset = new THREE.Vector3(
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 4
        );

        const path = KeyframeAnimator.generateSimilarPath(this.baseSchoolPath, offset, 1.2);

        animator = new KeyframeAnimator(fishLOD, path);
        animator.loop = true;
        animator.setSpeed(0.9 + Math.random() * 0.3);
        animator.start();

        // Start at first keyframe to avoid popping from the random LOD position
        if (path.length > 0) {
          fishLOD.position.copy(path[0].position);
        }

        this.keyframeAnimators.push(animator);
      }

      const fishData = {
        lod: fishLOD,
        boid: boidBehavior,
        animator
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
    
    // Create all LOD levels - enable shader for detailed fish
    const detailedFish = Fish.createDetailed({
      color: fishColor,
      rand: fishRand,
      useShader: true  // Enable procedural shader
    });
    detailedFish.scale.setScalar(0.15);
    
    const mediumFish = Fish.createMedium({ color: fishColor });
    const simpleFish = Fish.createSimple({ color: fishColor });
    
    const levels = [detailedFish, mediumFish, simpleFish];
    const lod = lodManager.createLOD(levels);
    
    // Set random position (used for boids; keyframes will override on first update)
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
   * Update all fish (movement, animation, LOD)
   */
  update(delta) {
    this.time += delta;

    if (!this.useBoids) {
      // Keyframe-animated movement
      for (let fishData of this.fishArray) {
        if (fishData.animator) {
          fishData.animator.update(this.time);
        }

        // Skeleton animation only when close (LOD 0)
        if (fishData.lod.getCurrentLevel() === 0) {
          const detailedFish = fishData.lod.levels[0].object;
          if (detailedFish.animateSkeleton) {
            detailedFish.animateSkeleton(this.time);
          }
        }
      }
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
          const nearbyEntities = (this.bvhManager.enabled)
            ? this.bvhManager.findNearbyEntities(
                position,
                maxRange,
                ['fish', 'shark', 'submarine'],
                fishData.lod.uuid
              )
            : this.bvhManager.getFallbackNearbyEntities(this, fishData.lod, position, maxRange);
          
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
    }

    // Update LOD based on camera distance
    for (let fishData of this.fishArray) {
      fishData.lod.update(this.activeCamera);
    }
  }
}

export { FishGroup };