import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

class Seaweed extends THREE.Object3D {

    constructor(worldSize, onLoadCallback = null) {
        super();
        this.worldSize = worldSize;
        this.seaweedMeshes = [];
        this.loader = new GLTFLoader();
        this.onLoadCallback = onLoadCallback;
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
                    
                    const baseY = - (this.worldSize / 2) + 0.5;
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
                        baseY: baseY,
                        baseRotation: seaweedClone.rotation.clone()
                    };
                    
                    this.seaweedMeshes.push(seaweedData);
                    this.add(seaweedClone);
                }
                
                // Call the callback after loading is complete
                if (this.onLoadCallback) {
                    this.onLoadCallback(this);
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
            const { mesh, baseY, offset, speed, baseRotation } = seaweedData;
            
            // Gentle swaying motion using rotation
            const swayAmount = 0.15; // Rotation in radians
            mesh.rotation.x = baseRotation.x + Math.sin(time * speed + offset) * swayAmount;
            mesh.rotation.z = baseRotation.z + Math.cos(time * speed * 0.7 + offset) * swayAmount * 0.5;
            
            // Very subtle vertical movement
            mesh.position.y = baseY + Math.sin(time * speed + offset) * 0.02;
        });
    }

}

export { Seaweed };