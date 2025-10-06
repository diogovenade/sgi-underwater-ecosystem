import * as THREE from 'three';

/**
 * This class represents a comfortable chair composed of multiple primitives:
 * seat (box), backrest (box), armrests (boxes), and four legs (cylinders)
 */
class MyChair extends THREE.Object3D {

    /**
     * constructs the chair object
     * @param {MyContents} contents The contents object
     */
    constructor(contents) {
        super();
        this.contents = contents;

        // Chair dimensions
        this.seatWidth = 1.2;
        this.seatHeight = 0.15;
        this.seatDepth = 1.0;
        this.seatHeightFromGround = 0.9;
        
        this.backrestWidth = this.seatWidth;
        this.backrestHeight = 1.2;
        this.backrestThickness = 0.1;
        
        this.armrestWidth = 0.8;
        this.armrestHeight = 0.1;
        this.armrestDepth = 0.15;
        this.armrestHeightFromSeat = 0.5;
        
        this.legRadius = 0.06;
        this.legHeight = this.seatHeightFromGround - this.seatHeight;

        // Load wood texture for the chair
        this.woodTexture = new THREE.TextureLoader().load('textures/wood.jpeg');
        this.woodTexture.wrapS = THREE.RepeatWrapping;
        this.woodTexture.wrapT = THREE.RepeatWrapping;
        this.woodTexture.repeat.set(2, 2);

        // Materials
        this.seatMaterial = new THREE.MeshPhongMaterial({ 
            color: "#8B4513", 
            specular: "#444444", 
            shininess: 60,
            map: this.woodTexture
        });
        
        this.backrestMaterial = new THREE.MeshPhongMaterial({ 
            color: "#654321", 
            specular: "#333333", 
            shininess: 50,
            map: this.woodTexture
        });

        this.legMaterial = new THREE.MeshPhongMaterial({ 
            color: "#5D4037", 
            specular: "#333333", 
            shininess: 40 
        });

        // Cushion material for comfort
        this.cushionMaterial = new THREE.MeshPhongMaterial({ 
            color: "#8B0000", 
            specular: "#555555", 
            shininess: 30 
        });

        this.buildChair();
    }

