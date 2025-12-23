import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';
import { Aquarium } from './objects/Aquarium.js';
import { Corals } from './objects/Corals.js';
import { TallCorals } from './objects/TallCorals.js';
import { FishGroup } from './objects/FishGroup.js';
import { Terrain } from './objects/Terrain.js';
import { RockGroup } from './objects/RockGroup.js';
import { Submarine } from './objects/Submarine.js';
import { Seaweed } from './objects/Seaweed.js';
import { NormalSeaweed } from './objects/NormalSeaweed.js';
import { Shark } from './objects/Shark.js';
import { KeyframeAnimator } from './utils/KeyframeAnimator.js';
import { BVHManager } from './utils/BVHManager.js';
import { SelectionManager } from './utils/SelectionManager.js';
import { MarineSnow } from './objects/MarineSnow.js';
import Bubbles from './objects/Bubbles.js';
import SandParticles from './objects/SandParticles.js';

/**
 *  This class contains the contents of out application
 */
class MyContents {

  /**
     constructs the object
     @param {MyApp} app The application object
  */
  constructor(app) {
    this.app = app
    this.axis = null

    this.worldSize = 30;

    // aquarium related attributes
    this.aquariumEnabled = true;
    this.animationTime = 0;
    this.aquariumDimensions = { x: this.worldSize * 2, y: this.worldSize, z: this.worldSize * 2 };

    this.fishGroupProperties = {
      worldSize: this.worldSize,
      numberFish: 6 + Math.floor(Math.random() * 10)
    };

    // wireframe mode
    this.wireframe = false;

    // BVH manager for efficient spatial indexing
    this.bvhManager = new BVHManager();
    this.showBVHHelpers = false;
    this.bvhHelpers = [];

    // Object selection manager
    this.selectionManager = new SelectionManager();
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

    // sunlight
    const sunlight = new THREE.DirectionalLight(0xd0e8ff, 6);
    sunlight.position.set(20, 40, 20);
    sunlight.castShadow = true;
    
    // shadow properties for the sunlight
    sunlight.shadow.mapSize.width = 512;
    sunlight.shadow.mapSize.height = 512;
    sunlight.shadow.camera.near = 35;
    sunlight.shadow.camera.far = 80;
    sunlight.shadow.camera.left = -this.worldSize * 1.5;
    sunlight.shadow.camera.right = this.worldSize * 1.5;
    sunlight.shadow.camera.top = this.worldSize;
    sunlight.shadow.camera.bottom = -this.worldSize - 10;
    
    this.app.scene.add(sunlight);
    this.sunlightHelper = new THREE.CameraHelper(sunlight.shadow.camera);
    this.sunlightHelper.visible = false;
    this.app.scene.add(this.sunlightHelper); 
    this.sunlight = sunlight;
    this.sunlightHelperVisible = false;

    // Create aquarium environment
    this.aquarium = new Aquarium(this.aquariumDimensions);
    this.app.scene.add(this.aquarium);
    this.app.scene.fog = this.aquarium.fog;

    this.rockClusters = Array.from({length: 2 + Math.floor(Math.random() * 4)}, () => {
      const rockCluster = new RockGroup({
        numRocks: 3 + Math.floor(Math.random() * 3),
        baseSize: 0.6 + Math.random() * 0.25,
        renderer: this.app.renderer
      });
      rockCluster.position.set(
        (Math.random() - 0.5) * 2 * (this.worldSize - 3), 
        -(this.worldSize / 2) + 0.6, 
        (Math.random() - 0.5) * 2 * (this.worldSize - 3)
      );
      rockCluster.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      this.app.scene.add(rockCluster);
      return rockCluster;
    });

    this.corals = new Corals(this.worldSize);
    this.app.scene.add(this.corals);

    this.tallCorals = new TallCorals(this.worldSize, (tallCorals) => {
      tallCorals.children.forEach(coral => {
        this.bvhManager.indexObject(coral, 'coral');
        coral.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
      });
      console.log('Indexed', tallCorals.children.length, 'tall corals');
    });
    this.app.scene.add(this.tallCorals);

    this.seaweeds = new Seaweed(this.worldSize, (seaweeds) => {
      seaweeds.children.forEach(seaweed => {
        this.bvhManager.indexObject(seaweed, 'seaweed');
      });
      console.log('Indexed', seaweeds.children.length, 'seaweeds');
    });
    this.app.scene.add(this.seaweeds);

    // Add procedural seaweeds created with Three.js geometry
    this.normalSeaweeds = new NormalSeaweed(this.worldSize, 6, (seaweeds) => {
      seaweeds.children.forEach(seaweed => {
        this.bvhManager.indexObject(seaweed, 'seaweed');
      });
      console.log('Indexed', seaweeds.children.length, 'procedural seaweeds');
    });
    this.app.scene.add(this.normalSeaweeds);

    this.shark = new Shark(this)
    this.shark.scale.setScalar(-5)
    this.app.scene.add(this.shark)

    // Generate a circular path
    const sharkPath = KeyframeAnimator.generateCircularPath();

    // Create the animator
    this.sharkAnimator = new KeyframeAnimator(this.shark, sharkPath);
    this.sharkAnimator.start();

    // Add terrain (ocean floor)
    this.terrain = new Terrain({
      width: this.worldSize * 2,
      depth: this.worldSize * 2,
      height: - (this.worldSize / 2) + 0.7,
    });
    this.terrain.traverse((child) => {
      if (child.isMesh) {
        child.receiveShadow = true;
      }
    });
    this.app.scene.add(this.terrain);


    // Add submarine at the center of the scene
    this.submarine = new Submarine({
      bodyLength: 4.0,
      bodyRadius: 0.8,
      worldSize: this.aquariumDimensions,
      periscopeEnabled: true
    });
    this.submarine.position.set(0, 0, 0); // Center of the scene
    this.submarine.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    this.app.scene.add(this.submarine);

    this.marineSnow = new MarineSnow(
      2000, // particle count
      { x: this.worldSize * 2, y: this.worldSize, z: this.worldSize * 2 }, // spawn region
      -this.worldSize / 2 // seabed Y
    );
    this.app.scene.add(this.marineSnow);


    this.bubbles = new Bubbles(
      {
        count: 200,
        aquariumBottomY: -this.worldSize / 2,
        aquariumTopY: this.worldSize,
        spread: 2,
        activeCamera: this.app.activeCamera
      }
    )

    this.app.scene.add(this.bubbles)

    this.sandParticles = new SandParticles(-this.worldSize / 2)
    this.app.scene.add(this.sandParticles)
    this.selectionManager.addSandParticleSystem(this.sandParticles)

    
    // Setup video texture for submarine windows
    this.submarine.setupVideoTexture('./textures/waving_friends.mp4');

    // Create 1 non-boids fish group
    this.fishGroups = [];

    const nonBoidsGroup = new FishGroup(this.fishGroupProperties, false, this.app.activeCamera);
    nonBoidsGroup.setDangerousEntities([this.submarine, this.shark]);
    nonBoidsGroup.setBVHManager(this.bvhManager);
    this.app.scene.add(nonBoidsGroup);
    this.fishGroups.push(nonBoidsGroup);

    // Create 3 boids fish groups
    for (let i = 0; i < 3; i++) {
      const boidsGroup = new FishGroup(this.fishGroupProperties, true, this.app.activeCamera);
      boidsGroup.setDangerousEntities([this.submarine, this.shark]);
      boidsGroup.setBVHManager(this.bvhManager);
      this.app.scene.add(boidsGroup);
      this.fishGroups.push(boidsGroup);
    }

    // Give each fish group access to all other fish groups for neighbor queries
    this.fishGroups.forEach(group => {
      group.setAllFishGroups(this.fishGroups);
    });

    this.count = 0

    this.indexSceneObjects();
  }

