import * as THREE from 'three';

class Aquarium extends THREE.Object3D {

    constructor(dimensions) {
        super();
        this.dimensions = dimensions;
        this.createAquarium();
    }

    /**
     * Creates an aquarium environment with fish and decorations
     */
    createAquarium() {

        // Create aquarium glass container
        const aquariumGeometry = new THREE.BoxGeometry(this.dimensions.x, this.dimensions.y, this.dimensions.z);
        const aquariumMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x87CEEB, 
            transparent: true, 
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        this.aquariumContainer = new THREE.Mesh(aquariumGeometry, aquariumMaterial);
        this.aquariumContainer.position.set(0, 0, 0);
        this.add(this.aquariumContainer);

        // Create water fog effect
        this.fog = new THREE.Fog(0x006994, 1, 50);

        // Create aquarium floor
        // const floorGeometry = new THREE.PlaneGeometry(18, 18);
        // const floorMaterial = new THREE.MeshPhongMaterial({ 
        //     color: 0x8B7355,
        //     side: THREE.DoubleSide
        // });
        // const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        // floor.rotation.x = -Math.PI / 2;
        // floor.position.set(0, -5.9, 0);
        // this.add(floor);

        // Add underwater lighting
        const underwaterLight = new THREE.PointLight(0x4169E1, 200, 0);
        underwaterLight.position.set(0, 0, 0);
        this.add(underwaterLight);

        // Add surface light effect
        const surfaceLight = new THREE.DirectionalLight(0x87CEEB, 0.5);
        surfaceLight.position.set(0, 8, 0);
        this.add(surfaceLight);
    }

}

export { Aquarium };