import * as THREE from 'three';

class MyFrame extends THREE.Object3D {
    constructor(contents, dimensions, position = []) {
        super();
        this.contents = contents;
        this.dimensions = dimensions; // [0, 1]
        //this.position = position; // [0, 1, 2]

        this.createFrame(dimensions, position); 
    }

    createFrame(dimensions, position) {
        let squareSide = 0.2;
        const geometry = new THREE.BoxGeometry(dimensions[0] - squareSide / 2, squareSide, squareSide);
        this.woodTex = new THREE.TextureLoader().load('textures/wood.jpeg')
        const material = new THREE.MeshBasicMaterial( {
            color: 0x964B00,
            map: this.woodTex
        }); 

        const stick1 = new THREE.Mesh( geometry, material ); 
        const stick2 = new THREE.Mesh( geometry, material ); 
        stick1.position.z = dimensions[1] / 2;
        stick2.position.z = -dimensions[1] / 2;

        const geometry2 = new THREE.BoxGeometry(dimensions[1] + squareSide, squareSide, squareSide);
        const stick3 = new THREE.Mesh( geometry2, material ); 
        const stick4 = new THREE.Mesh( geometry2, material ); 
        stick3.position.x = dimensions[0] / 2;
        stick3.rotation.y = Math.PI / 2;
        stick4.position.x = -dimensions[0] / 2;
        stick4.rotation.y = Math.PI / 2;

        this.add(stick1);
        this.add(stick2);
        this.add(stick3);
        this.add(stick4);
    }



}

export { MyFrame }