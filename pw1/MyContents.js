import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';
import { MyTable } from './objects/MyTable.js';
import { MyLamp } from './objects/MyLamp.js';
import { MyPainting } from './objects/MyPainting.js';
import { MyChair } from './objects/MyChair.js';
import { MyChandelier } from './objects/MyChandelier.js';
import { MyFruitBowl } from './objects/MyFruitBowl.js'
import { MyFruitBowl } from './objects/MyFruitBowl.js'
import { MyBookStack } from './objects/MyBookStack.js';
import { MyVaseWithFlowers } from './objects/MyVaseWithFlowers.js';
import { MyComputer } from './objects/MyComputer.js';
import { MyWallClock } from './objects/MyWallClock.js';
import { MyFrame } from './objects/MyFrame.js';
import { MyShelves } from './objects/MyShelves.js';
import { MyDoor } from './objects/MyDoor.js';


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

    // scene objects
    this.table = null
    this.lamp = null
    this.chair1 = null
    this.chair2 = null
    this.decorativeObjects = []

    // lights
    this.spotLight = null
    this.spotLightHelper = null
    this.spotLightColor = 0xF5F5DC
    this.spotLightIntensity = 5
    this.spotLightDistance = 14
    this.spotLightAngle = Math.PI / 4
    this.spotLightAngleDegrees = THREE.MathUtils.radToDeg(this.spotLightAngle)
    this.spotLightPenumbra = 0.2
    this.spotLightDecay = 0.2
    this.spotLightPositionY = 8
    this.spotLightTargetY = 0

    // box related attributes
    this.boxMesh = null
    this.boxMeshSize = 1.0
    this.boxEnabled = false
    this.lastBoxEnabled = null
    this.boxDisplacement = new THREE.Vector3(0, 2, 0)

    // Textures
    this.floorTex = new THREE.TextureLoader().load('textures/floor.png')
    this.floorTex.wrapS = THREE.MirroredRepeatWrapping
    this.floorTex.wrapT = THREE.MirroredRepeatWrapping
    this.floorTex.repeat.set(20, 10)

    this.windowTex = new THREE.TextureLoader().load('textures/window.jpg')
    this.windowTex.wrapS = THREE.ClampToEdgeWrapping
    this.windowTex.wrapT = THREE.ClampToEdgeWrapping

    this.windowTex.repeat.set(4, 2);
    this.windowTex.offset.set(-1.5, -0.5);

    this.tableTex = new THREE.TextureLoader().load('textures/100C.png')
    this.tableTex.wrapS = THREE.MirroredRepeatWrapping
    this.tableTex.wrapT = THREE.MirroredRepeatWrapping
    this.tableTex.repeat.set(20, 10)

    this.group1Tex = new THREE.TextureLoader().load('textures/grupo.png')
    this.group2Tex = new THREE.TextureLoader().load('textures/grupo2.jpeg')

    this.wallTex = new THREE.TextureLoader().load('textures/wall.png')

    this.landscapeTex = new THREE.TextureLoader().load('textures/landscape2.jpg')

    // plane related attributes
    this.diffusePlaneColor = "#808080"
    this.specularPlaneColor = "#808080"
    this.planeShininess = 100
    this.planeMaterial = new THREE.MeshPhongMaterial({
      color: this.diffusePlaneColor,
      specular: this.specularPlaneColor, emissive: "#000000", shininess: this.planeShininess
    })

    this.planeMaterialDiffuse = new THREE.MeshLambertMaterial({
      color: this.diffusePlaneColor,
      emissive: this.diffusePlaneColor,
      side: THREE.DoubleSide
    });

    this.floorMaterial = new THREE.MeshPhongMaterial({
      color: "#ffc18c",
      map: this.floorTex,
      shininess: 30
    })

    this.windowMaterial = new THREE.MeshPhongMaterial({
      map: this.windowTex,
      side: THREE.DoubleSide
    })

    this.wallMaterial = new THREE.MeshStandardMaterial({
      map: this.wallTex,
      side: THREE.DoubleSide
    })

    this.ceilingMaterial = new THREE.MeshLambertMaterial({
      map: this.wallTex,
    })

    this.landscapeMaterial = new THREE.MeshBasicMaterial({
      map: this.landscapeTex
    })

  }

  /**
   * builds the box mesh with material assigned
   */
  buildBox() {
    let boxMaterial = new THREE.MeshPhongMaterial({
      color: "#ffff77",
      specular: "#000000", emissive: "#000000", shininess: 90
    })

    // Create a Cube Mesh with basic material
    let box = new THREE.BoxGeometry(this.boxMeshSize, this.boxMeshSize, this.boxMeshSize);
    this.boxMesh = new THREE.Mesh(box, boxMaterial);
    this.boxMesh.position.y = this.boxDisplacement.y;
    // this.boxMesh.rotation.x = -Math.PI / 6;
    this.boxMesh.rotateX(-Math.PI / 6);
    this.boxMesh.rotateX(-Math.PI / 6);
    [this.boxMesh.scale.x, this.boxMesh.scale.y] = [3, 2]; // (3, 2, 1) scale 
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
    this.pointLight = new THREE.PointLight(0xffffff, 20, 0);
    this.pointLight.position.set(0, 7, 0);
    this.app.scene.add(this.pointLight);

    // add a point light helper for the previous point light
    const sphereSize = 0.5;
    const pointLightHelper = new THREE.PointLightHelper(this.pointLight, sphereSize);
    //this.app.scene.add( pointLightHelper );

    // add an ambient light
    const ambientLight = new THREE.AmbientLight( 0x444444, 20 );
    this.app.scene.add( ambientLight );

    // add a directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 3);
    directionalLight.position.set(-10, 5, 2);
    //directionalLight.target.position.set( 1, 0, 1 );

    const directionalLightHelper = new THREE.DirectionalLightHelper(directionalLight);
    //this.app.scene.add( directionalLight, /*directionalLightHelper*/ );

    // add a spot light
    this.spotLight = new THREE.SpotLight(this.spotLightColor, this.spotLightIntensity,
      this.spotLightDistance, this.spotLightAngle, this.spotLightPenumbra, this.spotLightDecay);
    this.spotLight.position.set(0, this.spotLightPositionY, 0);
    //this.spotLight.target.position.set( 1, this.spotLightTargetY, 1 );

    this.spotLightHelper = new THREE.SpotLightHelper(this.spotLight);
    this.app.scene.add(this.spotLight, this.spotLight.target, /*this.spotLightHelper*/);


    // build all geometries
    this.buildBox()

    // Create a Plane Mesh with basic material

    // Floor Plane
    let plane = new THREE.PlaneGeometry(20, 20);  // plane primitive
    this.planeMesh = new THREE.Mesh(plane, this.floorMaterial);
    this.planeMesh.rotation.x = -Math.PI / 2;
    this.planeMesh.position.y = -0;
    this.app.scene.add(this.planeMesh);

    // Room Planes
    let plane_part1 = new THREE.PlaneGeometry(20, 2.5);  // plane primitive
    this.planeMesh2 = new THREE.Mesh(plane_part1, this.wallMaterial);
    this.planeMesh2.rotation.y = Math.PI / 2;
    this.planeMesh2.position.y = 1.25;
    this.planeMesh2.position.x = -10;
    this.app.scene.add(this.planeMesh2);
    let plane_part2 = new THREE.PlaneGeometry(20, 2.5); 
    this.planeMesh2 = new THREE.Mesh(plane_part2, this.wallMaterial);
    this.planeMesh2.rotation.y = Math.PI / 2;
    this.planeMesh2.position.y = 8.75;
    this.planeMesh2.position.x = -10;
    this.app.scene.add(this.planeMesh2);
    let plane_part3 = new THREE.PlaneGeometry(5, 4);  
    this.planeMesh2 = new THREE.Mesh(plane_part3, this.wallMaterial);
    this.planeMesh2.rotation.y = Math.PI / 2;
    this.planeMesh2.rotation.x = Math.PI / 2;
    this.planeMesh2.position.y = 5;
    this.planeMesh2.position.x = -10;
    this.planeMesh2.position.z = 8;  
    this.app.scene.add(this.planeMesh2);
    let plane_part4 = new THREE.PlaneGeometry(5, 4);  
    this.planeMesh2 = new THREE.Mesh(plane_part4, this.wallMaterial);
    this.planeMesh2.rotation.y = Math.PI / 2;
    this.planeMesh2.rotation.x = Math.PI / 2;
    this.planeMesh2.position.y = 5;
    this.planeMesh2.position.x = -10;
    this.planeMesh2.position.z = -8;  
    this.app.scene.add(this.planeMesh2);

    let plane3 = new THREE.PlaneGeometry(20, 10);  // plane primitive
    this.planeMesh3 = new THREE.Mesh(plane3, this.wallMaterial);
    this.planeMesh3.rotation.y = Math.PI / 2;
    this.planeMesh3.position.y = 5;
    this.planeMesh3.position.x = 10;
    this.app.scene.add(this.planeMesh3);

    let plane4 = new THREE.PlaneGeometry(20, 10);  // plane primitive
    this.planeMesh4 = new THREE.Mesh(plane4, this.windowMaterial);
    this.planeMesh4.position.y = 5;
    this.planeMesh4.position.z = -10;
    this.app.scene.add(this.planeMesh4);

    let plane5 = new THREE.PlaneGeometry(20, 10);  // plane primitive
    this.planeMesh5 = new THREE.Mesh(plane5, this.wallMaterial);
    this.planeMesh5.position.y = 5;
    this.planeMesh5.position.z = 10;
    this.app.scene.add(this.planeMesh5);

    // Ceiling plane
    let plane6 = new THREE.PlaneGeometry(20, 20);
    this.planeMesh6 = new THREE.Mesh(plane6, this.ceilingMaterial);
    this.planeMesh6.rotation.x = Math.PI / 2;
    this.planeMesh6.position.y = 10;
    this.app.scene.add(this.planeMesh6);

    // Landscape plane
    let landscapePlane = new THREE.PlaneGeometry(15, 8);
    this.landscapeMesh = new THREE.Mesh(landscapePlane, this.landscapeMaterial);
    this.landscapeMesh.rotation.y = Math.PI / 2;
    this.landscapeMesh.position.x = -12;
    this.landscapeMesh.position.y = 5;
    this.app.scene.add(this.landscapeMesh);


    let windowPlane = new THREE.PlaneGeometry(20, 10);
    this.windowPlaneMesh = new THREE.Mesh(windowPlane, this.wallMaterial);
    this.windowPlaneMesh.position.y = 5;
    this.windowPlaneMesh.position.z = -10;


    // Create additional decorative objects
    this.createObjects();

    this.createPaintings()
  }

  createPaintings() {
    this.painting1 = new MyPainting(this.group1Tex, {
      paintingWidth: 3,
      paintingHeight: 2,
      frameThickness: 0.15,
      frameColor: "#8B4513",
    });

    this.painting2 = new MyPainting(this.group2Tex, {
      paintingWidth: 2,
      paintingHeight: 2,
      frameThickness: 0.15,
      frameColor: "#8B4513",
    });


    this.app.scene.add(this.painting1);
    this.app.scene.add(this.painting2);

    this.painting1.position.set(9.9, 4, 0);
    this.painting1.rotation.y = - Math.PI / 2

    this.painting2.position.set(0, 4, 9.9);
    this.painting2.rotation.y = -Math.PI;
  }

  /**
   * creates additional decorative objects using various primitives
   */
  createObjects() {

    this.frame = new MyFrame(this, [12, 5]);
    this.frame.rotation.set(Math.PI / 2, 0, Math.PI / 2);
    this.frame.position.set(-10, 5, 0);
    this.app.scene.add(this.frame);

    // Create and add the table (compound object)
    this.table = new MyTable(this);
    this.table.position.set(0, 0, 0); // Center of the room
    this.app.scene.add(this.table);

    this.tableLampLight = new THREE.PointLight(0xffffff, 30);
    this.tableLampLight.position.set(-1, 2.5, -0.5);
    this.app.scene.add(this.tableLampLight);

    // Create and add the lamp on the table
    this.lamp = new MyLamp(this);
    this.lamp.position.set(-1, 1.5, -0.5); // On the table surface
    this.app.scene.add(this.lamp);

    // Chairs on both sides of the table
    this.chair1 = new MyChair(this);
    this.chair1.position.set(2.8, 0, 0); // Right side of table
    this.chair1.rotation.y = -Math.PI / 2; // Face the table
    this.app.scene.add(this.chair1);

    this.chair2 = new MyChair(this);
    this.chair2.position.set(-2.8, 0, 0); // Left side 
    this.chair2.rotation.y = Math.PI / 2;
    this.app.scene.add(this.chair2);
    // Create chandelier
    this.chandelier = new MyChandelier(this);
    this.app.scene.add(this.chandelier);

    this.fruitBowl = new MyFruitBowl(this, this.table.tableHeight);
    this.app.scene.add(this.fruitBowl);

    this.bookStack = new MyBookStack(this);
    this.app.scene.add(this.bookStack);

    this.vaseWithFlowers = new MyVaseWithFlowers(this);
    this.app.scene.add(this.vaseWithFlowers);

    this.computer = new MyComputer(this, this.table.tableTop.position.y, this.table.tableTopHeight);
    this.app.scene.add(this.computer);

    this.wallClock = new MyWallClock(this);
    this.app.scene.add(this.wallClock);

    this.door = new MyDoor(this);
    this.door.position.set(-7, 6.5/2, 9.9);
    this.door.rotation.y = Math.PI;
    this.app.scene.add(this.door);

    this.shelves = new MyShelves(this);
    this.shelves.position.set(9.2, 0, -6);
    this.shelves.rotation.y = -Math.PI / 2;
    this.app.scene.add(this.shelves);
  }

  pretifyWindow(s) {
    if (s) {
      this.app.scene.add(this.windowPlaneMesh);
      this.app.scene.remove(this.plane4);
    } else {
      this.app.scene.add(this.plane4);
      this.app.scene.remove(this.windowPlaneMesh);
    }
  }

  pretifyWindow(s) {
    if (s) {
      this.app.scene.add(this.windowPlaneMesh);
      this.app.scene.remove(this.plane4);
    } else {
      this.app.scene.add(this.plane4);
      this.app.scene.remove(this.windowPlaneMesh);
    }
  }

  /**
   * updates the diffuse plane color and the material
   * @param {THREE.Color} value 
   */
  updateDiffusePlaneColor(value) {
    this.diffusePlaneColor = value
    this.planeMaterial.color.set(this.diffusePlaneColor)
  }
  /**
   * updates the specular plane color and the material
   * @param {THREE.Color} value 
   */
  updateSpecularPlaneColor(value) {
    this.specularPlaneColor = value
    this.planeMaterial.specular.set(this.specularPlaneColor)
  }
  /**
   * updates the plane shininess and the material
   * @param {number} value 
   */
  updatePlaneShininess(value) {
    this.planeShininess = value
    this.planeMaterial.shininess = this.planeShininess
  }

  /**
   * rebuilds the box mesh if required
   * this method is called from the gui interface
   */
  rebuildBox() {
    // remove boxMesh if exists
    if (this.boxMesh !== undefined && this.boxMesh !== null) {
      this.app.scene.remove(this.boxMesh)
    }
    this.buildBox();
    this.lastBoxEnabled = null
  }

  /**
   * updates the box mesh if required
   * this method is called from the render method of the app
   * updates are trigered by boxEnabled property changes
   */
  updateBoxIfRequired() {
    if (this.boxEnabled !== this.lastBoxEnabled) {
      this.lastBoxEnabled = this.boxEnabled
      if (this.boxEnabled) {
        this.app.scene.add(this.boxMesh)
      }
      else {
        this.app.scene.remove(this.boxMesh)
      }
    }
  }

  /**
   * updates the contents
   * this method is called from the render method of the app
   * 
   */
  update() {
    // check if all meshes need to be updated
    this.updateBoxIfRequired()

    // sets the box mesh position based on the displacement vector
    if (this.boxMesh) {
      this.boxMesh.position.x = this.boxDisplacement.x
      this.boxMesh.position.y = this.boxDisplacement.y
      this.boxMesh.position.z = this.boxDisplacement.z
    }

    // update scene objects
    if (this.table) {
      this.table.update();
    }
    if (this.lamp) {
      this.lamp.update();
    }
    if (this.spotLight) {
      this.spotLightHelper.update();
    }

    // some gentle animations 
    // this.decorativeObjects.forEach((obj, index) => {
    // if (index === 0) { // fruit bowl
    //     obj.rotation.y += 0.005;
    // } 
    // if (index === 3) { // wall clock hands
    //     if (obj.children[3]) { // minute hand
    //         obj.children[3].rotation.z += 0.01;
    //     }
    //     if (obj.children[2]) { // hour hand  
    //         obj.children[2].rotation.z += 0.001;
    //     }
    // }
    // });

  }

}

export { MyContents };