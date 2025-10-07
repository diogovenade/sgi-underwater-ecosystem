import * as THREE from 'three';

class MyBookStack extends THREE.Object3D {

    constructor(contents) {
        super();
        this.contents = contents;
        this.createBookStack();
    }

    /**
     * creates a stack of books on the table
     */
    createBookStack() {
        //const bookStack = new THREE.Object3D();

        const bookColors = ["#8B0000", "#006400", "#4B0082", "#FF8C00"];
        for (let i = 0; i < 4; i++) {
            const bookGeometry = new THREE.BoxGeometry(0.6, 0.08, 0.4);
            const bookMaterial = new THREE.MeshPhongMaterial({
            color: bookColors[i],
            specular: "#222222",
            shininess: 30
            });
            const book = new THREE.Mesh(bookGeometry, bookMaterial);
            book.position.set(0, i * 0.08, 0);
            book.rotation.y = (i % 2) * 0.1; // Slight rotation for realism
            //bookStack.add(book);
            this.add(book);
        }

        this.position.set(1.2, 1.5, -0.8); // On the table
    }

}

export { MyBookStack };