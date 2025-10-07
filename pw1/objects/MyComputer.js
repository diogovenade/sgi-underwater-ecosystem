import * as THREE from 'three';

class MyComputer extends THREE.Object3D {

    constructor(contents, tableTopYPosition, tableHeight) {
        super();
        this.contents = contents;
        
        this.screenTex = new THREE.TextureLoader().load('textures/cs_go.jpg');
        this.keyboardTex = new THREE.TextureLoader().load('textures/keyboard.jpg');
        
        this.createComputer(tableTopYPosition, tableHeight);
    }

    /**
   * creates a computer
   */
    createComputer(tableTopYPosition, tableHeight) {
        //const computer = new THREE.Object3D();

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
        this.add(keyboard)

        const screen = new THREE.Mesh(geometry, screenMaterial);
        screen.position.y = 0.25;
        screen.position.z = -0.25;
        this.add(screen);

        const screenPlane = new THREE.Mesh(plane, screenPlaneMaterial);
        screenPlane.position.y = 0.25;
        screenPlane.position.z = -0.215;
        this.add(screenPlane);

        this.position.z = 0.6;
        this.position.y = tableTopYPosition + (tableHeight / 2);
    }

}

export { MyComputer };