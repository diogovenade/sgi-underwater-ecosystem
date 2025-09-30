import * as THREE from 'three';

/**
 * This class represents a table composed of a top (parallelepiped) and four legs (cylinders)
 */
class MyTable extends THREE.Object3D {

    /**
     * constructs the table object
     * @param {MyContents} contents The contents object
     */
    constructor(contents) {
        super();
        this.contents = contents;

        // Table dimensions
        this.tableTopWidth = 4;
        this.tableTopHeight = 0.2;
        this.tableTopDepth = 2.5;
        this.tableHeight = 1.5;
        this.legRadius = 0.1;
        this.legHeight = this.tableHeight - this.tableTopHeight;

        // Materials
        this.tableTopMaterial = new THREE.MeshPhongMaterial({ 
            // color: "#8B4513", 
            // specular: "#444444", 
            // shininess: 60,
            map: this.contents.mountainTrippyTex
        });
        
        this.legMaterial = new THREE.MeshPhongMaterial({ 
            color: "#654321", 
            specular: "#333333", 
            shininess: 40 
        });

        this.buildTable();
    }

    /**
     * builds the complete table with top and legs
     */
    buildTable() {
        // Create table top (parallelepiped/box)
        const topGeometry = new THREE.BoxGeometry(
            this.tableTopWidth, 
            this.tableTopHeight, 
            this.tableTopDepth
        );
        this.tableTop = new THREE.Mesh(topGeometry, this.tableTopMaterial);
        this.tableTop.position.y = this.tableHeight - this.tableTopHeight / 2;
        this.add(this.tableTop);

        // Create four legs (cylinders)
        this.legs = [];
        const legPositions = [
            { x: this.tableTopWidth/2 - 0.3, z: this.tableTopDepth/2 - 0.3 },   // front right
            { x: -this.tableTopWidth/2 + 0.3, z: this.tableTopDepth/2 - 0.3 },  // front left  
            { x: this.tableTopWidth/2 - 0.3, z: -this.tableTopDepth/2 + 0.3 },  // back right
            { x: -this.tableTopWidth/2 + 0.3, z: -this.tableTopDepth/2 + 0.3 }  // back left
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
    }

    /**
     * updates the table (can be used for animations)
     */
    update() {
        // this.rotation.y += 0.01;
    }
}

export { MyTable };