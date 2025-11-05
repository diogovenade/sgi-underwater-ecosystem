import * as THREE from 'three';
import { Fish } from './Fish.js';

class FishGroup extends THREE.Object3D {

    constructor(contents) {
        super();
        this.contents = contents;
        this.fishArray = [];
        this.animationTime = 0;
        this.lodDistances = [0, 60];
        this.createFish();
    }

    /**
     * Creates a simple box representation for distant fish
     */
    createBasicFish(options) {
        const geometry = new THREE.BoxGeometry(
            options.bodyLength || 0.8,
            options.bodyWidth || 0.4,
            options.bodyWidth || 0.4
        );
        const material = new THREE.MeshPhongMaterial({
            color: options.bodyColor || 0xFF6347,
            shininess: 30
        });
        return new THREE.Mesh(geometry, material);
    }

    /**
     * Creates animated fish with LOD
     */
    createFish() {
        for (let i = 0; i < 30; i++) {
            const fishLOD = new THREE.LOD();
            
            const fishOptions = {
                bodyLength: 0.8 + Math.random() * 0.4,
                bodyWidth: 0.5 + Math.random() * 0.3,
                bodyHeight: 0.3 + Math.random() * 0.2,
                tailLength: 0.4 + Math.random() * 0.4,
                tailWidth: 0.4 + Math.random() * 0.2,
                dorsalFinHeight: 0.2 + Math.random() * 0.2,
                dorsalFinLength: 0.3 + Math.random() * 0.2,
                bellyFinLength: 0.15 + Math.random() * 0.1,
                bellyFinWidth: 0.1 + Math.random() * 0.1,
                bodyColor: [0xFF4500, 0xFF6347, 0xFFD700, 0x32CD32, 0x4169E1, 0xFF1493, 0x00CED1][Math.floor(Math.random() * 7)],
                finColor: [0xFF4500, 0xFF6347, 0xFFD700, 0x32CD32, 0x4169E1, 0xFF1493, 0x00CED1][Math.floor(Math.random() * 7)]
            };
            
            // Level 0
            const detailedFish = new Fish(fishOptions);
            fishLOD.addLevel(detailedFish, this.lodDistances[0]);
            
            // Level 1
            const basicFish = this.createBasicFish(fishOptions);
            fishLOD.addLevel(basicFish, this.lodDistances[1]);

            // Set random position and movement properties
            fishLOD.position.set(
                (Math.random() - 0.5) * 32,
                -8 + Math.random() * 14,
                (Math.random() - 0.5) * 32
            );
            
            fishLOD.userData = {
                speed: 0.01 + Math.random() * 0.02,
                radius: 3 + Math.random() * 5,
                angle: Math.random() * Math.PI * 2,
                verticalOffset: Math.random() * 2 - 1,
                initialY: fishLOD.position.y,
                detailedFish: detailedFish
            };

            this.fishArray.push(fishLOD);
            this.add(fishLOD);
        }
    }

    update() {
        this.animationTime += 0.016; // ~60fps
        
        // Animate fish
        this.fishArray.forEach(fishLOD => {
            /*const userData = fishLOD.userData;
            userData.angle += userData.speed;
            
            fishLOD.position.x = Math.cos(userData.angle) * userData.radius;
            fishLOD.position.z = Math.sin(userData.angle) * userData.radius;
            fishLOD.position.y = userData.initialY + Math.sin(this.animationTime + userData.verticalOffset) * 0.5;
            
            // Make fish face their movement direction
            fishLOD.lookAt(
                fishLOD.position.x + Math.cos(userData.angle + 0.1),
                fishLOD.position.y,
                fishLOD.position.z + Math.sin(userData.angle + 0.1)
            );*/
            
            // Update LOD based on camera distance
            fishLOD.update(this.contents.app.activeCamera);
        });
    }

}

export { FishGroup };