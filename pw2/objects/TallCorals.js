import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

class TallCorals extends THREE.Object3D {

    constructor(worldSize) {
        super();
        this.worldSize = worldSize;
        this.loader = new GLTFLoader();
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
                    
                    const baseY = -9.5;
                    coralClone.position.set(
                        (Math.random() - 0.5) * 2 * (this.worldSize - 3),
                        baseY,
                        (Math.random() - 0.5) * 2 * (this.worldSize - 3)
                    );

                    // Variety
                    coralClone.rotation.y = Math.random() * Math.PI * 2;
                    const scale = 0.6 + Math.random() * 0.5; 
                    coralClone.scale.set(scale, scale, scale);
                    
                    this.add(coralClone);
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
