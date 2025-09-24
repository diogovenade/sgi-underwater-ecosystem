import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';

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

        // box related attributes
        this.boxMesh = null
        this.boxMeshSize = 1.0
        this.boxEnabled = true
        this.lastBoxEnabled = null
        this.boxDisplacement = new THREE.Vector3(0,2,0)

        // plane related attributes
        this.diffusePlaneColor = "#00ffff"
        this.specularPlaneColor = "#777777"
        this.planeShininess = 30
        this.planeMaterial = new THREE.MeshPhongMaterial({ color: this.diffusePlaneColor, 
            specular: this.specularPlaneColor, emissive: "#000000", shininess: this.planeShininess })

        // circle related attributes
        this.circleMesh = null
        this.circleRadius = 2
        this.circleSegments = 32
        this.circleThetaStart = 0
        this.circleThetaLength = Math.PI * 2
        this.circleEnabled = true
        this.lastCircleEnabled = null

        // sphere related attributes
        this.sphereMesh = null
        this.sphereRadius = 1.5
        this.sphereWidthSegments = 16
        this.sphereHeightSegments = 12
        this.spherePhiStart = 0
        this.spherePhiLength = Math.PI * 2
        this.sphereThetaStart = 0
        this.sphereThetaLength = Math.PI
        this.sphereEnabled = true
        this.lastSphereEnabled = null

        // cylinder related attributes
        this.cylinderMesh = null
        this.cylinderRadiusTop = 1
        this.cylinderRadiusBottom = 1
        this.cylinderHeight = 2
        this.cylinderRadialSegments = 12
        this.cylinderHeightSegments = 1
        this.cylinderOpenEnded = false
        this.cylinderThetaStart = 0
        this.cylinderThetaLength = Math.PI * 2
        this.cylinderEnabled = true
        this.lastCylinderEnabled = null

        // cone related attributes
        this.coneMesh = null
        this.coneRadius = 1
        this.coneHeight = 2
        this.coneRadialSegments = 12
        this.coneHeightSegments = 1
        this.coneOpenEnded = false
        this.coneThetaStart = 0
        this.coneThetaLength = Math.PI * 2
        this.coneEnabled = true
        this.lastConeEnabled = null

        // polyhedron related attributes
        this.polyhedronRadius = 1.5
        this.polyhedronDetail = 0
        // individual polyhedron meshes
        this.icosahedronMesh = null
        this.dodecahedronMesh = null
        this.octahedronMesh = null
        this.tetrahedronMesh = null
        // enable/disable flags
        this.icosahedronEnabled = true
        this.dodecahedronEnabled = true
        this.octahedronEnabled = true
        this.tetrahedronEnabled = true
        // last state tracking
        this.lastIcosahedronEnabled = null
        this.lastDodecahedronEnabled = null
        this.lastOctahedronEnabled = null
        this.lastTetrahedronEnabled = null

        // circle
        this.circleRadius = 2;
        this.circleSegments = 32;
        this.circleThetaStart = 0;
        this.circleThetaLength = Math.PI * 2;
    }

    /**
     * builds the box mesh with material assigned
     */
    buildBox() {    
        let boxMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77", 
        specular: "#000000", emissive: "#000000", shininess: 90 })

        // Create a Cube Mesh with basic material
        let box = new THREE.BoxGeometry(  this.boxMeshSize,  this.boxMeshSize,  this.boxMeshSize );
        this.boxMesh = new THREE.Mesh( box, boxMaterial );
        this.boxMesh.position.y = this.boxDisplacement.y;
        // this.boxMesh.rotation.x = -Math.PI / 6;
        this.boxMesh.rotateX(-Math.PI / 6);
        this.boxMesh.rotateX(-Math.PI / 6);
        [this.boxMesh.scale.x, this.boxMesh.scale.y] = [3, 2]; // (3, 2, 1) scale 
    }

    buildCircle() {
        let circleMaterial = new THREE.MeshPhongMaterial({ 
            color: "#ff6600", 
            specular: "#333333", 
            shininess: 60,
            side: THREE.DoubleSide
        });
        
        let circle = new THREE.CircleGeometry(
            this.circleRadius, 
            this.circleSegments, 
            this.circleThetaStart, 
            this.circleThetaLength
        );
        
        this.circleMesh = new THREE.Mesh(circle, circleMaterial);
        this.circleMesh.position.set(5, 1, 0);
    }

    /**
     * builds the sphere mesh with material assigned
     */
    buildSphere() {
        let sphereMaterial = new THREE.MeshPhongMaterial({ 
            color: "#0099ff", 
            specular: "#ffffff", 
            shininess: 100 
        });
        
        let sphere = new THREE.SphereGeometry(
            this.sphereRadius,
            this.sphereWidthSegments,
            this.sphereHeightSegments,
            this.spherePhiStart,
            this.spherePhiLength,
            this.sphereThetaStart,
            this.sphereThetaLength
        );
        
        this.sphereMesh = new THREE.Mesh(sphere, sphereMaterial);
        this.sphereMesh.position.set(-3, 2, 0);
    }

    /**
     * builds the cylinder mesh with material assigned
     */
    buildCylinder() {
        let cylinderMaterial = new THREE.MeshPhongMaterial({ 
            color: "#ff3366", 
            specular: "#666666", 
            shininess: 75 
        });
        
        let cylinder = new THREE.CylinderGeometry(
            this.cylinderRadiusTop,
            this.cylinderRadiusBottom,
            this.cylinderHeight,
            this.cylinderRadialSegments,
            this.cylinderHeightSegments,
            this.cylinderOpenEnded,
            this.cylinderThetaStart,
            this.cylinderThetaLength
        );
        
        this.cylinderMesh = new THREE.Mesh(cylinder, cylinderMaterial);
        this.cylinderMesh.position.set(0, 1, 3);
    }

    /**
     * builds the cone mesh with material assigned
     */
    buildCone() {
        let coneMaterial = new THREE.MeshPhongMaterial({ 
            color: "#66ff33", 
            specular: "#444444", 
            shininess: 80 
        });
        
        let cone = new THREE.ConeGeometry(
            this.coneRadius,
            this.coneHeight,
            this.coneRadialSegments,
            this.coneHeightSegments,
            this.coneOpenEnded,
            this.coneThetaStart,
            this.coneThetaLength
        );
        
        this.coneMesh = new THREE.Mesh(cone, coneMaterial);
        this.coneMesh.position.set(3, 1, 3);
    }

    /**
     * builds the icosahedron mesh with material assigned
     */
    buildIcosahedron() {
        let material = new THREE.MeshPhongMaterial({ 
            color: "#ff9900", 
            specular: "#555555", 
            shininess: 90 
        });
        
        let icosahedron = new THREE.IcosahedronGeometry(
            this.polyhedronRadius, 
            this.polyhedronDetail
        );
        
        this.icosahedronMesh = new THREE.Mesh(icosahedron, material);
        this.icosahedronMesh.position.set(-5, 1, -3);
    }

    /**
     * builds the dodecahedron mesh with material assigned
     */
    buildDodecahedron() {
        let material = new THREE.MeshPhongMaterial({ 
            color: "#cc00ff", 
            specular: "#888888", 
            shininess: 70 
        });
        
        let dodecahedron = new THREE.DodecahedronGeometry(
            this.polyhedronRadius, 
            this.polyhedronDetail
        );
        
        this.dodecahedronMesh = new THREE.Mesh(dodecahedron, material);
        this.dodecahedronMesh.position.set(5, 1, -3);
    }

    /**
     * builds the octahedron mesh with material assigned
     */
    buildOctahedron() {
        let material = new THREE.MeshPhongMaterial({ 
            color: "#00ccff", 
            specular: "#777777", 
            shininess: 85 
        });
        
        let octahedron = new THREE.OctahedronGeometry(
            this.polyhedronRadius, 
            this.polyhedronDetail
        );
        
        this.octahedronMesh = new THREE.Mesh(octahedron, material);
        this.octahedronMesh.position.set(0, 1, -5);
    }

    /**
     * builds the tetrahedron mesh with material assigned
     */
    buildTetrahedron() {
        let material = new THREE.MeshPhongMaterial({ 
            color: "#ffcc00", 
            specular: "#999999", 
            shininess: 95 
        });
        
        let tetrahedron = new THREE.TetrahedronGeometry(
            this.polyhedronRadius, 
            this.polyhedronDetail
        );
        
        this.tetrahedronMesh = new THREE.Mesh(tetrahedron, material);
        this.tetrahedronMesh.position.set(-2.5, 1, -5);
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

        // build all geometries
        this.buildBox()
        this.buildCircle()
        this.buildSphere()
        this.buildCylinder()
        this.buildCone()
        this.buildIcosahedron()
        this.buildDodecahedron()
        this.buildOctahedron()
        this.buildTetrahedron()
        
        // Create a Plane Mesh with basic material
        
        let plane = new THREE.PlaneGeometry( 10, 10 );  // plane primitive
        this.planeMesh = new THREE.Mesh( plane, this.planeMaterial );
        this.planeMesh.rotation.x = -Math.PI / 2;
        this.planeMesh.position.y = -0;
        this.app.scene.add( this.planeMesh );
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
     * rebuilds the circle mesh if required
     * this method is called from the gui interface
     */
    rebuildCircle() {
        // remove circleMesh if exists
        if (this.circleMesh !== undefined && this.circleMesh !== null) {  
            this.app.scene.remove(this.circleMesh)
        }
        this.buildCircle();
        this.lastCircleEnabled = null
    }

    /**
     * rebuilds the sphere mesh if required
     * this method is called from the gui interface
     */
    rebuildSphere() {
        // remove sphereMesh if exists
        if (this.sphereMesh !== undefined && this.sphereMesh !== null) {  
            this.app.scene.remove(this.sphereMesh)
        }
        this.buildSphere();
        this.lastSphereEnabled = null
    }

    /**
     * rebuilds the cylinder mesh if required
     * this method is called from the gui interface
     */
    rebuildCylinder() {
        // remove cylinderMesh if exists
        if (this.cylinderMesh !== undefined && this.cylinderMesh !== null) {  
            this.app.scene.remove(this.cylinderMesh)
        }
        this.buildCylinder();
        this.lastCylinderEnabled = null
    }

    /**
     * rebuilds the cone mesh if required
     * this method is called from the gui interface
     */
    rebuildCone() {
        // remove coneMesh if exists
        if (this.coneMesh !== undefined && this.coneMesh !== null) {  
            this.app.scene.remove(this.coneMesh)
        }
        this.buildCone();
        this.lastConeEnabled = null
    }

    /**
     * rebuilds all polyhedron meshes if required
     * this method is called from the gui interface
     */
    rebuildPolyhedrons() {
        // remove existing polyhedron meshes
        if (this.icosahedronMesh !== undefined && this.icosahedronMesh !== null) {  
            this.app.scene.remove(this.icosahedronMesh)
        }
        if (this.dodecahedronMesh !== undefined && this.dodecahedronMesh !== null) {  
            this.app.scene.remove(this.dodecahedronMesh)
        }
        if (this.octahedronMesh !== undefined && this.octahedronMesh !== null) {  
            this.app.scene.remove(this.octahedronMesh)
        }
        if (this.tetrahedronMesh !== undefined && this.tetrahedronMesh !== null) {  
            this.app.scene.remove(this.tetrahedronMesh)
        }
        
        // rebuild all polyhedrons
        this.buildIcosahedron();
        this.buildDodecahedron();
        this.buildOctahedron();
        this.buildTetrahedron();
        
        // reset last enabled states
        this.lastIcosahedronEnabled = null;
        this.lastDodecahedronEnabled = null;
        this.lastOctahedronEnabled = null;
        this.lastTetrahedronEnabled = null;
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
     * updates the circle mesh if required
     * this method is called from the render method of the app
     * updates are triggered by circleEnabled property changes
     */
    updateCircleIfRequired() {
        if (this.circleEnabled !== this.lastCircleEnabled) {
            this.lastCircleEnabled = this.circleEnabled
            if (this.circleEnabled) {
                this.app.scene.add(this.circleMesh)
            }
            else {
                this.app.scene.remove(this.circleMesh)
            }
        }
    }

    /**
     * updates the sphere mesh if required
     * this method is called from the render method of the app
     * updates are triggered by sphereEnabled property changes
     */
    updateSphereIfRequired() {
        if (this.sphereEnabled !== this.lastSphereEnabled) {
            this.lastSphereEnabled = this.sphereEnabled
            if (this.sphereEnabled) {
                this.app.scene.add(this.sphereMesh)
            }
            else {
                this.app.scene.remove(this.sphereMesh)
            }
        }
    }

    /**
     * updates the cylinder mesh if required
     * this method is called from the render method of the app
     * updates are triggered by cylinderEnabled property changes
     */
    updateCylinderIfRequired() {
        if (this.cylinderEnabled !== this.lastCylinderEnabled) {
            this.lastCylinderEnabled = this.cylinderEnabled
            if (this.cylinderEnabled) {
                this.app.scene.add(this.cylinderMesh)
            }
            else {
                this.app.scene.remove(this.cylinderMesh)
            }
        }
    }

    /**
     * updates the cone mesh if required
     * this method is called from the render method of the app
     * updates are triggered by coneEnabled property changes
     */
    updateConeIfRequired() {
        if (this.coneEnabled !== this.lastConeEnabled) {
            this.lastConeEnabled = this.coneEnabled
            if (this.coneEnabled) {
                this.app.scene.add(this.coneMesh)
            }
            else {
                this.app.scene.remove(this.coneMesh)
            }
        }
    }

    /**
     * updates the polyhedron meshes if required
     * this method is called from the render method of the app
     * updates are triggered by polyhedron enabled property changes
     */
    updatePolyhedronsIfRequired() {
        // Update icosahedron
        if (this.icosahedronEnabled !== this.lastIcosahedronEnabled) {
            this.lastIcosahedronEnabled = this.icosahedronEnabled
            if (this.icosahedronEnabled) {
                this.app.scene.add(this.icosahedronMesh)
            }
            else {
                this.app.scene.remove(this.icosahedronMesh)
            }
        }

        // Update dodecahedron
        if (this.dodecahedronEnabled !== this.lastDodecahedronEnabled) {
            this.lastDodecahedronEnabled = this.dodecahedronEnabled
            if (this.dodecahedronEnabled) {
                this.app.scene.add(this.dodecahedronMesh)
            }
            else {
                this.app.scene.remove(this.dodecahedronMesh)
            }
        }

        // Update octahedron
        if (this.octahedronEnabled !== this.lastOctahedronEnabled) {
            this.lastOctahedronEnabled = this.octahedronEnabled
            if (this.octahedronEnabled) {
                this.app.scene.add(this.octahedronMesh)
            }
            else {
                this.app.scene.remove(this.octahedronMesh)
            }
        }

        // Update tetrahedron
        if (this.tetrahedronEnabled !== this.lastTetrahedronEnabled) {
            this.lastTetrahedronEnabled = this.tetrahedronEnabled
            if (this.tetrahedronEnabled) {
                this.app.scene.add(this.tetrahedronMesh)
            }
            else {
                this.app.scene.remove(this.tetrahedronMesh)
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
        this.updateCircleIfRequired()
        this.updateSphereIfRequired()
        this.updateCylinderIfRequired()
        this.updateConeIfRequired()
        this.updatePolyhedronsIfRequired()

        // sets the box mesh position based on the displacement vector
        if (this.boxMesh) {
            this.boxMesh.position.x = this.boxDisplacement.x
            this.boxMesh.position.y = this.boxDisplacement.y
            this.boxMesh.position.z = this.boxDisplacement.z
        }
        
    }

}

export { MyContents };