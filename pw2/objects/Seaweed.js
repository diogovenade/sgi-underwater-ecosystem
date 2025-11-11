import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

class Seaweed extends THREE.Object3D {

    constructor(worldSize) {
        super();
        this.worldSize = worldSize;
        this.seaweedMeshes = [];
        this.loader = new GLTFLoader();
        this.createSeaweed();
    }

    /**
     * Loads and creates seaweed instances from GLB model
     */
    createSeaweed() {
        this.loader.load(
            'blender/seaweed.glb',
            (gltf) => {
                // Create multiple instances of the seaweed
                for (let i = 0; i < 8; i++) {
                    const seaweedClone = gltf.scene.clone();
                    
                    const baseY = -9.5;
                    seaweedClone.position.set(
                        (Math.random() - 0.5) * 2 * (this.worldSize - 8),
                        baseY,
                        (Math.random() - 0.5) * 2 * (this.worldSize - 8)
                    );
                    
                    // Random rotation for variety
                    seaweedClone.rotation.y = Math.random() * Math.PI * 2;
                    
                    // Store animation data
                    const seaweedData = {
                        mesh: seaweedClone,
                        offset: Math.random() * Math.PI * 2,
                        speed: 0.5 + Math.random() * 0.5,
                        baseY: baseY
                    };
                    
                    this.seaweedMeshes.push(seaweedData);
                    this.add(seaweedClone);
                }
            },
            (progress) => {
                console.log('Loading seaweed model:', (progress.loaded / progress.total * 100) + '%');
            },
            (error) => {
                console.error('Error loading seaweed model:', error);
            }
        );
    }

    /**
     * Updates seaweed animation with gentle swaying
     * @param {number} time - Current time in seconds
     */
    update(time) {
        this.seaweedMeshes.forEach(seaweedData => {
            const { mesh, baseY, offset } = seaweedData;
            
            // Gentle vertical sway
            mesh.position.y = baseY + Math.sin(time * 0.5 + offset) * 0.005;
        });
    }

}

export { Seaweed };