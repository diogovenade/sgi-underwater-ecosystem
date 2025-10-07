import * as THREE from 'three';

class MyFruitBowl extends THREE.Object3D {
    constructor(contents, tableHeight) {
        super();
        this.contents = contents;
        this.createFruitBowl(tableHeight);
    }
    /**
     * creates a fruit bowl with fruits on the table
     */
    createFruitBowl(tableHeight) {
        // const fruitBowl = new THREE.Object3D();
        // Bowl (half sphere rendered on both sides)
        const bowlGeometry = new THREE.SphereGeometry(
            0.4, 16, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5
        );
        const bowlMaterial = new THREE.MeshPhongMaterial({
            color: "#FFFFFF",
            specular: "#CCCCCC",
            shininess: 80,
            side: THREE.DoubleSide  // Render both sides to fix transparency
        });
        const bowl = new THREE.Mesh(bowlGeometry, bowlMaterial);
        this.add(bowl); // Add directly to this MyFruitBowl instance

        // Fruits (spheres)
        const fruitColors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4"];
        for (let i = 0; i < 4; i++) {
            const fruitGeometry = new THREE.SphereGeometry(0.08, 8, 6);
            const fruitMaterial = new THREE.MeshPhongMaterial({
            color: fruitColors[i],
            specular: "#444444",
            shininess: 60
            });
            const fruit = new THREE.Mesh(fruitGeometry, fruitMaterial);
            
            // Random position within the bowl 
            const randomAngle = Math.random() * Math.PI * 2;
            const randomRadius = 0.05 + Math.random() * 0.3;
            fruit.position.set(
            Math.cos(randomAngle) * randomRadius,
            Math.random() * 0.01, // Small random height variation
            Math.sin(randomAngle) * randomRadius
            );
            this.add(fruit); // Add directly to this MyFruitBowl instance
        }

        // Position the entire fruit bowl on the table
        this.position.set(1.3, 0.4 + tableHeight, 0.5);
    }
}

export { MyFruitBowl };