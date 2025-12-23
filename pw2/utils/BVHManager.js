import * as THREE from 'three';
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';

class BVHManager {
  constructor() {
    THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
    THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
    THREE.Mesh.prototype.raycast = acceleratedRaycast;

    this.indexedObjects = new Map(); // Map of object UUID to BVH info
    this.objectsByType = new Map(); // Map of object type to array of objects
    this.enabled = true;
  }

  /**
   * Index a single object with BVH
   * @param {THREE.Object3D} object - The object to index
   * @param {string} objectType - Optional type classification for the object
   */
  indexObject(object, objectType = 'default') {
    if (!this.enabled) return;

    // For non-mesh objects (like LOD or Group), index the parent object itself
    if (!object.isMesh) {
      // Compute bounding box for the entire object hierarchy
      // But exclude objects marked to be ignored for bounding box
      const boundingBox = new THREE.Box3();
      
      // Custom bounding box computation that respects userData.ignoreForBoundingBox
      object.traverse((child) => {
        if (child.userData.ignoreForBoundingBox) {
          return; // Skip this child
        }
        if (child.isMesh) {
          const meshBox = new THREE.Box3().setFromObject(child);
          boundingBox.union(meshBox);
        }
      });
      
      // If boundingBox is still empty, fall back to setFromObject
      if (boundingBox.isEmpty()) {
        boundingBox.setFromObject(object);
      }

      this.indexedObjects.set(object.uuid, {
        object: object,
        type: objectType,
        boundsTree: null,
        boundingBox: boundingBox,
        indexedAt: Date.now()
      });

      if (!this.objectsByType.has(objectType)) {
        this.objectsByType.set(objectType, []);
      }
      this.objectsByType.get(objectType).push(object);
    }

    // Also traverse and index mesh children for raycasting
    object.traverse((child) => {
      // Skip objects marked to be ignored
      if (child.userData.ignoreForBoundingBox) {
        return;
      }
      
      if (child.isMesh && child.geometry) {
        if (!child.geometry.boundsTree) {
          child.geometry.computeBoundsTree({
            maxLeafTris: 10, // Maximum triangles per leaf node
            strategy: 0, // SAH (Surface Area Heuristic) splitting strategy
          });
        }

        if (!child.geometry.boundingBox) {
          child.geometry.computeBoundingBox();
        }

        const boundingBox = new THREE.Box3();
        boundingBox.copy(child.geometry.boundingBox);
        boundingBox.applyMatrix4(child.matrixWorld);

        // Only add mesh to index if it's not already indexed as parent
        if (!this.indexedObjects.has(child.uuid)) {
          this.indexedObjects.set(child.uuid, {
            object: child,
            type: objectType,
            boundsTree: child.geometry.boundsTree,
            boundingBox: boundingBox,
            indexedAt: Date.now()
          });

          if (!this.objectsByType.has(objectType)) {
            this.objectsByType.set(objectType, []);
          }
          this.objectsByType.get(objectType).push(child);
        }
      }
    });
  }

  /**
   * Update bounding boxes for objects that have moved
   * Call this after object transformations
   * @param {THREE.Object3D[]} objects - Optional specific objects to update
   */
  updateBounds(objects = null) {
    if (!this.enabled) return;

    const toUpdate = objects || Array.from(this.indexedObjects.values()).map(info => info.object);

    toUpdate.forEach(object => {
      const info = this.indexedObjects.get(object.uuid);
      if (info) {
        if (object.geometry) {
          // For mesh objects: fast copy and transform
          info.boundingBox.copy(object.geometry.boundingBox);
          info.boundingBox.applyMatrix4(object.matrixWorld);
        } else {
          // For LOD, Group, or composite objects: recompute from hierarchy
          info.boundingBox.setFromObject(object);
        }
      }
    });
  }

  /**
   * Get statistics about the BVH index
   * @returns {Object} Statistics object
   */
  getStats() {
    const typeStats = {};
    this.objectsByType.forEach((objects, type) => {
      typeStats[type] = objects.length;
    });

    return {
      totalObjects: this.indexedObjects.size,
      objectsByType: typeStats,
      enabled: this.enabled
    };
  }

  /**
   * Clear all indexed objects
   */
  clear() {
    this.indexedObjects.forEach(info => {
      if (info.object.geometry && info.object.geometry.boundsTree) {
        info.object.geometry.disposeBoundsTree();
      }
    });

    this.indexedObjects.clear();
    this.objectsByType.clear();
  }

