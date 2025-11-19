import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

class TallCorals extends THREE.Object3D {

    constructor(worldSize, onLoadCallback = null) {
        super();
        this.worldSize = worldSize;
        this.loader = new GLTFLoader();
        this.onLoadCallback = onLoadCallback;
        this.createTallCorals();
    }

    /**
     * Loads and creates tall coral instances from GLB model
     */
    createTallCorals() {
        this.loader.load(
            'blender/coral.glb',
            (gltf) => {
                for (let i = 0; i < 2; i++) {
                    const coralClone = gltf.scene.clone();
                    
                    coralClone.position.set(
                        (Math.random() - 0.5) * 2 * (this.worldSize - 3),
                        - (this.worldSize / 2) + 0.5,
                        (Math.random() - 0.5) * 2 * (this.worldSize - 3)
                    );

                    // Variety
                    coralClone.rotation.y = Math.random() * Math.PI * 2;
                    const scale = 0.6 + Math.random() * 0.5; 
                    coralClone.scale.set(scale, scale, scale);
                    
                    this.add(coralClone);
                }
                
                // Call the callback after loading is complete
                if (this.onLoadCallback) {
                    this.onLoadCallback(this);
                }
            },
            (progress) => {
                console.log('Loading coral model:', (progress.loaded / progress.total * 100) + '%');
            },
            (error) => {
                console.error('Error loading coral model:', error);
            }
        );
    }

}

export { TallCorals };