  /**
   * Index all scene objects using BVH for efficient spatial queries
   */
  indexSceneObjects() {
    console.log('Indexing scene objects with BVH...');
    
    this.bvhManager.indexObject(this.terrain, 'terrain');
    this.bvhManager.indexObject(this.aquarium, 'aquarium');
    this.bvhManager.indexObject(this.submarine, 'submarine');
    this.bvhManager.indexObject(this.shark, 'shark');
    this.bvhManager.indexObject(this.terrain, 'terrain');
    
    this.rockClusters.forEach(rockCluster => {
      rockCluster.children.forEach(rock => {
        this.bvhManager.indexObject(rock, 'rock');
      });
    });
    
    this.corals.children.forEach(coralLOD => {
        this.bvhManager.indexObject(coralLOD, 'coral');
    });
    // Note: tallCorals and seaweeds are indexed asynchronously via callbacks
    
    this.fishGroups.forEach(group => {
      group.fishArray.forEach(fishData => {
        this.bvhManager.indexObject(fishData.lod, 'fish');
      });
    });

    // Log BVH statistics
    const stats = this.bvhManager.getStats();
    console.log('BVH Index Statistics:', stats);
  }

  /**
   * Toggle BVH bounding box helpers for visualization
   * @param {boolean} value - Whether to show helpers
   */
  toggleBVHHelpers(value) {
    this.showBVHHelpers = value;
    
    // Remove existing helpers
    this.bvhHelpers.forEach(({ helper }) => {
      this.app.scene.remove(helper);
    });
    this.bvhHelpers = [];

    // Add new helpers if enabled
    if (value) {
      this.bvhHelpers = this.bvhManager.createBoundingBoxHelpers(this.app.scene);
      console.log(`Created ${this.bvhHelpers.length} bounding box helpers`);
    }
  }

