import * as THREE from 'three';

class MyShelves extends THREE.Object3D {
    constructor(contents) {
        super();
        this.contents = contents;

        this.shelfWidth = 1.5;
        this.shelfHeight = 1.5;
        this.shelfDepth = 0.5;

        this.shelfGeometry = new THREE.BoxGeometry(this.shelfWidth, this.shelfHeight, this.shelfWidth);
        this.shelfTex = new THREE.TextureLoader().load('textures/drawer.png');
        this.shelfMaterial = new THREE.MeshPhongMaterial({ 
            color: "#563232", 
            specular: "#444444", 
            shininess: 60
        });

        this.shelf1 = new THREE.Mesh(this.shelfGeometry, this.shelfMaterial);
        this.shelf2 = new THREE.Mesh(this.shelfGeometry, this.shelfMaterial);
        this.shelf2.position.y = 1;
        this.shelf3 = new THREE.Mesh(this.shelfGeometry, this.shelfMaterial);
        this.shelf3.position.y = 2;
        this.shelf4 = new THREE.Mesh(this.shelfGeometry, this.shelfMaterial);
        this.shelf4.position.y = 3;

        this.add(this.shelf1, this.shelf2, this.shelf3, this.shelf4);

    }
}

export { MyShelves };