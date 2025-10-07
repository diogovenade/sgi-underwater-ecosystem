import * as THREE from 'three';
import { MyBookStack } from './MyBookStack.js';

class MyShelves extends THREE.Object3D {
    constructor(contents) {
        super();
        this.contents = contents;

        this.shelfWidth = 3;
        this.shelfDepth = 1;
        this.shelfThickness = 0.1;
        this.shelfHeight = 4;
        this.numShelves = 4;
        this.sideThickness = 0.1;

        this.woodTexture = new THREE.TextureLoader().load('textures/wood.jpeg');
        this.woodTexture.wrapS = THREE.RepeatWrapping;
        this.woodTexture.wrapT = THREE.RepeatWrapping;
        this.woodTexture.repeat.set(2, 2);

        this.shelfMaterial = new THREE.MeshPhongMaterial({
            color: "#654321",
            map: this.woodTexture,
            specular: "#444444",
            shininess: 50
        });

        this.sideMaterial = new THREE.MeshPhongMaterial({
            color: "#5D4037",
            map: this.woodTexture,
            specular: "#333333",
            shininess: 40
        });

        this.buildShelves();
    }

    buildShelves() {
        const leftSideGeometry = new THREE.BoxGeometry(
            this.sideThickness,
            this.shelfHeight,
            this.shelfDepth
        );
        this.leftSide = new THREE.Mesh(leftSideGeometry, this.sideMaterial);
        this.leftSide.position.set(
            -this.shelfWidth / 2 + this.sideThickness / 2,
            this.shelfHeight / 2,
            0
        );
        this.add(this.leftSide);

        const rightSideGeometry = new THREE.BoxGeometry(
            this.sideThickness,
            this.shelfHeight,
            this.shelfDepth
        );
        this.rightSide = new THREE.Mesh(rightSideGeometry, this.sideMaterial);
        this.rightSide.position.set(
            this.shelfWidth / 2 - this.sideThickness / 2,
            this.shelfHeight / 2,
            0
        );
        this.add(this.rightSide);

        const backGeometry = new THREE.BoxGeometry(
            this.shelfWidth - 2 * this.sideThickness,
            this.shelfHeight,
            this.sideThickness
        );
        this.backPanel = new THREE.Mesh(backGeometry, this.sideMaterial);
        this.backPanel.position.set(
            0,
            this.shelfHeight / 2,
            -this.shelfDepth / 2 + this.sideThickness / 2
        );
        this.add(this.backPanel);

        this.shelves = [];
        const shelfGeometry = new THREE.BoxGeometry(
            this.shelfWidth - 2 * this.sideThickness,
            this.shelfThickness,
            this.shelfDepth
        );

        const spacing = this.shelfHeight / (this.numShelves);

        for (let i = 0; i <= this.numShelves; i++) {
            const shelf = new THREE.Mesh(shelfGeometry, this.shelfMaterial);
            const yPosition = i * spacing + this.shelfThickness / 2;
            shelf.position.set(0, yPosition, 0);
            this.shelves.push(shelf);
            this.add(shelf);
        }

        this.addDecorativeItems();
    }

    addDecorativeItems() {
        const bookColors = ["#8B0000", "#006400", "#4B0082", "#FF8C00", "#2F4F4F"];
        
        for (let i = 0; i < 5; i++) {
            const bookGeometry = new THREE.BoxGeometry(0.15, 0.4, 0.25);
            const bookMaterial = new THREE.MeshPhongMaterial({
                color: bookColors[i],
                specular: "#222222",
                shininess: 30
            });
            const book = new THREE.Mesh(bookGeometry, bookMaterial);
            book.position.set(
                -1 + (i * 0.4),
                this.shelfHeight / this.numShelves + 0.25,
                0.2
            );
            book.rotation.y = (Math.random() - 0.5) * 0.2;
            this.add(book);
        }

        const bookStack1 = new MyBookStack(this.contents);
        bookStack1.position.set(
            -0.8,
            2 * (this.shelfHeight / this.numShelves) + this.shelfThickness,
            0.15
        );
        bookStack1.scale.set(0.8, 0.8, 0.8);
        this.add(bookStack1);

        const bookStack2 = new MyBookStack(this.contents);
        bookStack2.position.set(
            0.5,
            3 * (this.shelfHeight / this.numShelves) + this.shelfThickness,
            0.15
        );
        bookStack2.scale.set(0.7, 0.7, 0.7);
        bookStack2.rotation.y = Math.PI / 6;
        this.add(bookStack2);

        const vaseGeometry = new THREE.CylinderGeometry(0.08, 0.1, 0.3, 12);
        const vaseMaterial = new THREE.MeshPhongMaterial({
            color: "#8B4513",
            specular: "#666666",
            shininess: 60
        });
        const vase = new THREE.Mesh(vaseGeometry, vaseMaterial);
        vase.position.set(
            0.8,
            2 * (this.shelfHeight / this.numShelves) + 0.2,
            0.2
        );
        this.add(vase);

        const decorSphereGeometry = new THREE.SphereGeometry(0.12, 16, 12);
        const decorSphereMaterial = new THREE.MeshPhongMaterial({
            color: "#4A4A4A",
            specular: "#888888",
            shininess: 80
        });
        const decorSphere = new THREE.Mesh(decorSphereGeometry, decorSphereMaterial);
        decorSphere.position.set(
            -0.8,
            3 * (this.shelfHeight / this.numShelves) + 0.15,
            0.2
        );
        this.add(decorSphere);
    }
}

export { MyShelves };