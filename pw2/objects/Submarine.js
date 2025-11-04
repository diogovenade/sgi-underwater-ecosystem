import * as THREE from 'three';

class Submarine extends THREE.Group {
    constructor(options = {}) {
        super();
        
        // Default parameters with customizable options
        this.params = {
            bodyLength: options.bodyLength || 4.0,
            bodyRadius: options.bodyRadius || 0.8,
            hatchRadius: options.hatchRadius || 0.4,
            hatchHeight: options.hatchHeight || 0.6,
            periscopeEnabled: options.periscopeEnabled !== false, // true by default
            periscopeRadius: options.periscopeRadius || 0.1,
            periscopeVerticalHeight: options.periscopeVerticalHeight || 1.5,
            periscopeHorizontalLength: options.periscopeHorizontalLength || 0.8,
            bodyColor: options.bodyColor || 0x4A4A4A, // Dark gray
            hatchColor: options.hatchColor || 0x2C2C2C, // Darker gray
            periscopeColor: options.periscopeColor || 0x333333, // Medium gray
            metalness: options.metalness !== undefined ? options.metalness : 0.8,
            roughness: options.roughness !== undefined ? options.roughness : 0.3
        };
        
        this.createSubmarineParts();
    }
    
    createSubmarineParts() {
        this.createBody();
        
        this.createHatch();
        
        if (this.params.periscopeEnabled) {
            this.createPeriscope();
        }
        
        this.createFins();
    }
    
