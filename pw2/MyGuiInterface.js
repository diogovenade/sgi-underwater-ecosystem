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
        // add a folder to the gui interface for the box
        const boxFolder = this.datgui.addFolder( 'Box' );
        // note that we are using a property from the contents object 
        boxFolder.add(this.contents, 'boxMeshSize', 0, 10).name("size").onChange( () => { this.contents.rebuildBox() } );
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
        const planeFolder = this.datgui.addFolder( 'Plane' );
        planeFolder.addColor( data, 'diffuse color' ).onChange( (value) => { this.contents.updateDiffusePlaneColor(value) } );
        planeFolder.addColor( data, 'specular color' ).onChange( (value) => { this.contents.updateSpecularPlaneColor(value) } );
        planeFolder.add(this.contents, 'planeShininess', 0, 1000).name("shininess").onChange( (value) => { this.contents.updatePlaneShininess(value) } );
        planeFolder.open();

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

        // Aquarium controls
        const aquariumFolder = this.datgui.addFolder('Aquarium')
        aquariumFolder.add(this.contents, 'aquariumEnabled').name("show aquarium").onChange(() => {
            this.contents.toggleAquarium();
        });
        aquariumFolder.open()

        // Add instructions panel
        const instructionsFolder = this.datgui.addFolder('Controls Info')
        const instructions = {
            'Free-Fly & Submarine': 'WASD: Move, Space: Up, Shift: Down, Mouse: Look around',
            'Click to lock cursor': 'In Free-Fly/Submarine modes'
        };
        
        for (const [key, value] of Object.entries(instructions)) {
            const dummy = {};
            dummy[key] = value;
            instructionsFolder.add(dummy, key).name('').listen();
        }
        instructionsFolder.open()
    }
}

export { MyGuiInterface };