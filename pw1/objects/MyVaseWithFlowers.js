import * as THREE from 'three';

class MyVaseWithFlowers extends THREE.Object3D {

    constructor(contents) {
        super();
        this.contents = contents;
        this.createVaseWithFlowers();
    }

    /**
     * creates a vase with flowers
     */
    createVaseWithFlowers() {
        //const vaseWithFlowers = new THREE.Object3D();

        // Vase (cylinder)
        const vaseGeometry = new THREE.CylinderGeometry(0.15, 0.2, 0.5, 12);
        const vaseMaterial = new THREE.MeshPhongMaterial({
            color: "#4A4A4A",
            specular: "#888888",
            shininess: 70
        });
        const vase = new THREE.Mesh(vaseGeometry, vaseMaterial);
        this.add(vase);

        // Flower stems (thin cylinders)
        for (let i = 0; i < 3; i++) {
            const stemGeometry = new THREE.CylinderGeometry(0.01, 0.01, 0.4);
            const stemMaterial = new THREE.MeshPhongMaterial({
            color: "#228B22",
            specular: "#333333",
            shininess: 20
            });
            const stem = new THREE.Mesh(stemGeometry, stemMaterial);
            const angle = (i / 3) * Math.PI * 2;
            stem.position.set(
            Math.cos(angle) * 0.05,
            0.45,
            Math.sin(angle) * 0.05
            );
            this.add(stem);

            // Flower head (small sphere)
            const flowerGeometry = new THREE.SphereGeometry(0.04, 8, 6);
            const flowerMaterial = new THREE.MeshPhongMaterial({
            color: ["#FF69B4", "#FFD700", "#FF6347"][i],
            specular: "#666666",
            shininess: 40
            });
            const flower = new THREE.Mesh(flowerGeometry, flowerMaterial);
            flower.position.set(
            Math.cos(angle) * 0.05,
            0.65,
            Math.sin(angle) * 0.05
            );
            this.add(flower);
        }

        this.position.set(-1.2, 1.75, 0.5); // On the table
    }

}

export { MyVaseWithFlowers };