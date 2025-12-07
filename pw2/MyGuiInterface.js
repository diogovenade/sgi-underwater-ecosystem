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
        postFolder.add(this.app, 'dofAperture', 0.0005, 0.002, 0.0001)
            .name('Aperture')
            .onChange((value) => {
                this.app.dofAperture = value;
                if (this.app.bokehPass && this.app.bokehPass.uniforms && this.app.bokehPass.uniforms['aperture']) {
                    this.app.bokehPass.uniforms['aperture'].value = value;
                }
            });
        
        // Submarine shield control
        postFolder.add(this.contents.submarine, 'shieldActive')
            .name('Submarine Shield')
            .onChange((value) => {
                this.contents.submarine.toggleShield(value);
            });
        postFolder.open();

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
    }
}

export { MyGuiInterface };