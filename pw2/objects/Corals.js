import * as THREE from 'three';

class Corals extends THREE.Object3D {

    constructor(contents) {
        super();
        this.contents = contents;
        this.createCorals();
    }

    /**
     * Creates coral decorations
     */
    createCorals() {
        for (let i = 0; i < 8; i++) {
            const coralGeometry = new THREE.SphereGeometry(0.5 + Math.random() * 0.5, 8, 6);
            const coralMaterial = new THREE.MeshPhongMaterial({ 
                color: [0xFF6B6B, 0xFF8E8E, 0xFFB6B6, 0xFFA0A0][Math.floor(Math.random() * 4)]
            });
            const coral = new THREE.Mesh(coralGeometry, coralMaterial);
            coral.position.set(
                (Math.random() - 0.5) * 16,
                -5 + Math.random() * 2,
                (Math.random() - 0.5) * 16
            );
            coral.scale.y = 1 + Math.random();
            this.add(coral);
        }
    }

}

export { Corals };