import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MyContents } from './MyContents.js';
import { MyGuiInterface } from './MyGuiInterface.js';
import { PostProcessingManager } from './utils/PostProcessingManager.js';
import { CoordinateDisplay } from './utils/CoordinateDisplay.js';
import Stats from 'three/addons/libs/stats.module.js'

/**
 * This class contains the application object
 */
class MyApp  {
    /**
     * the constructor
     */
    constructor() {
        this.scene = null
        this.stats = null

        // camera related attributes
        this.activeCamera = null
        this.activeCameraName = null
        this.lastCameraName = null
        this.cameras = []
        this.frustumSize = 20

        // camera movement attributes for free-fly and submarine modes
        this.cameraVelocity = new THREE.Vector3()
        this.cameraDirection = new THREE.Vector3()
        this.keys = {}
        this.mouseMovement = { x: 0, y: 0 }
        this.cameraSpeed = 0.1
        this.mouseSensitivity = 0.002

        // object picking attributes
        this.raycaster = new THREE.Raycaster()
        this.mouse = new THREE.Vector2()
        this.pickingEnabled = true

        // other attributes
        this.renderer = null
        this.controls = null
        this.gui = null
        this.axis = null
        this.contents == null
        
        // postprocessing manager
        this.postProcessing = null
        
        // coordinate display for submarine camera
        this.coordinateDisplay = null
    }
    /**
     * initializes the application
     */
    init() {
                
        // Create an empty scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color( 0x101010 );

        this.stats = new Stats()
        this.stats.showPanel(1) // 0: fps, 1: ms, 2: mb, 3+: custom
        document.body.appendChild(this.stats.dom)

        this.initCameras();
        this.setActiveCamera('Perspective')

        // Create a renderer with Antialiasing
        this.renderer = new THREE.WebGLRenderer({antialias:true});
        this.renderer.setPixelRatio( window.devicePixelRatio );
        this.renderer.setClearColor("#000000");

        // Configure renderer size
        this.renderer.setSize( window.innerWidth, window.innerHeight );

        // Append Renderer to DOM
        document.getElementById("canvas").appendChild( this.renderer.domElement );
        
        // Make canvas focusable and set up focus handling
        this.renderer.domElement.tabIndex = 0;
        this.renderer.domElement.style.outline = 'none';

        // Set up event listeners for camera controls
        this.setupEventListeners();

        // set up postprocessing (EffectComposer + Bokeh DOF)
        this.postProcessing = new PostProcessingManager(this.renderer, this.scene, this.activeCamera);

        // set up coordinate display for submarine camera
        this.coordinateDisplay = new CoordinateDisplay();

        // manage window resizes
        window.addEventListener('resize', this.onResize.bind(this), false );

        // Enable shadows
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    /**
     * initializes all the cameras
     */
    initCameras() {
        const aspect = window.innerWidth / window.innerHeight;

        // Create a basic perspective camera
        const perspective1 = new THREE.PerspectiveCamera( 75, aspect, 0.1, 1000 )
        perspective1.position.set(10,10,3)
        this.cameras['Perspective'] = perspective1

        // defines the frustum size for the orthographic cameras
        const left = -this.frustumSize / 2 * aspect
        const right = this.frustumSize /2 * aspect 
        const top = this.frustumSize / 2 
        const bottom = -this.frustumSize / 2
        const near = -this.frustumSize /2
        const far =  this.frustumSize

        // create a left view orthographic camera
        const orthoLeft = new THREE.OrthographicCamera( left, right, top, bottom, near, far);
        orthoLeft.up = new THREE.Vector3(0,1,0);
        orthoLeft.position.set(-this.frustumSize /4,0,0) 
        orthoLeft.lookAt( new THREE.Vector3(0,0,0) );
        this.cameras['Left'] = orthoLeft

        // create a top view orthographic camera
        const orthoTop = new THREE.OrthographicCamera( left, right, top, bottom, near, far);
        orthoTop.up = new THREE.Vector3(0,0,1);
        orthoTop.position.set(0, this.frustumSize /4, 0) 
        orthoTop.lookAt( new THREE.Vector3(0,0,0) );
        this.cameras['Top'] = orthoTop

        // create a front view orthographic camera
        const orthoFront = new THREE.OrthographicCamera( left, right, top, bottom, near, far);
        orthoFront.up = new THREE.Vector3(0,1,0);
        orthoFront.position.set(0,0, this.frustumSize /4) 
        orthoFront.lookAt( new THREE.Vector3(0,0,0) );
        this.cameras['Front'] = orthoFront

        // create a free-fly perspective camera
        const freeFlyCamera = new THREE.PerspectiveCamera( 75, aspect, 0.1, 1000 );
        freeFlyCamera.position.set(5, 5, 5);
        this.cameras['Free-Fly'] = freeFlyCamera;

        // create a submarine/swim view camera
        const submarineCamera = new THREE.PerspectiveCamera( 90, aspect, 0.1, 100 );
        submarineCamera.position.set(0, 0, 0);
        submarineCamera.lookAt(3, 0, 0);
        this.cameras['Submarine'] = submarineCamera;

        // create fixed aquarium view cameras
        const aquariumFront = new THREE.PerspectiveCamera( 60, aspect, 0.1, 100 );
        aquariumFront.position.set(0, 3, 15);
        aquariumFront.lookAt(0, 0, 0);
        this.cameras['Aquarium Front'] = aquariumFront;

        const aquariumSide = new THREE.PerspectiveCamera( 60, aspect, 0.1, 100 );
        aquariumSide.position.set(15, 3, 0);
        aquariumSide.lookAt(0, 0, 0);
        this.cameras['Aquarium Side'] = aquariumSide;
    }

    /**
     * sets the active camera by name
     * @param {String} cameraName 
     */
    setActiveCamera(cameraName) {   
        this.activeCameraName = cameraName
        this.activeCamera = this.cameras[this.activeCameraName]
    }

    /**
     * Sets up event listeners for camera controls
     */
    setupEventListeners() {
        // Keyboard events - listen on both document and canvas
        const keydownHandler = (event) => {
            this.keys[event.code] = true;
            // Prevent default behavior for space and arrow keys to avoid page scrolling
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
                event.preventDefault();
            }
        };

        const keyupHandler = (event) => {
            this.keys[event.code] = false;
        };

        document.addEventListener('keydown', keydownHandler);
        document.addEventListener('keyup', keyupHandler);
        this.renderer.domElement.addEventListener('keydown', keydownHandler);
        this.renderer.domElement.addEventListener('keyup', keyupHandler);

        // Mouse events for first-person camera control
        document.addEventListener('mousemove', (event) => {
            if (this.isFirstPersonMode() && document.pointerLockElement === document.body) {
                this.mouseMovement.x = event.movementX || event.mozMovementX || 0;
                this.mouseMovement.y = event.movementY || event.mozMovementY || 0;
            }
        });

        // Pointer lock for free-fly and submarine modes
        const requestPointerLock = () => {
            if (this.isFirstPersonMode()) {
                document.body.requestPointerLock();
            }
        };

        document.addEventListener('click', requestPointerLock);
        this.renderer.domElement.addEventListener('click', requestPointerLock);

        // Handle pointer lock changes
        document.addEventListener('pointerlockchange', () => {
            const lockStatus = document.getElementById('lock-status');
            
            // Update cursor style based on pointer lock state
            if (document.pointerLockElement === document.body) {
                document.body.style.cursor = 'none';
                if (lockStatus) lockStatus.textContent = 'Controls active - ESC to release';
                console.log('Pointer lock activated');
            } else {
                document.body.style.cursor = 'default';
                if (lockStatus) lockStatus.textContent = 'Click to activate controls';
                console.log('Pointer lock released');
            }
        });

        // Handle pointer lock errors
        document.addEventListener('pointerlockerror', () => {
            console.log('Pointer lock failed');
        });

        // Focus the canvas when clicked
        this.renderer.domElement.addEventListener('mousedown', () => {
            this.renderer.domElement.focus();
        });

        // Mouse click event for object picking (only when not in first-person mode)
        this.renderer.domElement.addEventListener('click', (event) => {
            if (!this.isFirstPersonMode() && this.pickingEnabled) {
                this.handleObjectPicking(event);
            }
        });

        // Mouse move event to track mouse position for picking
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            if (!this.isFirstPersonMode() && this.pickingEnabled) {
                this.updateMousePosition(event);
            }
        });
    }

    /**
     * Checks if current camera mode requires first-person controls
     */
    isFirstPersonMode() {
        return this.activeCameraName === 'Free-Fly' || this.activeCameraName === 'Submarine';
    }

    /**
     * Update mouse position in normalized device coordinates (-1 to +1)
     */
    updateMousePosition(event) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }

    /**
     * Handle object picking when mouse is clicked
     */
    handleObjectPicking(event) {
        this.updateMousePosition(event);

        // Update raycaster with current camera and mouse position
        this.raycaster.setFromCamera(this.mouse, this.activeCamera);

        // Use BVH-accelerated raycasting from contents
        if (this.contents && this.contents.bvhManager) {
            
            const intersects = this.contents.bvhManager.performRaycast(this.raycaster, ['terrain', 'fish', 'shark', 'coral', 'seaweed', 'submarine', 'rock']);

            if (intersects.length > 0) {
                const firstIntersect = intersects[0];
                console.log(`Picked object: ${firstIntersect.objectType}`, firstIntersect.indexedObject, firstIntersect.normal);
                
                // Select the object in contents
                if (this.contents.selectObject) {
                    this.contents.selectObject(firstIntersect.indexedObject, firstIntersect.objectType, firstIntersect.point);
                }
            } else {
                // Click on empty space - deselect
                if (this.contents.selectObject) {
                    this.contents.selectObject(null);
                }
            }
        }
    }

    /**
     * Updates camera movement for first-person modes
     */
    updateCameraMovement() {
        // Skip camera movement for Submarine mode - submarine handles its own movement
        if (this.activeCameraName === 'Submarine') return;
        
        if (!this.isFirstPersonMode()) return;

        const camera = this.activeCamera;
        
        // Debug: Show which keys are pressed
        const pressedKeys = Object.keys(this.keys).filter(key => this.keys[key]);
        const keysElement = document.getElementById('keys-pressed');
        if (keysElement) {
            keysElement.textContent = pressedKeys.length > 0 ? pressedKeys.join(', ') : 'none';
        }
        
        // Mouse look
        if (this.mouseMovement.x !== 0 || this.mouseMovement.y !== 0) {
            const euler = new THREE.Euler(0, 0, 0, 'YXZ');
            euler.setFromQuaternion(camera.quaternion);

            euler.y -= this.mouseMovement.x * this.mouseSensitivity;
            euler.x -= this.mouseMovement.y * this.mouseSensitivity;

            // Limit vertical rotation
            euler.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, euler.x));

            camera.quaternion.setFromEuler(euler);
            
            this.mouseMovement.x = 0;
            this.mouseMovement.y = 0;
        }

        // Keyboard movement
        this.cameraVelocity.set(0, 0, 0);
        let hasMovement = false;

        if (this.keys['KeyW']) {
            this.cameraVelocity.z -= this.cameraSpeed;
            hasMovement = true;
        }
        if (this.keys['KeyS']) {
            this.cameraVelocity.z += this.cameraSpeed;
            hasMovement = true;
        }
        if (this.keys['KeyA']) {
            this.cameraVelocity.x -= this.cameraSpeed;
            hasMovement = true;
        }
        if (this.keys['KeyD']) {
            this.cameraVelocity.x += this.cameraSpeed;
            hasMovement = true;
        }
        if (this.keys['Space']) {
            this.cameraVelocity.y += this.cameraSpeed;
            hasMovement = true;
        }
        if (this.keys['ShiftLeft'] || this.keys['ShiftRight']) {
            this.cameraVelocity.y -= this.cameraSpeed;
            hasMovement = true;
        }

        // Apply movement relative to camera orientation
        if (hasMovement && this.cameraVelocity.length() > 0) {
            const direction = this.cameraVelocity.clone();
            direction.applyQuaternion(camera.quaternion);
            camera.position.add(direction);
        }
    }

    /**
     * updates the active camera if required
     * this function is called in the render loop
     * when the active camera name changes
     * it updates the active camera and the controls
     */
    updateCameraIfRequired() {

        // camera changed? (change only at the end)
        if (this.lastCameraName !== this.activeCameraName) {
            this.activeCamera = this.cameras[this.activeCameraName]
            
            const cameraElement = document.getElementById("camera");
            if (cameraElement) {
                cameraElement.innerHTML = this.activeCameraName;
            }
           
            // call on resize to update the camera aspect ratio
            // among other things
            this.onResize()

            // update postprocessing camera references when camera changes
            if (this.postProcessing) {
                this.postProcessing.updateCamera(this.activeCamera);
            }

            // Enable/disable color tint for submarine mode
            if (this.postProcessing) {
                this.postProcessing.enableColorTint(this.activeCameraName === 'Submarine');
            }

            // Enable/disable scratch overlay for submarine mode
            if (this.postProcessing) {
                this.postProcessing.enableScratchOverlay(this.activeCameraName === 'Submarine');
            }

            // Enable/disable crosshair overlay for submarine mode
            if (this.postProcessing) {
                this.postProcessing.enableCrosshairOverlay(this.activeCameraName === 'Submarine');
            }

            // Enable/disable circular vignette for submarine mode
            if (this.postProcessing) {
                this.postProcessing.enableCircularVignette(this.activeCameraName === 'Submarine');
            }

            
            if (this.isFirstPersonMode()) {
                
                // Disable orbit controls for first-person modes
                if (this.controls) {
                    this.controls.enabled = false;
                }
                
                // Reset mouse movement
                this.mouseMovement.x = 0;
                this.mouseMovement.y = 0;
                
                // Reset camera orientation to its initial lookAt direction
                if (this.activeCameraName === 'Submarine') {
                    console.log('Submarine camera activated - will follow submarine');
                    if (this.contents && this.contents.submarine) {
                        this.contents.submarine.setVideoEnabled(false);
                    }
                } else if (this.activeCameraName === 'Free-Fly') {
                    this.activeCamera.lookAt(0, 0, 0);
                }
                
                // Focus on the canvas and automatically request pointer lock
                const canvas = this.renderer.domElement;
                if (canvas) {
                    canvas.focus();
                    // Small delay to ensure the canvas has focus before requesting pointer lock
                    setTimeout(() => {
                        if (this.isFirstPersonMode()) { // Double-check we're still in first-person mode
                            document.body.requestPointerLock();
                        }
                    }, 100);
                }
                
                // Update status indicator
                const lockStatus = document.getElementById('lock-status');
                if (lockStatus) {
                    lockStatus.textContent = 'Click anywhere to activate controls';
                }
                
                console.log('First-person mode activated - requesting pointer lock');
            } else {
                
                // Release pointer lock if it was active
                if (document.pointerLockElement === document.body) {
                    document.exitPointerLock();
                }
                
                // Re-enable submarine video if switching away from submarine camera
                if (this.lastCameraName === 'Submarine' && this.contents && this.contents.submarine) {
                    this.contents.submarine.setVideoEnabled(true);
                }
                
                // Enable orbit controls for other modes
                if (this.controls === null) {
                    // Orbit controls allow the camera to orbit around a target.
                    this.controls = new OrbitControls( this.activeCamera, this.renderer.domElement );
                    this.controls.enableZoom = true;
                    this.controls.update();
                } else {
                    this.controls.object = this.activeCamera;
                    this.controls.enabled = true;
                }
                
                console.log('Orbit mode activated');
            }

            this.lastCameraName = this.activeCameraName; 
        }
    }
    /**
     * the window resize handler
     */
    onResize() {
        if (this.activeCamera !== undefined && this.activeCamera !== null) {
            this.activeCamera.aspect = window.innerWidth / window.innerHeight;
            this.activeCamera.updateProjectionMatrix();
            this.renderer.setSize( window.innerWidth, window.innerHeight );
            if (this.postProcessing) {
                this.postProcessing.resize(window.innerWidth, window.innerHeight);
            }
        }
    }
    /**
     * 
     * @param {MyContents} contents the contents object 
     */
    setContents(contents) {
        this.contents = contents;
    }

    /**
     * @param {MyGuiInterface} contents the gui interface object
     */
    setGui(gui) {   
        this.gui = gui
    }

    /**
    * the main render function. Called in a requestAnimationFrame loop
    */
    render (time) {
        this.stats.begin()
        this.updateCameraIfRequired()

        // Update camera movement for first-person modes
        this.updateCameraMovement();

        // update the animation if contents were provided
        if (this.activeCamera !== undefined && this.activeCamera !== null) {
            this.contents.update(time)
        }

        // required if controls.enableDamping or controls.autoRotate are set to true
        if (this.controls && this.controls.enabled) {
            this.controls.update();
        }

        // render the scene. Use composer with effects for Free-Fly (DOF only) and Submarine (all effects) cameras when available
        if ((this.activeCameraName === 'Free-Fly' || this.activeCameraName === 'Submarine') && this.postProcessing && this.postProcessing.isAvailable()) {
            this.postProcessing.render();
        } else {
            this.renderer.render(this.scene, this.activeCamera);
        }

        // Render coordinate display for submarine camera (sprites)
        if (this.activeCameraName === 'Submarine' && this.coordinateDisplay && this.contents && this.contents.submarine) {
            this.coordinateDisplay.updateCoordinates(this.contents.submarine.position);
            this.coordinateDisplay.render(this.renderer);
        }

        // subsequent async calls to the render loop
        requestAnimationFrame( this.render.bind(this) );

        this.lastCameraName = this.activeCameraName
        this.stats.end()
    }
}


export { MyApp };