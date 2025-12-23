import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import { MyApp } from './MyApp.js';
import { MyContents } from './MyContents.js';

/**
    This class customizes the gui interface for the app
*/
class MyGuiInterface  {

    /**
     * 
     * @param {MyApp} app The application object 
     */
    constructor(app) {
        this.app = app
        this.datgui =  new GUI();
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

        // adds a folder to the gui interface for the camera
        const cameraFolder = this.datgui.addFolder('Camera')
        cameraFolder.add(this.app, 'activeCameraName', [ 
            'Perspective', 'Left', 'Top', 'Front', 
            'Free-Fly', 'Submarine', 'Aquarium Front', 'Aquarium Side' 
        ] ).name("active camera");
        
        // Camera movement settings
        cameraFolder.add(this.app, 'cameraSpeed', 0.01, 0.5).name("movement speed");
        cameraFolder.add(this.app, 'mouseSensitivity', 0.001, 0.01).name("mouse sensitivity");
        
        // note that we are using a property from the app 
        cameraFolder.add(this.app.activeCamera.position, 'x', -20, 20).name("x coord")
        cameraFolder.add(this.app.activeCamera.position, 'y', -20, 20).name("y coord")
        cameraFolder.add(this.app.activeCamera.position, 'z', -20, 20).name("z coord")
        cameraFolder.open()

        const flockingFolder = this.datgui.addFolder('Flocking Parameters');
    
        const boidProps = this.contents.fishGroups[0].boidProperties;
            
        flockingFolder.add(boidProps, 'cohesion', 0, 3, 1)
            .name('Cohesion')
            .onChange((value) => {
                this.contents.fishGroups.forEach(fish => fish.boidProperties.cohesion = value);
            });
        
        flockingFolder.add(boidProps, 'separation', 0, 3, 1)
            .name('Separation')
            .onChange((value) => {
                this.contents.fishGroups.forEach(fish => fish.boidProperties.separation = value);
            });
        
        flockingFolder.add(boidProps, 'alignment', 0, 3, 1)
            .name('Alignment')
            .onChange((value) => {
                this.contents.fishGroups.forEach(fish => fish.boidProperties.alignment = value);
            });
        
        flockingFolder.add(boidProps, 'maxSpeed', 2, 10, 1)
            .name('Max Speed')
            .onChange((value) => {
                this.contents.fishGroups.forEach(fish => fish.boidProperties.moveSpeed = value);
            });
        
        flockingFolder.add(boidProps, 'awareness', 1, 20, 1)
            .name('Awareness Range')
            .onChange((value) => {
                this.contents.fishGroups.forEach(fish => fish.boidProperties.awareness = value);
            });
        
        flockingFolder.open();

        // Add rendering options folder
        const renderFolder = this.datgui.addFolder('Rendering');
        renderFolder.add(this.contents, 'wireframe')
            .name('Wireframe Mode')
            .onChange((value) => {
                this.contents.setWireframe(value);
            });
        renderFolder.open();

        // Postprocessing controls (Depth of Field)
        const postFolder = this.datgui.addFolder('Postprocessing');
        
        if (this.app.postProcessing) {
            postFolder.add(this.app.postProcessing, 'dofAperture', 0.0005, 0.002, 0.0001)
                .name('Aperture')
                .onChange((value) => {
                    this.app.postProcessing.setAperture(value);
                });
        }
        
        // Submarine shield control
        postFolder.add(this.contents.submarine, 'shieldActive')
            .name('Submarine Shield')
            .onChange((value) => {
                this.contents.submarine.toggleShield(value);
            });
        postFolder.open();

        const submarineLightsFolder = this.datgui.addFolder('Submarine Lights');
        
        submarineLightsFolder.addColor({ color: this.contents.submarine.frontLightColor }, 'color')
            .name('Front Light Color')
            .onChange((value) => {
                this.contents.submarine.setFrontLightColor(value);
            });
        
        submarineLightsFolder.add(this.contents.submarine, 'frontLightIntensity', 0, 300)
            .name('Front Light Intensity')
            .onChange((value) => {
                this.contents.submarine.setFrontLightIntensity(value);
            });
        
        submarineLightsFolder.add(this.contents.submarine, 'frontLightDistance', 5, 50)
            .name('Front Light Distance')
            .onChange((value) => {
                this.contents.submarine.setFrontLightDistance(value);
            });
        
        submarineLightsFolder.add(this.contents.submarine, 'frontLightDecay', 0, 5, 0.1)
            .name('Front Light Decay')
            .onChange((value) => {
                this.contents.submarine.setFrontLightDecay(value);
            });
        
        submarineLightsFolder.add(this.contents.submarine, 'frontLightAngle', 0, Math.PI / 2, 0.01)
            .name('Front Light Angle')
            .onChange((value) => {
                this.contents.submarine.setFrontLightAngle(value);
            });
        
        submarineLightsFolder.add(this.contents.submarine, 'frontLightPenumbra', 0, 1, 0.01)
            .name('Front Light Penumbra')
            .onChange((value) => {
                this.contents.submarine.setFrontLightPenumbra(value);
            });
        
        submarineLightsFolder.add(this.contents.submarine, 'warningLightFrequency', 1, 20, 0.5)
            .name('Warning Flash Freq.');
        
        submarineLightsFolder.open();

        const sunlightFolder = this.datgui.addFolder('Sunlight');
        
        sunlightFolder.add(this.contents, 'sunlightHelperVisible')
            .name('Show Shadow Camera')
            .onChange((value) => {
                if (this.contents.sunlightHelper) {
                    this.contents.sunlightHelper.visible = value;
                }
            });
        
        sunlightFolder.add(this.contents.sunlight, 'intensity', 0, 20)
            .name('Light Intensity');
        
        sunlightFolder.addColor({ color: this.contents.sunlight.color.getHex() }, 'color')
            .name('Light Color')
            .onChange((value) => {
                this.contents.sunlight.color.setHex(value);
            });
        
        sunlightFolder.add(this.contents.sunlight.shadow.camera, 'near', 1, 100)
            .name('Shadow Near')
            .onChange(() => {
                this.contents.sunlight.shadow.camera.updateProjectionMatrix();
                if (this.contents.sunlightHelper) this.contents.sunlightHelper.update();
            });
        
        sunlightFolder.add(this.contents.sunlight.shadow.camera, 'far', 50, 200)
            .name('Shadow Far')
            .onChange(() => {
                this.contents.sunlight.shadow.camera.updateProjectionMatrix();
                if (this.contents.sunlightHelper) this.contents.sunlightHelper.update();
            });
        
        sunlightFolder.add(this.contents.sunlight.shadow.camera, 'left', -100, 0)
            .name('Shadow Left')
            .onChange(() => {
                this.contents.sunlight.shadow.camera.updateProjectionMatrix();
                if (this.contents.sunlightHelper) this.contents.sunlightHelper.update();
            });
        
        sunlightFolder.add(this.contents.sunlight.shadow.camera, 'right', 0, 100)
            .name('Shadow Right')
            .onChange(() => {
                this.contents.sunlight.shadow.camera.updateProjectionMatrix();
                if (this.contents.sunlightHelper) this.contents.sunlightHelper.update();
            });
        
        sunlightFolder.add(this.contents.sunlight.shadow.camera, 'top', 0, 100)
            .name('Shadow Top')
            .onChange(() => {
                this.contents.sunlight.shadow.camera.updateProjectionMatrix();
                if (this.contents.sunlightHelper) this.contents.sunlightHelper.update();
            });
        
        sunlightFolder.add(this.contents.sunlight.shadow.camera, 'bottom', -100, 0)
            .name('Shadow Bottom')
            .onChange(() => {
                this.contents.sunlight.shadow.camera.updateProjectionMatrix();
                if (this.contents.sunlightHelper) this.contents.sunlightHelper.update();
            });

        sunlightFolder.open();

        // Add BVH options folder
        const bvhFolder = this.datgui.addFolder('BVH Optimization');
        bvhFolder.add(this.contents.bvhManager, 'enabled')
            .name('Enable BVH')
            .onChange((value) => {
                this.contents.bvhManager.setEnabled(value);
                if (value) {
                    this.contents.indexSceneObjects();
                }
            });
        bvhFolder.add(this.contents, 'showBVHHelpers')
            .name('Show Bounding Boxes')
            .onChange((value) => {
                this.contents.toggleBVHHelpers(value);
            });
        bvhFolder.add({ 'Log BVH Stats': () => {
            const stats = this.contents.bvhManager.getStats();
            console.log('=== BVH Statistics ===');
            console.log('Total Objects:', stats.totalObjects);
            console.log('Objects by Type:', stats.objectsByType);
            console.log('Enabled:', stats.enabled);
        }}, 'Log BVH Stats');
        bvhFolder.open();

        const bubblesFolder = this.datgui.addFolder('Bubbles');
        bubblesFolder.add(this.contents.bubbles, 'enabled')
            .name("Enable Bubbles LOD")
            .onChange((value) => {
                this.contents.bubbles.enabled = value
            })
    }
}

export { MyGuiInterface };