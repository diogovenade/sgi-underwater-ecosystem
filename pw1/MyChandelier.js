import * as THREE from 'three';

/**
 * This class represents a chandelier lamp composed of multiple primitives
 * Base (cylinder), stem (cylinder), and lampshade (cone)
 */

class MyChandelier extends THREE.Object3D {
    /**
     * constructs the chandelier object
     * @param {MyContents} contents The contents object
     */

    constructor(contents) {
        super();
        this.contents = contents;

        const wireRadius = 0.05;
        const wireHeight = 2;

        this.wireGeometry = new THREE.CylinderGeometry(wireRadius, wireRadius, wireHeight);
        this.wireMaterial = new THREE.MeshLambertMaterial({color: 0x000000});

        this.wire = new THREE.Mesh(this.wireGeometry, this.wireMaterial);

        this.wire.position.y = 8.9;

        this.add(this.wire);

        const baseRadius = 1;
        const baseHeight = 1;

        this.baseGeometry = new THREE.ConeGeometry(baseRadius, baseHeight);
        this.baseMaterial = new THREE.MeshPhongMaterial({color: "#F5DEB3"});

        this.base = new THREE.Mesh(this.baseGeometry, this.baseMaterial);

        this.base.position.y = 7.9;

        this.add(this.base);

    }
}

export { MyChandelier };