import * as THREE from 'three';
import { getRandomColor } from '../../utils/utils.js';
import { Fish } from './Fish.js';
import { BoidBehavior } from '../../utils/BoidBehavior.js';
import { LODManager } from '../../utils/LODManager.js';

class FishWithProperties extends THREE.LOD {
  constructor(worldSize, useBoids = false, boidProperties = {}) {
    super();

    this.worldSize = worldSize;
    this.lodDistances = LODManager.getFishDistances();

    this.position.set(
      (Math.random() - 0.5) * 2 * this.worldSize,
      -4 + Math.random() * this.worldSize,
      (Math.random() - 0.5) * 2 * this.worldSize
    );

    if (useBoids) {
      this.boidBehavior = new BoidBehavior(worldSize, boidProperties);
    }

    this.createLODLevels();
  }

  createLODLevels() {
    const fishColor = getRandomColor();
    const fishRand = 1 + (Math.random() * 1.5);

    // Level 0
    const detailedFish = Fish.createDetailed({
      color: fishColor,
      rand: fishRand
    });
    detailedFish.scale.setScalar(0.15);
    this.addLevel(detailedFish, this.lodDistances[0]);

    // Level 1
    const mediumFish = Fish.createMedium({ color: fishColor });
    this.addLevel(mediumFish, this.lodDistances[1]);

    // Level 2
    const simpleFish = Fish.createSimple({ color: fishColor });
    this.addLevel(simpleFish, this.lodDistances[2]);
  }

  // for LOD level 0
  animateSkeleton(time) {
    if (this.levels[0] && this.levels[0].object.animateSkeleton) { // double confirmation (here and in FishGroup)
      this.levels[0].object.animateSkeleton(time);
    }
  }

  flock(allFish) {
    if (!this.boidBehavior) return;

    this.boidBehavior.calculateFlockingForces(this.position, this.quaternion, allFish);
    this.boidBehavior.calculateBoundaryForces(this.position);
  }

  updateBoid(delta) {
    if (!this.boidBehavior) return;

    this.boidBehavior.update(delta, this.position, this.quaternion);
  }

  updateBoidProperties(properties) {
    if (this.boidBehavior) {
      this.boidBehavior.updateProperties(properties);
    }
  }
}

export { FishWithProperties };
