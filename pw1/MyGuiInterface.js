import * as THREE from 'three';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import { MyApp } from './MyApp.js';
import { MyContents } from './MyContents.js';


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
    sceneFolder.add({
      'Show Chandelier Light': () => {
        this.contents.spotLight.visible = !this.contents.spotLight.visible;
        this.contents.pointLight.visible = !this.contents.pointLight.visible;
      }
    }, 'Show Chandelier Light').name("toggle chandelier light");
    sceneFolder.add({
      'Show Table Lamp Light': () => {
        this.contents.tableLampLight.visible = !this.contents.tableLampLight.visible;
      }
    }, 'Show Table Lamp Light').name("toggle table lamp light");
    sceneFolder.open();

    // adds a folder to the gui interface for the spot light
    const spotLightFolder = this.datgui.addFolder('SpotLight');
    spotLightFolder.add({
      'Show Spot Light': () => {
        this.contents.spotLight.visible = !this.contents.spotLight.visible;
        this.contents.spotLightHelper.visible = !this.contents.spotLightHelper.visible;
      }
    }, 'Show Spot Light').name("toggle spot light");

    const spotLightColor = { 'spot light color': this.contents.spotLightColor };
    spotLightFolder.addColor(spotLightColor, 'spot light color').onChange((value) => { this.contents.spotLight.color.set(value) });
    spotLightFolder.add(this.contents, 'spotLightIntensity', 0, 100).name("intensity").onChange((value) => { this.contents.spotLight.intensity = value });
    spotLightFolder.add(this.contents, 'spotLightDistance', 0, 100).name("distance").onChange((value) => { this.contents.spotLight.distance = value });
    spotLightFolder.add(this.contents, 'spotLightAngleDegrees', 0, 90).name("angle").onChange((value) => { this.contents.spotLight.angle = THREE.MathUtils.degToRad(value) });
    spotLightFolder.add(this.contents, 'spotLightPenumbra', 0, 1).name("penumbra").onChange((value) => { this.contents.spotLight.penumbra = value });
    spotLightFolder.add(this.contents, 'spotLightDecay', 0, 10).name("decay").onChange((value) => { this.contents.spotLight.decay = value });
    spotLightFolder.add(this.contents, 'spotLightPositionY', 0, 50).name("position Y").onChange((value) => { this.contents.spotLight.position.y = value });
    spotLightFolder.add(this.contents, 'spotLightTargetY', -50, 20).name("target Y").onChange((value) => { this.contents.spotLight.target.position.y = value });

    spotLightFolder.open();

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

    const settings = {
      toggleWindow: () => {
        settings.prettyWindow = !settings.prettyWindow;
        this.contents.pretifyWindow(settings.prettyWindow);
      },
      prettyWindow: false
    };

    textureFolder
      .add(settings, 'toggleWindow')
      .name('Pretify Window')
      .onChange(() => {
        this.contents.windowTex.needsUpdate = true

      });


  }
}

export { MyGuiInterface };