    /**
     * builds the complete chair with all components
     */
    buildChair() {
        // Create seat cushion 
        const seatCushionGeometry = new THREE.BoxGeometry(
            this.seatWidth - 0.1, 
            this.seatHeight + 0.05, 
            this.seatDepth - 0.1
        );
        this.seatCushion = new THREE.Mesh(seatCushionGeometry, this.cushionMaterial);
        this.seatCushion.position.y = this.legHeight + this.seatHeight + 0.025; // Above the seat frame
        this.add(this.seatCushion);

        // Create main seat frame
        const seatGeometry = new THREE.BoxGeometry(
            this.seatWidth, 
            this.seatHeight, 
            this.seatDepth
        );
        this.seat = new THREE.Mesh(seatGeometry, this.seatMaterial);
        this.seat.position.y = this.legHeight + this.seatHeight/2; // Bottom of seat touches top of legs
        this.add(this.seat);

        // Create backrest
        const backrestGeometry = new THREE.BoxGeometry(
            this.backrestWidth, 
            this.backrestHeight, 
            this.backrestThickness
        );
        this.backrest = new THREE.Mesh(backrestGeometry, this.backrestMaterial);
        this.backrest.position.y = this.legHeight + this.seatHeight + this.backrestHeight/2;
        this.backrest.position.z = -this.seatDepth/2 + this.backrestThickness/2;
        this.add(this.backrest);

        // Create backrest cushion for comfort
        const backrestCushionGeometry = new THREE.BoxGeometry(
            this.backrestWidth - 0.2, 
            this.backrestHeight - 0.2, 
            0.08
        );
        this.backrestCushion = new THREE.Mesh(backrestCushionGeometry, this.cushionMaterial);
        this.backrestCushion.position.y = this.legHeight + this.seatHeight + this.backrestHeight/2;
        this.backrestCushion.position.z = -this.seatDepth/2 + this.backrestThickness + 0.04;
        this.add(this.backrestCushion);

        // Create armrests
        this.armrests = [];
        const armrestPositions = [
            { x: this.seatWidth/2 + this.armrestDepth/2, z: 0 },   // right armrest
            { x: -this.seatWidth/2 - this.armrestDepth/2, z: 0 }  // left armrest
        ];

        const armrestGeometry = new THREE.BoxGeometry(
            this.armrestDepth,
            this.armrestHeight,
            this.armrestWidth
        );

        for (let i = 0; i < 2; i++) {
            const armrest = new THREE.Mesh(armrestGeometry, this.seatMaterial);
            armrest.position.set(
                armrestPositions[i].x,
                this.legHeight + this.seatHeight + this.armrestHeightFromSeat,
                armrestPositions[i].z
            );
            this.armrests.push(armrest);
            this.add(armrest);

            // Add armrest cushions
            const armrestCushionGeometry = new THREE.BoxGeometry(
                this.armrestDepth - 0.02,
                this.armrestHeight + 0.02,
                this.armrestWidth - 0.1
            );
            const armrestCushion = new THREE.Mesh(armrestCushionGeometry, this.cushionMaterial);
            armrestCushion.position.set(
                armrestPositions[i].x,
                this.legHeight + this.seatHeight + this.armrestHeightFromSeat + 0.01,
                armrestPositions[i].z
            );
            this.add(armrestCushion);
        }

        // Create four legs
        this.legs = [];
        const legPositions = [
            { x: this.seatWidth/2 - 0.15, z: this.seatDepth/2 - 0.15 },   // front right
            { x: -this.seatWidth/2 + 0.15, z: this.seatDepth/2 - 0.15 },  // front left  
            { x: this.seatWidth/2 - 0.15, z: -this.seatDepth/2 + 0.15 },  // back right
            { x: -this.seatWidth/2 + 0.15, z: -this.seatDepth/2 + 0.15 }  // back left
        ];

        const legGeometry = new THREE.CylinderGeometry(
            this.legRadius, 
            this.legRadius, 
            this.legHeight
        );
        
        for (let i = 0; i < 4; i++) {
            const leg = new THREE.Mesh(legGeometry, this.legMaterial);
            leg.position.set(
                legPositions[i].x, 
                this.legHeight / 2, 
                legPositions[i].z
            );
            this.legs.push(leg);
            this.add(leg);
        }

        // Add decorative elements for a more comfortable appearance
        this.addDecorativeElements();
    }

    /**
     * adds decorative elements to make the chair look more comfortable
     */
    addDecorativeElements() {
        // Add wooden slats to the backrest for detail
        const slatMaterial = new THREE.MeshPhongMaterial({ 
            color: "#654321", 
            specular: "#333333", 
            shininess: 60 
        });

        for (let i = 0; i < 3; i++) {
            const slatGeometry = new THREE.BoxGeometry(0.05, 0.8, 0.05);
            const slat = new THREE.Mesh(slatGeometry, slatMaterial);
            slat.position.set(
                -0.3 + (i * 0.3),
                this.legHeight + this.seatHeight + this.backrestHeight/2,
                -this.seatDepth/2 + this.backrestThickness/2
            );
            this.add(slat);
        }

        // Add small decorative spheres on armrest ends
        const decorSphereGeometry = new THREE.SphereGeometry(0.04);
        const decorSphereMaterial = new THREE.MeshPhongMaterial({ 
            color: "#8B4513", 
            specular: "#FFFFFF", 
            shininess: 80 
        });

        for (let i = 0; i < 2; i++) {
            const sphere = new THREE.Mesh(decorSphereGeometry, decorSphereMaterial);
            sphere.position.set(
                i === 0 ? this.seatWidth/2 + this.armrestDepth/2 : -this.seatWidth/2 - this.armrestDepth/2,
                this.legHeight + this.seatHeight + this.armrestHeightFromSeat,
                this.armrestWidth/2
            );
            this.add(sphere);
        }
    }

    /**
     * updates the chair (can be used for animations)
     */
    update() {
        // this.seatCushion.scale.y = 1 + Math.sin(Date.now() * 0.001) * 0.02;
    }
}

export { MyChair };