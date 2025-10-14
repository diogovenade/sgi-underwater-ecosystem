import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';

/**
 *  This class contains the contents of out application
 */
class MyContents  {

    /**
       constructs the object
       @param {MyApp} app The application object
    */ 
    constructor(app) {
        this.app = app
        this.axis = null

        // box related attributes
        this.boxMesh = null
        this.boxMeshSize = 1.0
        this.boxEnabled = true
        this.lastBoxEnabled = null
        this.boxDisplacement = new THREE.Vector3(0,2,0)

        // plane related attributes
        this.diffusePlaneColor = "#00ffff"
        this.specularPlaneColor = "#777777"
        this.planeShininess = 30
        this.planeMaterial = new THREE.MeshPhongMaterial({ color: this.diffusePlaneColor, 
            specular: this.specularPlaneColor, emissive: "#000000", shininess: this.planeShininess })

        this.planeMaterial2 = new THREE.MeshPhongMaterial({ color: "#ff0000", 
                specular: this.specularPlaneColor, emissive: "#000000", shininess: this.planeShininess })

        this.planeMaterial3 = new THREE.MeshPhongMaterial({ color: "#00ff00", 
                specular: this.specularPlaneColor, emissive: "#000000", shininess: this.planeShininess })

        // aquarium related attributes
        this.aquariumEnabled = true;
        this.fishArray = [];
        this.animationTime = 0;
    }

    
    /**
     * initializes the contents
     */
    init() {
       
        // create once 
        if (this.axis === null) {
            // create and attach the axis to the scene
            this.axis = new MyAxis(this)
            this.app.scene.add(this.axis)
        }

        // add a point light on top of the model
        const pointLight = new THREE.PointLight( 0xffffff, 500, 0 );
        pointLight.position.set( 0, 20, 0 );
        this.app.scene.add( pointLight );

        // add a point light helper for the previous point light
        const sphereSize = 0.5;
        const pointLightHelper = new THREE.PointLightHelper( pointLight, sphereSize );
        this.app.scene.add( pointLightHelper );

        // add an ambient light
        const ambientLight = new THREE.AmbientLight( 0x555555 );
        this.app.scene.add( ambientLight );

        // criação de um "grafo" em jeito de exemplo de dois nós ascendentes para o mesmo nó descendente.
        this.boxMaterial = new THREE.MeshPhongMaterial({ color: "#ff0000"})
        this.box1 = new THREE.Mesh(new THREE.BoxGeometry(1,1,1), this.boxMaterial );

        this.group1 = new THREE.Group();
        this.group1.add(this.box1);

        this.group2 = new THREE.Group();
        this.group2.scale.set(1.5, 1.5, 1.5);
        this.group2.position.set(5.0,0.0,0.0)
        this.group2.add(this.group1)

        let cloned = this.group1.clone()
        cloned.children[0].material = new THREE.MeshPhongMaterial({ color: "#00ff00"})
        cloned.children[0].material.needsUpdate = true

        this.group3 = new THREE.Group();
        this.group3.scale.set(0.5, 0.5, 0.5);
        this.group3.position.set(-5.0,0.0,0.0)
        this.group3.add(cloned)

        this.app.scene.add(this.group2)
        this.app.scene.add(this.group3)

        // Create aquarium environment
        this.createAquarium();

        this.count = 0

    }
    
    /**
     * updates the diffuse plane color and the material
     * @param {THREE.Color} value 
     */
    updateDiffusePlaneColor(value) {
       
    }
    /**
     * updates the specular plane color and the material
     * @param {THREE.Color} value 
     */
    updateSpecularPlaneColor(value) {
        
    }
    /**
     * updates the plane shininess and the material
     * @param {number} value 
     */
    updatePlaneShininess(value) {
      
    }
    
    /**
     * rebuilds the box mesh if required
     * this method is called from the gui interface
     */
    rebuildBox() {
    }

    /**
     * Creates an aquarium environment with fish and decorations
     */
    createAquarium() {
        if (!this.aquariumEnabled) return;

        // Create aquarium glass container
        const aquariumGeometry = new THREE.BoxGeometry(20, 12, 20);
        const aquariumMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x87CEEB, 
            transparent: true, 
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        this.aquariumContainer = new THREE.Mesh(aquariumGeometry, aquariumMaterial);
        this.aquariumContainer.position.set(0, -8, 0);
        this.app.scene.add(this.aquariumContainer);

        // Create water fog effect
        this.app.scene.fog = new THREE.Fog(0x006994, 1, 50);

        // Create aquarium floor
        const floorGeometry = new THREE.PlaneGeometry(18, 18);
        const floorMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x8B7355,
            side: THREE.DoubleSide
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -14, 0);
        this.app.scene.add(floor);

        // Create coral and rocks
        this.createCorals();

        // Create fish
        this.createFish();

        // Create seaweed
        this.createSeaweed();

        // Add underwater lighting
        const underwaterLight = new THREE.PointLight(0x4169E1, 200, 0);
        underwaterLight.position.set(0, -8, 0);
        this.app.scene.add(underwaterLight);

