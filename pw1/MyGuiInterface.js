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

        // adds a folder to the gui interface for the circle
        const circleFolder = this.datgui.addFolder('Circle');
        circleFolder.add(this.contents, 'circleRadius', 0.5, 5).name("radius").onChange(() => { this.contents.rebuildCircle() });
        circleFolder.add(this.contents, 'circleSegments', 3, 64).step(1).name("segments").onChange(() => { this.contents.rebuildCircle() });
        circleFolder.add(this.contents, 'circleThetaStart', 0, Math.PI * 2).name("theta start").onChange(() => { this.contents.rebuildCircle() });
        circleFolder.add(this.contents, 'circleThetaLength', 0, Math.PI * 2).name("theta length").onChange(() => { this.contents.rebuildCircle() });
        circleFolder.add(this.contents, 'circleEnabled', true).name("enabled");

        // adds a folder to the gui interface for the sphere
        const sphereFolder = this.datgui.addFolder('Sphere');
        sphereFolder.add(this.contents, 'sphereRadius', 0.5, 3).name("radius").onChange(() => { this.contents.rebuildSphere() });
        sphereFolder.add(this.contents, 'sphereWidthSegments', 3, 32).step(1).name("width segments").onChange(() => { this.contents.rebuildSphere() });
        sphereFolder.add(this.contents, 'sphereHeightSegments', 2, 32).step(1).name("height segments").onChange(() => { this.contents.rebuildSphere() });
        sphereFolder.add(this.contents, 'spherePhiStart', 0, Math.PI * 2).name("phi start").onChange(() => { this.contents.rebuildSphere() });
        sphereFolder.add(this.contents, 'spherePhiLength', 0, Math.PI * 2).name("phi length").onChange(() => { this.contents.rebuildSphere() });
        sphereFolder.add(this.contents, 'sphereThetaStart', 0, Math.PI).name("theta start").onChange(() => { this.contents.rebuildSphere() });
        sphereFolder.add(this.contents, 'sphereThetaLength', 0, Math.PI).name("theta length").onChange(() => { this.contents.rebuildSphere() });
        sphereFolder.add(this.contents, 'sphereEnabled', true).name("enabled");

        // adds a folder to the gui interface for the cylinder
        const cylinderFolder = this.datgui.addFolder('Cylinder');
        cylinderFolder.add(this.contents, 'cylinderRadiusTop', 0, 2).name("radius top").onChange(() => { this.contents.rebuildCylinder() });
        cylinderFolder.add(this.contents, 'cylinderRadiusBottom', 0, 2).name("radius bottom").onChange(() => { this.contents.rebuildCylinder() });
        cylinderFolder.add(this.contents, 'cylinderHeight', 0.5, 4).name("height").onChange(() => { this.contents.rebuildCylinder() });
        cylinderFolder.add(this.contents, 'cylinderRadialSegments', 3, 32).step(1).name("radial segments").onChange(() => { this.contents.rebuildCylinder() });
        cylinderFolder.add(this.contents, 'cylinderHeightSegments', 1, 10).step(1).name("height segments").onChange(() => { this.contents.rebuildCylinder() });
        cylinderFolder.add(this.contents, 'cylinderOpenEnded').name("open ended").onChange(() => { this.contents.rebuildCylinder() });
        cylinderFolder.add(this.contents, 'cylinderThetaStart', 0, Math.PI * 2).name("theta start").onChange(() => { this.contents.rebuildCylinder() });
        cylinderFolder.add(this.contents, 'cylinderThetaLength', 0, Math.PI * 2).name("theta length").onChange(() => { this.contents.rebuildCylinder() });
        cylinderFolder.add(this.contents, 'cylinderEnabled', true).name("enabled");

        // adds a folder to the gui interface for the cone
        const coneFolder = this.datgui.addFolder('Cone');
        coneFolder.add(this.contents, 'coneRadius', 0.5, 2).name("radius").onChange(() => { this.contents.rebuildCone() });
        coneFolder.add(this.contents, 'coneHeight', 0.5, 4).name("height").onChange(() => { this.contents.rebuildCone() });
        coneFolder.add(this.contents, 'coneRadialSegments', 3, 32).step(1).name("radial segments").onChange(() => { this.contents.rebuildCone() });
        coneFolder.add(this.contents, 'coneHeightSegments', 1, 10).step(1).name("height segments").onChange(() => { this.contents.rebuildCone() });
        coneFolder.add(this.contents, 'coneOpenEnded').name("open ended").onChange(() => { this.contents.rebuildCone() });
        coneFolder.add(this.contents, 'coneThetaStart', 0, Math.PI * 2).name("theta start").onChange(() => { this.contents.rebuildCone() });
        coneFolder.add(this.contents, 'coneThetaLength', 0, Math.PI * 2).name("theta length").onChange(() => { this.contents.rebuildCone() });
        coneFolder.add(this.contents, 'coneEnabled', true).name("enabled");

        // adds a folder to the gui interface for polyhedrons
        const polyhedronFolder = this.datgui.addFolder('Polyhedrons');
        polyhedronFolder.add(this.contents, 'polyhedronRadius', 0.5, 3).name("radius").onChange(() => { this.contents.rebuildPolyhedrons() });
        polyhedronFolder.add(this.contents, 'polyhedronDetail', 0, 3).step(1).name("detail level").onChange(() => { this.contents.rebuildPolyhedrons() });
        polyhedronFolder.add(this.contents, 'icosahedronEnabled', true).name("icosahedron");
        polyhedronFolder.add(this.contents, 'dodecahedronEnabled', true).name("dodecahedron");
        polyhedronFolder.add(this.contents, 'octahedronEnabled', true).name("octahedron");
        polyhedronFolder.add(this.contents, 'tetrahedronEnabled', true).name("tetrahedron");

        // adds a folder to the gui interface for the camera
        const cameraFolder = this.datgui.addFolder('Camera')
        cameraFolder.add(this.app, 'activeCameraName', [ 'Perspective', 'Left', 'Top', 'Front', 'Right', 'Back'] ).name("active camera");
        // note that we are using a property from the app 
        cameraFolder.add(this.app.activeCamera.position, 'x', 0, 10).name("x coord")
        cameraFolder.open()
    }
}

export { MyGuiInterface };