import * as THREE from 'three';
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';

class BVHManager {
  constructor() {
    THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
    THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
    THREE.Mesh.prototype.raycast = acceleratedRaycast;

    this.indexedObjects = new Map(); // Map of object UUID to BVH info
    this.objectsByType = new Map(); // Map of object type to array of objects
    this.boundingBoxes = new Map(); // Map of object UUID to bounding box
    this.enabled = true;
  }

  /**
   * Index a single object with BVH
   * @param {THREE.Object3D} object - The object to index
   * @param {string} objectType - Optional type classification for the object
   */
  indexObject(object, objectType = 'default') {
    if (!this.enabled) return;

    object.traverse((child) => {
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

        this.indexedObjects.set(child.uuid, {
          object: child,
          type: objectType,
          boundsTree: child.geometry.boundsTree,
          boundingBox: boundingBox,
          indexedAt: Date.now()
        });

        this.boundingBoxes.set(child.uuid, boundingBox);

        if (!this.objectsByType.has(objectType)) {
          this.objectsByType.set(objectType, []);
        }
        this.objectsByType.get(objectType).push(child);
      }
    });
  }

  /**
   * Index multiple objects in the scene
   * @param {THREE.Object3D[]} objects - Array of objects to index
   * @param {string} objectType - Optional type classification
   */
  indexObjects(objects, objectType = 'default') {
    objects.forEach(obj => this.indexObject(obj, objectType));
  }

  /**
   * Index all meshes in a scene
   * @param {THREE.Scene} scene - The scene to index
   */
  indexScene(scene) {
    if (!this.enabled) return;

    console.log('BVHManager: Indexing scene objects...');
    const startTime = performance.now();

    scene.traverse((object) => {
      if (object.isMesh && object.geometry) {
        const objectType = object.userData.type || object.name || 'default';
        this.indexObject(object, objectType);
      }
    });

    const endTime = performance.now();
    console.log(`BVHManager: Indexed ${this.indexedObjects.size} objects in ${(endTime - startTime).toFixed(2)}ms`);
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
      if (info && object.geometry) {
        const boundingBox = new THREE.Box3();
        boundingBox.copy(object.geometry.boundingBox);
        boundingBox.applyMatrix4(object.matrixWorld);
        info.boundingBox = boundingBox;
        this.boundingBoxes.set(object.uuid, boundingBox);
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
    this.boundingBoxes.clear();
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
}

export { BVHManager };
