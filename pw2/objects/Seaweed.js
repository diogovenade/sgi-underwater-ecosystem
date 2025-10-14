import * as THREE from 'three';

class Seaweed extends THREE.Object3D {

    constructor(contents) {
        super();
        this.contents = contents;
        this.createSeaweed();
    }

    /**
     * Creates seaweed decorations
     */
    createSeaweed() {
        for (let i = 0; i < 10; i++) {
            const seaweedGroup = new THREE.Group();
            
            for (let j = 0; j < 3; j++) {
                const seaweedGeometry = new THREE.CylinderGeometry(0.05, 0.1, 2 + Math.random());
                const seaweedMaterial = new THREE.MeshPhongMaterial({ color: 0x228B22 });
                const seaweed = new THREE.Mesh(seaweedGeometry, seaweedMaterial);
                seaweed.position.y = 1 + j * 0.5;
                seaweed.position.x = (Math.random() - 0.5) * 0.5;
                seaweedGroup.add(seaweed);
            }
            
            seaweedGroup.position.set(
                (Math.random() - 0.5) * 16,
                -6,
                (Math.random() - 0.5) * 16
            );
            
            this.add(seaweedGroup);
        }
    }

}

export { Seaweed };