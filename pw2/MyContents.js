import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';
import { Aquarium } from './objects/Aquarium.js';
import { Corals } from './objects/Corals.js';
import { FishGroup } from './objects/FishGroup.js';
import { Seaweed } from './objects/Seaweed.js';
import { Terrain } from './objects/Terrain.js';
import { Rock } from './objects/Rock.js';
import { RockGroup } from './objects/RockGroup.js';
import { Submarine } from './objects/Submarine.js';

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
        this.animationTime = 0;
    }

    
    /**
     * initializes the contents
     */
    init() {
       
        // create once 
        /*if (this.axis === null) {
            // create and attach the axis to the scene
            this.axis = new MyAxis(this)
            this.app.scene.add(this.axis)
        }*/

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

        // Create aquarium environment
        this.aquarium = new Aquarium(this);
        this.app.scene.add(this.aquarium);
        this.app.scene.fog = this.aquarium.fog;

        this.corals = new Corals(this);
        this.app.scene.add(this.corals);

        this.fishGroup = new FishGroup(this);
        this.app.scene.add(this.fishGroup);

        // this.seaweed = new Seaweed(this);
        // this.app.scene.add(this.seaweed);

        // Add terrain (ocean floor)
        this.terrain = new Terrain({
            width: 20,
            depth: 20,
            segments: 20,
            heightVariation: 1,
            sandColor: 0xC2B280
        });
        this.app.scene.add(this.terrain);

        const rockCluster1 = new RockGroup({
            numRocks: 4,
            baseSize: 0.6
        });
        rockCluster1.position.set(-5, -4.5, -3);
        this.app.scene.add(rockCluster1);

        const rockCluster2 = new RockGroup({
            numRocks: 3,
            baseSize: 0.8
        });
        rockCluster2.position.set(4, -4.5, 2);
        this.app.scene.add(rockCluster2);

        // Add submarine at the center of the scene
        this.submarine = new Submarine({
            bodyLength: 4.0,
            bodyRadius: 0.8,
            periscopeEnabled: true
        });
        this.submarine.position.set(0, 0, 0); // Center of the scene
        // this.submarine.rotation.y = Math.PI / 2;
        this.app.scene.add(this.submarine);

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
     * Toggles aquarium visibility
     */
    toggleAquarium() {
        // this.aquariumEnabled = !this.aquariumEnabled;
        
        // if (this.aquarium) {
        //     this.aquarium.visible = this.aquariumEnabled;
        // }
        
        // // Toggle fog
        // if (this.aquariumEnabled) {
        //     this.app.scene.fog = new THREE.Fog(0x006994, 1, 50);
        // } else {
        //     this.app.scene.fog = null;
        // }
    }

    /**
     * updates the contents
     * this method is called from the render method of the app
     * 
     */
    update() {
        this.count += 1
        this.animationTime += 0.016; // ~60fps

        if (this.fishGroup) {
            this.fishGroup.update();
        }

        // Update submarine camera to follow the submarine
        if (this.submarine && this.app.cameras['Submarine']) {
            const submarineCamera = this.app.cameras['Submarine'];
            
            this.submarine.position.copy(submarineCamera.position);
            
            const lookAtPoint = new THREE.Vector3();
            this.submarine.getWorldDirection(lookAtPoint);            
            lookAtPoint.add(this.submarine.position);
            submarineCamera.lookAt(lookAtPoint);
        }
    }

}

export { MyContents };