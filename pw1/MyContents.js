import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';
import { MyTable } from './MyTable.js';
import { MyLamp } from './MyLamp.js';
import { MyPainting } from './MyPainting.js';
import { MyChair } from './MyChair.js';
import { MyChandelier } from './MyChandelier.js';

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
    this.spotLightAngle = Math.PI / 6
    this.spotLightAngleDegrees = THREE.MathUtils.radToDeg(this.spotLightAngle)
    this.spotLightPenumbra = 0
    this.spotLightDecay = 0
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

    this.screenTex = new THREE.TextureLoader().load('textures/cs_go.jpg')


    this.group1Tex = new THREE.TextureLoader().load('textures/grupo.png')
    this.group2Tex = new THREE.TextureLoader().load('textures/grupo2.jpeg')

    this.wallTex = new THREE.TextureLoader().load('textures/wall.png')

    this.landscapeTex = new THREE.TextureLoader().load('textures/landscape.png')

    this.keyboardTex = new THREE.TextureLoader().load('textures/keyboard.jpg');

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

    this.wallMaterial = new THREE.MeshLambertMaterial({
      map: this.wallTex,
      side: THREE.DoubleSide
    })

    this.ceilingMaterial = new THREE.MeshLambertMaterial({
      map: this.wallTex,
    })

    this.landscapeMaterial = new THREE.MeshStandardMaterial({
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
    this.pointLight = new THREE.PointLight( 0xffffff, 20, 0 );
    this.pointLight.position.set( 0, 7, 0 );
    this.app.scene.add( this.pointLight );
    

    // add a point light helper for the previous point light
    const sphereSize = 0.5;
    const pointLightHelper = new THREE.PointLightHelper( this.pointLight, sphereSize );
    //this.app.scene.add( pointLightHelper );

    // add an ambient light
    const ambientLight = new THREE.AmbientLight( 0x444444, 50 );
    this.app.scene.add( ambientLight );

    // add a directional light
    const directionalLight = new THREE.DirectionalLight( 0xffffff, 3 );
    directionalLight.position.set( -10, 5, 2 );
    //directionalLight.target.position.set( 1, 0, 1 );

    const directionalLightHelper = new THREE.DirectionalLightHelper( directionalLight );
    //this.app.scene.add( directionalLight, /*directionalLightHelper*/ );

    // add a spot light
    this.spotLight = new THREE.SpotLight( this.spotLightColor, this.spotLightIntensity,
          this.spotLightDistance, this.spotLightAngle, this.spotLightPenumbra, this.spotLightDecay );
    this.spotLight.position.set( 0, this.spotLightPositionY, 0 );
    //this.spotLight.target.position.set( 1, this.spotLightTargetY, 1 );

    this.spotLightHelper = new THREE.SpotLightHelper( this.spotLight );
    this.app.scene.add( this.spotLight, this.spotLight.target, /*this.spotLightHelper*/ );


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
    let plane2 = new THREE.PlaneGeometry(20, 10);  // plane primitive
    this.planeMesh2 = new THREE.Mesh(plane2, this.wallMaterial);
    this.planeMesh2.rotation.y = Math.PI / 2;
    this.planeMesh2.position.y = 5;
    this.planeMesh2.position.x = -10;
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
    let landscapePlane = new THREE.PlaneGeometry(6, 4);
    this.landscapeMesh = new THREE.Mesh(landscapePlane, this.landscapeMaterial);
    this.landscapeMesh.rotation.y = Math.PI / 2;
    this.landscapeMesh.position.x = -9.9;
    this.landscapeMesh.position.y = 5;
    this.app.scene.add(this.landscapeMesh);

    // Create and add the table (compound object)
    this.table = new MyTable(this);
    this.table.position.set(0, 0, 0); // Center of the room
    this.app.scene.add(this.table);

    this.tableLampLight = new THREE.PointLight(0xffffff, 50);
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

    // Create additional decorative objects
    this.createDecorativeObjects();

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
  createDecorativeObjects() {
    // Create a fruit bowl (compound object: bowl + fruits)
    this.createFruitBowl();

    // Create some books (stack of boxes)
    this.createBookStack();

    // Create a vase with flowers (cylinder + spheres)
    this.createVaseWithFlowers();

    // Create a wall clock (circle + cylinders for hands)
    this.createWallClock();

    // Create a computer (two boxes)
    this.createComputer();


  }

  /**
   * creates a fruit bowl with fruits on the table
   */
  createFruitBowl() {
    const fruitBowl = new THREE.Object3D();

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
    fruitBowl.add(bowl);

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
      fruitBowl.add(fruit);
    }

    fruitBowl.position.set(1.3, 0.4 + this.table.tableHeight, 0.5); // On the table
    this.app.scene.add(fruitBowl);
    this.decorativeObjects.push(fruitBowl);
  }

  /**
   * creates a stack of books on the table
   */
  createBookStack() {
    const bookStack = new THREE.Object3D();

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
      bookStack.add(book);
    }

    bookStack.position.set(1.2, 1.5, -0.8); // On the table
    this.app.scene.add(bookStack);
    this.decorativeObjects.push(bookStack);
  }

  /**
   * creates a vase with flowers
   */
  createVaseWithFlowers() {
    const vaseWithFlowers = new THREE.Object3D();

    // Vase (cylinder)
    const vaseGeometry = new THREE.CylinderGeometry(0.15, 0.2, 0.5, 12);
    const vaseMaterial = new THREE.MeshPhongMaterial({
      color: "#4A4A4A",
      specular: "#888888",
      shininess: 70
    });
    const vase = new THREE.Mesh(vaseGeometry, vaseMaterial);
    vaseWithFlowers.add(vase);

    // Flower stems (thin cylinders)
    for (let i = 0; i < 3; i++) {
      const stemGeometry = new THREE.CylinderGeometry(0.01, 0.01, 0.4);
      const stemMaterial = new THREE.MeshPhongMaterial({
        color: "#228B22",
        specular: "#333333",
        shininess: 20
      });
      const stem = new THREE.Mesh(stemGeometry, stemMaterial);
      const angle = (i / 3) * Math.PI * 2;
      stem.position.set(
        Math.cos(angle) * 0.05,
        0.45,
        Math.sin(angle) * 0.05
      );
      vaseWithFlowers.add(stem);

      // Flower head (small sphere)
      const flowerGeometry = new THREE.SphereGeometry(0.04, 8, 6);
      const flowerMaterial = new THREE.MeshPhongMaterial({
        color: ["#FF69B4", "#FFD700", "#FF6347"][i],
        specular: "#666666",
        shininess: 40
      });
      const flower = new THREE.Mesh(flowerGeometry, flowerMaterial);
      flower.position.set(
        Math.cos(angle) * 0.05,
        0.65,
        Math.sin(angle) * 0.05
      );
      vaseWithFlowers.add(flower);
    }

    vaseWithFlowers.position.set(-1.2, 1.75, 0.5); // On the table
    this.app.scene.add(vaseWithFlowers);
    this.decorativeObjects.push(vaseWithFlowers);
  }

  /**
   * creates a computer
   */
  createComputer() {
    const computer = new THREE.Object3D();

    const geometry = new THREE.BoxGeometry(0.8, 0.5, 0.05);

    const plane = new THREE.PlaneGeometry(0.75, 0.45);

    const screenMaterial = new THREE.MeshPhongMaterial({
      color: "#000000",
      specular: "#CCCCCC",
      shininess: 70,
    })

    const screenPlaneMaterial = new THREE.MeshPhongMaterial({
      map: this.screenTex
    })

    const keyboardMaterial = new THREE.MeshLambertMaterial({
      map: this.keyboardTex
    })

    const keyboard = new THREE.Mesh(geometry, keyboardMaterial);
    keyboard.rotateX(-Math.PI / 2);
    keyboard.position.z = 0.03
    computer.add(keyboard)

    const screen = new THREE.Mesh(geometry, screenMaterial);
    screen.position.y = 0.25;
    screen.position.z = -0.25;
    computer.add(screen);

    const screenPlane = new THREE.Mesh(plane, screenPlaneMaterial);
    screenPlane.position.y = 0.25;
    screenPlane.position.z = -0.215;
    computer.add(screenPlane);

    computer.position.z = 0.6;
    computer.position.y = this.table.tableTop.position.y + (this.table.tableTopHeight / 2);

    this.app.scene.add(computer);
    this.decorativeObjects.push(computer);
  }

  /**
   * creates a wall clock
   */
  createWallClock() {
    const wallClock = new THREE.Object3D();

    // Clock face (circle)
    const faceGeometry = new THREE.CircleGeometry(0.5, 32);
    const faceMaterial = new THREE.MeshPhongMaterial({
      color: "#F5F5F5",
      specular: "#CCCCCC",
      shininess: 60,
      side: THREE.DoubleSide
    });
    const face = new THREE.Mesh(faceGeometry, faceMaterial);
    wallClock.add(face);

    // Clock frame (torus)
    const frameGeometry = new THREE.TorusGeometry(0.52, 0.05, 8, 16);
    const frameMaterial = new THREE.MeshPhongMaterial({
      color: "#8B4513",
      specular: "#444444",
      shininess: 50
    });
    const frame = new THREE.Mesh(frameGeometry, frameMaterial);
    wallClock.add(frame);

    // Hour hand (thin box)
    const hourHandGeometry = new THREE.BoxGeometry(0.02, 0.25, 0.01);
    const handMaterial = new THREE.MeshPhongMaterial({
      color: "#000000",
      specular: "#333333",
      shininess: 80
    });
    const hourHand = new THREE.Mesh(hourHandGeometry, handMaterial);
    hourHand.position.y = 0.1;
    wallClock.add(hourHand);

    // Minute hand (thin box)
    const minuteHandGeometry = new THREE.BoxGeometry(0.015, 0.35, 0.01);
    const minuteHand = new THREE.Mesh(minuteHandGeometry, handMaterial);
    minuteHand.rotation.z = Math.PI / 4; // Different angle
    minuteHand.position.y = 0.15;
    minuteHand.position.x = -0.15;
    wallClock.add(minuteHand);

    // Center dot (small sphere)
    const centerGeometry = new THREE.SphereGeometry(0.03, 8, 6);
    const centerMaterial = new THREE.MeshPhongMaterial({
      color: "#000000",
      specular: "#666666",
      shininess: 100
    });
    const center = new THREE.Mesh(centerGeometry, centerMaterial);
    wallClock.add(center);

    wallClock.position.set(0, 8.5, -9.9); // On the back wall
    this.app.scene.add(wallClock);
    this.decorativeObjects.push(wallClock);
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