  /**
   * Enable or disable BVH indexing
   * @param {boolean} enabled - Whether to enable BVH
   */
  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.clear();
    }
  }

  /**
   * Create a visual helper to show bounding boxes
   * @param {THREE.Scene} scene - The scene to add helpers to
   * @param {string} objectType - Optional filter by object type
   */
  createBoundingBoxHelpers(scene, objectType = null) {
    const helpers = [];
    const searchObjects = objectType 
      ? (this.objectsByType.get(objectType) || [])
      : Array.from(this.indexedObjects.values()).map(info => info.object);

    searchObjects.forEach(object => {
      const info = this.indexedObjects.get(object.uuid);
      if (info && object.geometry) {
        // Compute current world-space bounding box
        const box = new THREE.Box3();
        box.setFromObject(object);
        
        const helper = new THREE.Box3Helper(box, 0x00ff00);
        scene.add(helper);
        helpers.push({ helper, object });
      }
    });

    return helpers;
  }

  /**
   * Update bounding box helpers to follow objects
   * Call this each frame if using helpers
   * @param {Array} helpers - Array of helper objects from createBoundingBoxHelpers
   */
  updateBoundingBoxHelpers(helpers) {
    helpers.forEach(({ helper, object }) => {
      if (object && object.geometry) {
        const box = new THREE.Box3();
        box.setFromObject(object);
        helper.box = box;
      }
    });
  }

  /**
   * Find nearby entities of specific types (optimized for flocking)
   * Uses BVH acceleration to efficiently query indexed objects by type
   * @param {THREE.Vector3} position - The query position
   * @param {number} radius - The search radius
   * @param {string[]} typeNames - Array of type names to query (e.g., ['fish', 'shark'])
   * @param {string} excludeUUID - UUID to exclude from results
   * @returns {Object} Object with arrays for each requested type
   */
  findNearbyEntities(position, radius, typeNames, excludeUUID = null) {
    if (!this.enabled) { // Fallback: return empty results if BVH is disabled
      const results = {};
      typeNames.forEach(typeName => results[typeName] = []);
      return results;
    }

    const results = {};
    const radiusSquared = radius * radius;
    const querySphere = new THREE.Sphere(position, radius);
    const queryBox = new THREE.Box3(
      new THREE.Vector3(position.x - radius, position.y - radius, position.z - radius),
      new THREE.Vector3(position.x + radius, position.y + radius, position.z + radius)
    );

    // Query each requested type using BVH acceleration
    for (const typeName of typeNames) {
      results[typeName] = [];
      
      const typeObjects = this.objectsByType.get(typeName); // Get all indexed objects of this type
      if (!typeObjects || typeObjects.length === 0) continue;

      // Use BVH spatial acceleration: multi-pass filtering
      for (const object of typeObjects) {
        const info = this.indexedObjects.get(object.uuid);
        if (!info) continue;

        if (excludeUUID && object.uuid === excludeUUID) continue; // Skip excluded object

        if (!info.boundingBox.intersectsBox(queryBox)) continue; // First pass: Fast AABB-AABB intersection test (cheapest)

        if (!querySphere.intersectsBox(info.boundingBox)) continue; // Second pass: Sphere-AABB intersection test (more precise)

        // Third pass: Precise sphere-point distance check
        const distanceSquared = position.distanceToSquared(object.position);
        if (distanceSquared <= radiusSquared) {
          results[typeName].push(object);
        }
      }
    }

    return results;
  }

  /**
   * Fallback method when BVH is disabled - manually collect nearby entities
   */
  getFallbackNearbyEntities(fishGroup, currentLod, position, maxRange) {
    const radiusSquared = maxRange * maxRange;
    const allFish = [];
    const groupsToCheck = fishGroup.allFishGroups.length > 0 ? fishGroup.allFishGroups : [];
    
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
    const nearbyDangers = fishGroup.dangerousEntities.filter(danger => {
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
   * Perform BVH-accelerated raycasting to find intersected objects
   * @param {THREE.Raycaster} raycaster - The raycaster to use
   * @param {string[]} objectTypesToInclude - Optional array of object types to filter (e.g., ['fish', 'shark'])
   * @returns {Array} Array of intersection results sorted by distance
   */
  performRaycast(raycaster, objectTypesToInclude = null) {
    if (!this.enabled) {
      console.warn('BVHManager: Raycasting disabled, BVH is not enabled');
      return [];
    }

    let objectsToTest = [];

    // Filter by object types if specified
    if (objectTypesToInclude && objectTypesToInclude.length > 0) {
      objectTypesToInclude.forEach(typeName => {
        const typeObjects = this.objectsByType.get(typeName);
        if (typeObjects) {
          objectsToTest.push(...typeObjects);
        }
      });
    } else {
      objectsToTest = Array.from(this.indexedObjects.values()).map(info => info.object);
    }

    // Perform raycasting
    const intersects = raycaster.intersectObjects(objectsToTest, true);

    // Add object type information to intersection results
    const enrichedIntersects = intersects.map(intersect => {
      let targetObject = intersect.object;
      let topLevelIndexedObject = null;
      let topLevelInfo = null;
      
      // Traverse up the hierarchy to find the highest-level indexed object
      // This ensures we select the parent coral instead of individual branches
      let current = targetObject;
      while (current && !current.isScene) {
        const info = this.indexedObjects.get(current.uuid);
        if (info) {
          topLevelIndexedObject = current;
          topLevelInfo = info;
        }
        current = current.parent;
      }
      
      // If no indexed object found in hierarchy, use the intersected object
      if (!topLevelIndexedObject) {
        topLevelIndexedObject = targetObject;
      }
      
      return {
        ...intersect,
        indexedObject: topLevelIndexedObject,
        objectType: topLevelInfo ? topLevelInfo.type : 'unknown'
      };
    });

    return enrichedIntersects;
  }
}

export { BVHManager };
