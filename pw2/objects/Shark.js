// Shark.js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

class Shark extends THREE.Group {
  constructor(options = {}) {
    super();

    this.modelPath = options.modelPath || '../models/Shark.gltf';
    this.scale.setScalar(options.scale || 1.0);
    this.color = options.color || null;

    this.model = null;
    this.animations = [];
    this.isLoaded = false;

    this.loadModel();
  }

  loadModel() {
    const loader = new GLTFLoader();

    loader.load(
      this.modelPath,
      (gltf) => {
        this.model = gltf.scene;

        // Apply color if specified
        if (this.color) {
          this.model.traverse((child) => {
            if (child.isMesh) {
              child.material = child.material.clone();
              child.material.color.set(this.color);
            }
          });
        }

        this.add(this.model);
        this.isLoaded = true;

        console.log('Shark model loaded successfully');
        console.log('Animations available:', this.animations.length);
      },
      (progress) => {
        // Optional: track loading progress
        const percent = (progress.loaded / progress.total) * 100;
        console.log(`Loading shark: ${percent.toFixed(2)}%`);
      },
      (error) => {
        console.error('Error loading shark model:', error);
      }
    );
  }

}

export { Shark };