    createBody() {
        const bodyGeometry = new THREE.CapsuleGeometry(
            this.params.bodyRadius,
            this.params.bodyLength,
            8,
            16
        );
        
        // Rotate to make it horizontal (along Z-axis)
        bodyGeometry.rotateX(Math.PI / 2);
        
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: this.params.bodyColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness
        });
        
        this.body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        this.add(this.body);
    }
    
    createHatch() {
        // Create vertical cylinder for the hatch
        const hatchGeometry = new THREE.CylinderGeometry(
            this.params.hatchRadius,
            this.params.hatchRadius,
            this.params.hatchHeight,
            16
        );
        
        const hatchMaterial = new THREE.MeshStandardMaterial({
            color: this.params.hatchColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness
        });
        
        this.hatch = new THREE.Mesh(hatchGeometry, hatchMaterial);
        
        // Position on top of the body
        this.hatch.position.y = this.params.bodyRadius + this.params.hatchHeight / 2;
        this.hatch.position.z = this.params.bodyLength / 4; // Slightly towards the front
        
        this.add(this.hatch);
        
        // Add a dome/cap on top of the hatch
        const capGeometry = new THREE.SphereGeometry(
            this.params.hatchRadius,
            16,
            8,
            0,
            Math.PI * 2,
            0,
            Math.PI / 2
        );
        
        const capMaterial = new THREE.MeshStandardMaterial({
            color: this.params.hatchColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness
        });
        
        this.hatchCap = new THREE.Mesh(capGeometry, capMaterial);
        this.hatchCap.position.y = this.params.bodyRadius + this.params.hatchHeight;
        this.hatchCap.position.z = this.params.bodyLength / 4;
        
        this.add(this.hatchCap);
    }
    
    // L
    createPeriscope() {
        const periscopeMaterial = new THREE.MeshStandardMaterial({
            color: this.params.periscopeColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness
        });
        
        // Vertical part of the periscope
        const verticalGeometry = new THREE.CylinderGeometry(
            this.params.periscopeRadius,
            this.params.periscopeRadius,
            this.params.periscopeVerticalHeight,
            12
        );
        
        this.periscopeVertical = new THREE.Mesh(verticalGeometry, periscopeMaterial);
        this.periscopeVertical.position.y = this.params.bodyRadius + this.params.hatchHeight + this.params.periscopeVerticalHeight / 2;
        this.periscopeVertical.position.z = this.params.bodyLength / 4 + this.params.hatchRadius * 0.6;
        
        this.add(this.periscopeVertical);
        
        // Horizontal part of the periscope (the "L" shape)
        const horizontalGeometry = new THREE.CylinderGeometry(
            this.params.periscopeRadius,
            this.params.periscopeRadius,
            this.params.periscopeHorizontalLength,
            12
        );
        
        this.periscopeHorizontal = new THREE.Mesh(horizontalGeometry, periscopeMaterial);
        this.periscopeHorizontal.rotateY(Math.PI / 2);
        this.periscopeHorizontal.rotateZ(Math.PI / 2);
        this.periscopeHorizontal.position.y = this.params.bodyRadius + this.params.hatchHeight + this.params.periscopeVerticalHeight;
        this.periscopeHorizontal.position.z = this.params.bodyLength / 4 + this.params.hatchRadius * 0.6 + this.params.periscopeHorizontalLength / 2 - this.params.periscopeRadius;
        
        this.add(this.periscopeHorizontal);
        
        // Add a viewing lens at the end (small sphere)
        const lensGeometry = new THREE.SphereGeometry(this.params.periscopeRadius * 1.5, 12, 12);
        const lensMaterial = new THREE.MeshStandardMaterial({
            color: 0x111111,
            metalness: 0.9,
            roughness: 0.1
        });
        
        this.periscopeLens = new THREE.Mesh(lensGeometry, lensMaterial);
        this.periscopeLens.position.y = this.params.bodyRadius + this.params.hatchHeight + this.params.periscopeVerticalHeight;
        this.periscopeLens.position.z = this.params.bodyLength / 4 + this.params.hatchRadius * 0.6 + this.params.periscopeHorizontalLength;
        
        this.add(this.periscopeLens);
    }
    
    createFins() {
        const finMaterial = new THREE.MeshStandardMaterial({
            color: this.params.bodyColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness
        });
        
        // Top fin (dorsal)
        const topFinGeometry = new THREE.BoxGeometry(0.4, 0.6, 0.05);
        this.topFin = new THREE.Mesh(topFinGeometry, finMaterial);
        this.topFin.position.y = this.params.bodyRadius;
        this.topFin.position.z = -this.params.bodyLength / 3;
        this.add(this.topFin);
        
        // Side fins (left and right)
        const sideFinGeometry = new THREE.BoxGeometry(0.3, 0.05, 0.5);
        
        this.leftFin = new THREE.Mesh(sideFinGeometry, finMaterial);
        this.leftFin.position.z = this.params.bodyLength / 3;
        this.leftFin.position.x = this.params.bodyRadius;
        this.add(this.leftFin);
        
        this.rightFin = new THREE.Mesh(sideFinGeometry, finMaterial);
        this.rightFin.position.z = this.params.bodyLength / 3;
        this.rightFin.position.x = -this.params.bodyRadius;
        this.add(this.rightFin);
        
        // Rear rudder (vertical tail fin)
        // const rudderGeometry = new THREE.BoxGeometry(0.3, 0.8, 0.05);
        // this.rudder = new THREE.Mesh(rudderGeometry, finMaterial);
        // this.rudder.position.x = -this.params.bodyLength / 2 - 0.3;
        // this.add(this.rudder);
        
        // // Horizontal tail fins
        // const tailFinGeometry = new THREE.BoxGeometry(0.3, 0.05, 0.8);
        // this.tailFin = new THREE.Mesh(tailFinGeometry, finMaterial);
        // this.tailFin.position.z = -this.params.bodyLength / 2 - 0.3;
        // this.add(this.tailFin);
    }

    updateMovement(keys, mouseMovement, speed = 0.1, mouseSensitivity = 0.002) {
        // Mouse look - rotate submarine based on mouse movement
        if (mouseMovement.x !== 0 || mouseMovement.y !== 0) {
            const euler = new THREE.Euler(0, 0, 0, 'YXZ');
            euler.setFromQuaternion(this.quaternion);

            euler.y -= mouseMovement.x * mouseSensitivity;
            euler.x -= mouseMovement.y * mouseSensitivity;

            // Limit vertical rotation
            euler.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, euler.x));

            this.quaternion.setFromEuler(euler);
        }

        // Keyboard movement
        const velocity = new THREE.Vector3(0, 0, 0);

        if (keys['KeyW']) {
            velocity.z -= speed;
        }
        if (keys['KeyS']) {
            velocity.z += speed;
        }
        if (keys['KeyA']) {
            velocity.x -= speed;
        }
        if (keys['KeyD']) {
            velocity.x += speed;
        }
        if (keys['Space']) {
            velocity.y += speed;
        }
        if (keys['ShiftLeft'] || keys['ShiftRight']) {
            velocity.y -= speed;
        }

        // Apply movement relative to submarine orientation
        if (velocity.length() > 0) {
            const direction = velocity.clone();
            direction.applyQuaternion(this.quaternion);
            this.position.add(direction);

            // Limit movement to underwater area (within aquarium bounds)
            this.position.y = Math.min(this.position.y, 5); // Keep below water surface
            this.position.y = Math.max(this.position.y, -7); // Don't go too deep
            
            // Also limit X and Z movement to stay within aquarium bounds
            this.position.x = Math.max(-9, Math.min(9, this.position.x));
            this.position.z = Math.max(-9, Math.min(9, this.position.z));
        }
    }
}

export { Submarine };
