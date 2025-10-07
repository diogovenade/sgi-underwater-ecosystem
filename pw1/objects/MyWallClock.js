import * as THREE from 'three';

class MyWallClock extends THREE.Object3D {

    constructor(contents) {
        super();
        this.contents = contents;
        
        this.createWallClock();
    }

    /**
   * creates a wall clock
   */
    createWallClock() {
        //const wallClock = new THREE.Object3D();

        // Clock face (circle)
        const faceGeometry = new THREE.CircleGeometry(0.5, 32);
        const faceMaterial = new THREE.MeshPhongMaterial({
            color: "#F5F5F5",
            specular: "#CCCCCC",
            shininess: 60,
            side: THREE.DoubleSide
        });
        const face = new THREE.Mesh(faceGeometry, faceMaterial);
        this.add(face);

        // Clock frame (torus)
        const frameGeometry = new THREE.TorusGeometry(0.52, 0.05, 8, 16);
        const frameMaterial = new THREE.MeshPhongMaterial({
            color: "#8B4513",
            specular: "#444444",
            shininess: 50
        });
        const frame = new THREE.Mesh(frameGeometry, frameMaterial);
        this.add(frame);

        // Hour hand (thin box)
        const hourHandGeometry = new THREE.BoxGeometry(0.02, 0.25, 0.01);
        const handMaterial = new THREE.MeshPhongMaterial({
            color: "#000000",
            specular: "#333333",
            shininess: 80
        });
        const hourHand = new THREE.Mesh(hourHandGeometry, handMaterial);
        hourHand.position.y = 0.1;
        this.add(hourHand);

        // Minute hand (thin box)
        const minuteHandGeometry = new THREE.BoxGeometry(0.015, 0.35, 0.01);
        const minuteHand = new THREE.Mesh(minuteHandGeometry, handMaterial);
        minuteHand.rotation.z = Math.PI / 4; // Different angle
        minuteHand.position.y = 0.15;
        minuteHand.position.x = -0.15;
        this.add(minuteHand);

        // Center dot (small sphere)
        const centerGeometry = new THREE.SphereGeometry(0.03, 8, 6);
        const centerMaterial = new THREE.MeshPhongMaterial({
            color: "#000000",
            specular: "#666666",
            shininess: 100
        });
        const center = new THREE.Mesh(centerGeometry, centerMaterial);
        this.add(center);

        this.position.set(0, 8.5, -9.9); // On the back wall
    }

}

export { MyWallClock };