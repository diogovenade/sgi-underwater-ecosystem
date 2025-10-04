import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import { MyApp } from './MyApp.js';
import { MyContents } from './MyContents.js';
import * as THREE from 'three';


/**
    This class customizes the gui interface for the app
*/
class MyGuiInterface {

  /**
   * 
   * @param {MyApp} app The application object 
   */
  constructor(app) {
    this.app = app
    this.datgui = new GUI();
    this.contents = null
  }

  /**
   * Set the contents object
   * @param {MyContents} contents the contents objects 
   */
  setContents(contents) {
    this.contents = contents
  }

  /**
   * Initialize the gui interface
   */
  init() {
    // add a folder to the gui interface for the box
    const boxFolder = this.datgui.addFolder('Box');
    // note that we are using a property from the contents object 
    boxFolder.add(this.contents, 'boxMeshSize', 0, 10).name("size").onChange(() => { this.contents.rebuildBox() });
    boxFolder.add(this.contents, 'boxEnabled', true).name("enabled");
    boxFolder.add(this.contents.boxDisplacement, 'x', -5, 5)
    boxFolder.add(this.contents.boxDisplacement, 'y', -5, 5)
    boxFolder.add(this.contents.boxDisplacement, 'z', -5, 5)
    boxFolder.open()

    const data = {
      'diffuse color': this.contents.diffusePlaneColor,
      'specular color': this.contents.specularPlaneColor,
    };

    // adds a folder to the gui interface for the plane
    const planeFolder = this.datgui.addFolder('Plane');
    planeFolder.addColor(data, 'diffuse color').onChange((value) => { this.contents.updateDiffusePlaneColor(value) });
    planeFolder.addColor(data, 'specular color').onChange((value) => { this.contents.updateSpecularPlaneColor(value) });
    planeFolder.add(this.contents, 'planeShininess', 0, 1000).name("shininess").onChange((value) => { this.contents.updatePlaneShininess(value) });
    planeFolder.open();

    // adds a folder to the gui interface for the scene objects
    const sceneFolder = this.datgui.addFolder('Scene Objects');
    sceneFolder.add({
      'Show Table': () => {
        this.contents.table.visible = !this.contents.table.visible;
      }
    }, 'Show Table').name("toggle table");
    sceneFolder.add({
      'Show Lamp': () => {
        this.contents.lamp.visible = !this.contents.lamp.visible;
      }
    }, 'Show Lamp').name("toggle lamp");
    sceneFolder.add({
      'Show Decorations': () => {
        this.contents.decorativeObjects.forEach(obj => obj.visible = !obj.visible);
      }
    }, 'Show Decorations').name("toggle decorations");
    sceneFolder.open();

    // adds a folder to the gui interface for the camera
    const cameraFolder = this.datgui.addFolder('Camera')
    cameraFolder.add(this.app, 'activeCameraName', ['Perspective', 'Left', 'Top', 'Front', 'Right', 'Back']).name("active camera");
    // note that we are using a property from the app 
    cameraFolder.add(this.app.activeCamera.position, 'x', 0, 10).name("x coord")
    cameraFolder.open()


    // texture manipulation
    const wrapModes = {
      'ClampToEdgeWrapping': THREE.ClampToEdgeWrapping,
      'RepeatWrapping': THREE.RepeatWrapping,
      'MirroredRepeatWrapping': THREE.MirroredRepeatWrapping,
    };

    const textureFolder = this.datgui.addFolder('Window Texture')
    textureFolder.add(this.contents.windowTex, 'wrapS', wrapModes)
      .name("texture.wrapS")
      .onChange(() => {
        this.contents.windowTex.needsUpdate = true
      })

    textureFolder.add(this.contents.windowTex, 'wrapT', wrapModes)
      .name("texture.wrapT")
      .onChange(() => {
        this.contents.windowTex.needsUpdate = true
      })

    // texture "controls"
    textureFolder.add(this.contents.windowTex.repeat, 'x', 0, 5, .01).name('texture.repeat.x');
    textureFolder.add(this.contents.windowTex.repeat, 'y', 0, 5, .01).name('texture.repeat.y');
    textureFolder.add(this.contents.windowTex.offset, 'x', -2, 2, .01).name('texture.offset.x');
    textureFolder.add(this.contents.windowTex.offset, 'y', -2, 2, .01).name('texture.offset.y');
    textureFolder.add(this.contents.windowTex.center, 'x', -.5, 1.5, .01).name('texture.center.x');
    textureFolder.add(this.contents.windowTex.center, 'y', -.5, 1.5, .01).name('texture.center.y');




  }
}

export { MyGuiInterface };