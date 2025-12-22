import * as THREE from 'three';

/**
 * Manages object selection and highlighting in the scene
 */
export class SelectionManager {
  constructor(selectionMaterialConfig = {}) {
    this.selectedObject = null;
    this.selectedObjectType = null;
    this.originalMaterials = new Map();
    
    // Default selection material with yellow highlight
    this.selectionMaterial = new THREE.MeshPhongMaterial({
      color: selectionMaterialConfig.color ?? 0xffffe0,  // Light yellow (more white)
      emissive: selectionMaterialConfig.emissive ?? 0xffffaa,  // Bright pale yellow
      emissiveIntensity: selectionMaterialConfig.emissiveIntensity ?? 0.7,  // Brighter
      shininess: selectionMaterialConfig.shininess ?? 100,
      transparent: selectionMaterialConfig.transparent ?? true,
      opacity: selectionMaterialConfig.opacity ?? 0.95
    });
  }

  /**
   * Select an object and highlight it
   * @param {THREE.Object3D} object - The object to select (null to deselect)
   * @param {string} objectType - The type of the selected object
   */
  selectObject(object, objectType = null, intersectionPoint) {
    // Deselect previous object
    if (this.selectedObject) {
      this.restoreObjectMaterial(this.selectedObject);
    }

    // Select new object

    if (objectType === 'terrain') {
      // deal with terrain click
      if (this.sandParticleSystem) {
        console.log("intersection: ", intersectionPoint)
        this.sandParticleSystem.addSandCloud(intersectionPoint)
      }
    }

    else if (object) {
      this.selectedObject = object;
      this.selectedObjectType = objectType;
      this.highlightObject(object);
      
      console.log(`Selected: ${objectType || 'unknown'} (UUID: ${object.uuid})`);
    } else {
      this.selectedObject = null;
      this.selectedObjectType = null;
      console.log('Deselected');
    }
  }

  /**
   * Highlight an object by changing its material
   * @param {THREE.Object3D} object - The object to highlight
   */
  highlightObject(object) {
    object.traverse((child) => {
      if (child.isMesh && child.material) {
        // Store original material if not already stored
        if (!this.originalMaterials.has(child.uuid)) {
          if (Array.isArray(child.material)) {
            this.originalMaterials.set(child.uuid, [...child.material]);
          } else {
            this.originalMaterials.set(child.uuid, child.material);
          }
        }

        // Apply selection material
        if (Array.isArray(child.material)) {
          child.material = child.material.map(() => this.selectionMaterial);
        } else {
          child.material = this.selectionMaterial;
        }
      }
    });
  }

  /**
   * Restore an object's original material
   * @param {THREE.Object3D} object - The object to restore
   */
  restoreObjectMaterial(object) {
    object.traverse((child) => {
      if (child.isMesh && this.originalMaterials.has(child.uuid)) {
        child.material = this.originalMaterials.get(child.uuid);
        this.originalMaterials.delete(child.uuid);
      }
    });
  }

  /**
   * Clear selection without restoring materials (useful for cleanup)
   */
  clear() {
    if (this.selectedObject) {
      this.restoreObjectMaterial(this.selectedObject);
      this.selectedObject = null;
      this.selectedObjectType = null;
    }
    this.originalMaterials.clear();
  }

  addSandParticleSystem(sandParticleSystem) {
    this.sandParticleSystem = sandParticleSystem
  }
}
