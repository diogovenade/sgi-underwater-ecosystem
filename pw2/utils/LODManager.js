import * as THREE from 'three';

/**
 * Manages Level of Detail transitions for objects
 */
class LODManager {
    
  constructor(distances = [0, 40, 80]) {
    this.distances = distances;
  }

  /**
   * Create and configure an LOD object with multiple detail levels
   * @param {Array<THREE.Object3D>} levels - Array of meshes/objects for each LOD level
   */
  createLOD(levels) {
    const lod = new THREE.LOD();

    // autoUpdate disabled by default!
    lod.autoUpdate = false

    levels.forEach((level, index) => {
      if (level && this.distances[index] !== undefined) {
        lod.addLevel(level, this.distances[index]);
      }
    });

    return lod;
  }

  /**
   * Get recommended distances for fish LOD
   */
  static getFishDistances() {
    return [0, 40, 80];
  }

  /**
   * Update LOD based on camera distance
   */
//   update(lod, camera) {
//     lod.update(camera);
//   }
}

export { LODManager };