        // Add surface light effect
        const surfaceLight = new THREE.DirectionalLight(0x87CEEB, 0.5);
        surfaceLight.position.set(0, 10, 0);
        this.app.scene.add(surfaceLight);
    }

    /**
     * Creates coral decorations
     */
    createCorals() {
        for (let i = 0; i < 8; i++) {
            const coralGeometry = new THREE.SphereGeometry(0.5 + Math.random() * 0.5, 8, 6);
            const coralMaterial = new THREE.MeshPhongMaterial({ 
                color: [0xFF6B6B, 0xFF8E8E, 0xFFB6B6, 0xFFA0A0][Math.floor(Math.random() * 4)]
            });
            const coral = new THREE.Mesh(coralGeometry, coralMaterial);
            coral.position.set(
                (Math.random() - 0.5) * 16,
                -13 + Math.random() * 2,
                (Math.random() - 0.5) * 16
            );
            coral.scale.y = 1 + Math.random();
            this.app.scene.add(coral);
        }
    }

    /**
     * Creates animated fish
     */
    createFish() {
        for (let i = 0; i < 15; i++) {
            const fishGroup = new THREE.Group();
            
            // Fish body
            const bodyGeometry = new THREE.SphereGeometry(0.3, 8, 6);
            const bodyMaterial = new THREE.MeshPhongMaterial({ 
                color: [0xFF4500, 0xFF6347, 0xFFD700, 0x32CD32, 0x4169E1][Math.floor(Math.random() * 5)]
            });
            const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
            body.scale.z = 1.5;
            fishGroup.add(body);

            // Fish tail
            const tailGeometry = new THREE.ConeGeometry(0.2, 0.4, 4);
            const tailMaterial = new THREE.MeshPhongMaterial({ color: bodyMaterial.color });
            const tail = new THREE.Mesh(tailGeometry, tailMaterial);
            tail.position.z = -0.6;
            tail.rotation.x = Math.PI / 2;
            fishGroup.add(tail);

            // Set random position and movement properties
            fishGroup.position.set(
                (Math.random() - 0.5) * 18,
                -12 + Math.random() * 8,
                (Math.random() - 0.5) * 18
            );
            
            fishGroup.userData = {
                speed: 0.01 + Math.random() * 0.02,
                radius: 3 + Math.random() * 5,
                angle: Math.random() * Math.PI * 2,
                verticalOffset: Math.random() * 2 - 1,
                initialY: fishGroup.position.y
            };

            this.fishArray.push(fishGroup);
            this.app.scene.add(fishGroup);
        }
    }

    /**
     * Creates seaweed decorations
     */
    createSeaweed() {
        for (let i = 0; i < 10; i++) {
            const seaweedGroup = new THREE.Group();
            
            for (let j = 0; j < 3; j++) {
                const seaweedGeometry = new THREE.CylinderGeometry(0.05, 0.1, 2 + Math.random());
                const seaweedMaterial = new THREE.MeshPhongMaterial({ color: 0x228B22 });
                const seaweed = new THREE.Mesh(seaweedGeometry, seaweedMaterial);
                seaweed.position.y = 1 + j * 0.5;
                seaweed.position.x = (Math.random() - 0.5) * 0.5;
                seaweedGroup.add(seaweed);
            }
            
            seaweedGroup.position.set(
                (Math.random() - 0.5) * 16,
                -14,
                (Math.random() - 0.5) * 16
            );
            
            this.app.scene.add(seaweedGroup);
        }
    }

    /**
     * Toggles aquarium visibility
     */
    toggleAquarium() {
        this.aquariumEnabled = !this.aquariumEnabled;
        
        if (this.aquariumContainer) {
            this.aquariumContainer.visible = this.aquariumEnabled;
        }
        
        // Toggle fog
        if (this.aquariumEnabled) {
            this.app.scene.fog = new THREE.Fog(0x006994, 1, 50);
        } else {
            this.app.scene.fog = null;
        }
    }
    

    /**
     * updates the contents
     * this method is called from the render method of the app
     * 
     */
    update() {
        this.count += 1
        this.animationTime += 0.016; // ~60fps

        // depois de 2 segundos
	    if (this.count === 120) { // aprox 2 segundos (60fps)
	        // troca a propriedade cor do material da box.
            // isto troca o aspeto de todos os objetos a quem foi atribuído
            // este material (no exemplo, apenas 1 objeto)
            this.boxMaterial.color.setRGB( 0 ,1, 1 )
        }

        // Animate fish
        this.fishArray.forEach(fish => {
            const userData = fish.userData;
            userData.angle += userData.speed;
            
            fish.position.x = Math.cos(userData.angle) * userData.radius;
            fish.position.z = Math.sin(userData.angle) * userData.radius;
            fish.position.y = userData.initialY + Math.sin(this.animationTime + userData.verticalOffset) * 0.5;
            
            // Make fish face their movement direction
            fish.lookAt(
                fish.position.x + Math.cos(userData.angle + 0.1),
                fish.position.y,
                fish.position.z + Math.sin(userData.angle + 0.1)
            );
        });
    }

}

export { MyContents };