  /**
   * Select an object and highlight it (delegates to SelectionManager)
   * @param {THREE.Object3D} object - The object to select (null to deselect)
   * @param {string} objectType - The type of the selected object
   */
  selectObject(object, objectType = null, intersectionPoint) {
    this.selectionManager.selectObject(object, objectType, intersectionPoint);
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
   * toggles wireframe mode for all materials in the scene
   * @param {boolean} value 
   */
  setWireframe(value) {
    this.wireframe = value;
    
    // Traverse the entire scene and update all materials
    this.app.scene.traverse((object) => {
      if (object.isMesh && object.material) {
        if (Array.isArray(object.material)) {
          // Handle multiple materials
          object.material.forEach(mat => {
            mat.wireframe = value;
          });
        } else {
          // Handle single material
          object.material.wireframe = value;
        }
      }
    });
  }

    /**
     * updates the contents
     * this method is called from the render method of the app
     * 
     */
    update(time) {
        const delta = this.lastTime ? (time - this.lastTime) * 0.001 : 0.016;
        this.lastTime = time;


        this.time = time * 0.001;
        for (const fishGroup of this.fishGroups) {
          if (fishGroup) {
            fishGroup.update(delta);
          }
        }

        if (this.seaweeds) {
            this.seaweeds.update(this.time);
        }

        if (this.normalSeaweeds) {
          this.normalSeaweeds.update(this.time);
        }

        if (this.corals) {
            this.corals.update(this.time, this.app.activeCamera);
        }

        this.count += 1
        this.animationTime += 0.016; // ~60fps

        if (this.app.activeCameraName !== 'Free-Fly') {
            this.submarine.updateMovement(this.app.keys);
        }
        
        // Update video texture on submarine windows
        this.submarine.updateVideoTexture();
        
        // Update shield effect
        this.submarine.updateShield(this.time);

        // Update warning light
        this.submarine.updateWarningLight(this.time);


        if (this.app.activeCameraName === 'Submarine') {
            this.updateSubmarineCamera();
        }

        this.sharkAnimator.update(this.time);

        if (this.bvhManager.enabled) {
            // Update bounds for moving objects
            const movingObjects = [this.submarine, this.shark];
            
            // Add all fish LODs
            this.fishGroups.forEach(group => {
              group.fishArray.forEach(fishData => {
                movingObjects.push(fishData.lod);
              });
            });
            
            this.bvhManager.updateBounds(movingObjects);
        }

        if (this.showBVHHelpers && this.bvhHelpers.length > 0) {
            this.bvhManager.updateBoundingBoxHelpers(this.bvhHelpers);
        }

        this.marineSnow.update(delta);
        this.bubbles.update(delta);
        this.sandParticles.update(delta)
        
        // Update sunlight camera helper to reflect any changes
        if (this.sunlightHelper) {
            this.sunlightHelper.update();
        }
  }


  /**
   * Updates the submarine camera to follow the submarine as a first-person view
   */
  updateSubmarineCamera() {
    const submarineCamera = this.app.cameras['Submarine'];

    if (submarineCamera && this.submarine) {
      const submarineWorldPosition = new THREE.Vector3();
      const submarineWorldQuaternion = new THREE.Quaternion();

      this.submarine.getWorldPosition(submarineWorldPosition);
      this.submarine.getWorldQuaternion(submarineWorldQuaternion);

      // Position camera at the periscope lens location
      const params = this.submarine.params;
      const cameraOffset = new THREE.Vector3(
        0,
        params.bodyRadius + params.hatchHeight + params.periscopeVerticalHeight,
        params.bodyLength / 4 + params.hatchRadius * 0.6 - params.periscopeHorizontalLength
      );
      cameraOffset.applyQuaternion(submarineWorldQuaternion);

      submarineCamera.position.copy(submarineWorldPosition).add(cameraOffset);
      submarineCamera.quaternion.copy(submarineWorldQuaternion);
    }
  }
}

export { MyContents };