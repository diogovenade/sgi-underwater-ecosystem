import * as THREE from 'three';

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
            const fishGroup = new THREE.Group();
            
            // Fish body
            const bodyGeometry = new THREE.SphereGeometry(0.3, 8, 6);
            const bodyMaterial = new THREE.MeshPhongMaterial({ 
                color: [0xFF4500, 0xFF6347, 0xFFD700, 0x32CD32, 0x4169E1][Math.floor(Math.random() * 5)]
            });
            const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
            body.scale.z = 1.5;
            fishGroup.add(body);

            // Fish tail
            const tailGeometry = new THREE.ConeGeometry(0.2, 0.4, 4);
            const tailMaterial = new THREE.MeshPhongMaterial({ color: bodyMaterial.color });
            const tail = new THREE.Mesh(tailGeometry, tailMaterial);
            tail.position.z = -0.6;
            tail.rotation.x = Math.PI / 2;
            fishGroup.add(tail);

            // Set random position and movement properties
            fishGroup.position.set(
                (Math.random() - 0.5) * 18,
                -4 + Math.random() * 8,
                (Math.random() - 0.5) * 18
            );
            
            fishGroup.userData = {
                speed: 0.01 + Math.random() * 0.02,
                radius: 3 + Math.random() * 5,
                angle: Math.random() * Math.PI * 2,
                verticalOffset: Math.random() * 2 - 1,
                initialY: fishGroup.position.y
            };

            this.fishArray.push(fishGroup);
            this.add(fishGroup);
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
        });
    }

}

export { FishGroup };