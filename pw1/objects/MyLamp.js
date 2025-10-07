import * as THREE from 'three';

/**
 * This class represents a decorative lamp composed of multiple primitives
 * Base (cylinder), stem (cylinder), and lampshade (cone)
 */
class MyLamp extends THREE.Object3D {

    /**
     * constructs the lamp object
     * @param {MyContents} contents The contents object
     */
    constructor(contents) {
        super();
        this.contents = contents;

        // Lamp dimensions
        this.baseRadius = 0.3;
        this.baseHeight = 0.1;
        this.stemRadius = 0.05;
        this.stemHeight = 0.8;
        this.shadeRadius = 0.4;
        this.shadeHeight = 0.5;

        // Materials
        this.baseMaterial = new THREE.MeshPhongMaterial({ 
            color: "#2C2C2C", 
            specular: "#666666", 
            shininess: 80,
        });
        
        this.stemMaterial = new THREE.MeshPhongMaterial({ 
            color: "#444444", 
            specular: "#888888", 
            shininess: 60 
        });

        this.shadeMaterial = new THREE.MeshPhongMaterial({ 
            color: "#F5DEB3", 
            specular: "#CCCCCC", 
            shininess: 40,
            side: THREE.DoubleSide
        });

        this.buildLamp();
    }

    /**
     * builds the complete lamp with base, stem, and shade
     */
    buildLamp() {
        // Create lamp base (cylinder)
        const baseGeometry = new THREE.CylinderGeometry(
            this.baseRadius, 
            this.baseRadius, 
            this.baseHeight
        );
        this.base = new THREE.Mesh(baseGeometry, this.baseMaterial);
        this.base.position.y = this.baseHeight / 2;
        this.add(this.base);

        // Create lamp stem (cylinder)
        const stemGeometry = new THREE.CylinderGeometry(
            this.stemRadius, 
            this.stemRadius, 
            this.stemHeight
        );
        this.stem = new THREE.Mesh(stemGeometry, this.stemMaterial);
        this.stem.position.y = this.baseHeight + this.stemHeight / 2;
        this.add(this.stem);

        // Create lampshade (cone)
        const shadeGeometry = new THREE.ConeGeometry(
            this.shadeRadius, 
            this.shadeHeight, 
            16, 
            1, 
            true  // open ended - no bottom
        );
        this.shade = new THREE.Mesh(shadeGeometry, this.shadeMaterial);
        this.shade.position.y = this.baseHeight + this.stemHeight + this.shadeHeight / 2;
        this.add(this.shade);

        // Add a small sphere on top as decoration
        const decorSphereGeometry = new THREE.SphereGeometry(0.03);
        const decorSphereMaterial = new THREE.MeshPhongMaterial({ 
            color: "#FFD700", 
            specular: "#FFFFFF", 
            shininess: 100 
        });
        this.decorSphere = new THREE.Mesh(decorSphereGeometry, decorSphereMaterial);
        this.decorSphere.position.y = this.baseHeight + this.stemHeight + this.shadeHeight + 0.03;
        this.add(this.decorSphere);
    }

    /**
     * updates the lamp (can be used for animations)
     */
    update() {
        //this.decorSphere.rotation.y += 0.02;
    }
}

export { MyLamp };