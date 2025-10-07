import * as THREE from 'three';

class MyDoor extends THREE.Object3D {
    constructor(contents) {
        super();
        this.contents = contents;

        this.doorWidth = 4;
        this.doorHeight = 6.5;

        this.doorGeometry = new THREE.PlaneGeometry(this.doorWidth, this.doorHeight);
        this.doorTexture = new THREE.TextureLoader().load('textures/door.jpg');

        this.doorMaterial = new THREE.MeshPhongMaterial({
            map: this.doorTexture
        })

        this.door = new THREE.Mesh(this.doorGeometry, this.doorMaterial);
        this.add(this.door);
    }
}

export { MyDoor };