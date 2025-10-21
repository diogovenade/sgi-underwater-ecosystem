import * as THREE from 'three';
import { Fish } from './Fish.js';

class FishGroup extends THREE.Object3D {

    constructor(contents) {
        super();
        this.contents = contents;
        this.fishArray = [];
        this.animationTime = 0;
        this.createFish();
    }

    /**
     * Creates animated fish
     */
    createFish() {
        for (let i = 0; i < 15; i++) {
            // Create fish with random parameters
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
            
            const fish = new Fish(fishOptions);

            // Set random position and movement properties
            fish.position.set(
                (Math.random() - 0.5) * 18,
                -4 + Math.random() * 8,
                (Math.random() - 0.5) * 18
            );
            
            fish.userData = {
                speed: 0.01 + Math.random() * 0.02,
                radius: 3 + Math.random() * 5,
                angle: Math.random() * Math.PI * 2,
                verticalOffset: Math.random() * 2 - 1,
                initialY: fish.position.y
            };

            this.fishArray.push(fish);
            this.add(fish);
        }
    }

    update() {
        this.animationTime += 0.016; // ~60fps
        
        // Animate fish
        this.fishArray.forEach(fish => {
            const userData = fish.userData;
            userData.angle += userData.speed;
            
            fish.position.x = Math.cos(userData.angle) * userData.radius;
            fish.position.z = Math.sin(userData.angle) * userData.radius;
            fish.position.y = userData.initialY + Math.sin(this.animationTime + userData.verticalOffset) * 0.5;
            
            // Make fish face their movement direction
            fish.lookAt(
                fish.position.x + Math.cos(userData.angle + 0.1),
                fish.position.y,
                fish.position.z + Math.sin(userData.angle + 0.1)
            );
            
            // Animate fins
            //fish.animateFins(this.animationTime);
        });
    }

}

export { FishGroup };