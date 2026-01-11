import * as THREE from 'three';

class Submarine extends THREE.Group {
    constructor(options = {}) {
        super();
        
        // Default parameters with customizable options
        this.params = {
            bodyLength: options.bodyLength || 4.0,
            bodyRadius: options.bodyRadius || 0.8,
            hatchRadius: options.hatchRadius || 0.4,
            hatchHeight: options.hatchHeight || 0.6,
            periscopeEnabled: options.periscopeEnabled !== false, // true by default
            periscopeRadius: options.periscopeRadius || 0.1,
            periscopeVerticalHeight: options.periscopeVerticalHeight || 1.5,
            periscopeHorizontalLength: options.periscopeHorizontalLength || 0.8,
            bodyColor: options.bodyColor || 0x4A4A4A, // Dark gray
            hatchColor: options.hatchColor || 0x2C2C2C, // Darker gray
            periscopeColor: options.periscopeColor || 0x333333, // Medium gray
            metalness: options.metalness !== undefined ? options.metalness : 0.8,
            roughness: options.roughness !== undefined ? options.roughness : 0.3,
            worldSize: options.worldSize // no fallback here, crash if world size isn't provided
        };
        
        // Store windows for video texture application
        this.windows = [];
        
        // Video texture properties
        this.videoTexture = null;
        this.video = null;
        
        // for movement
        this.horizontal = {
            speed: 0,
            speedLimit: 0.15,
            acceleration: 0.01
        };
        this.vertical = {
            speed: 0,
            speedLimit: 0.1,
            acceleration: 0.01
        };
        
        // Shield properties
        this.shieldActive = false;
        this.shield = null;

        // Front spotlight
        this.frontLight = null;
        this.frontLightTarget = null;
        this.frontLightColor = 0xffdd88;
        this.frontLightIntensity = 150;
        this.frontLightDistance = 20;
        this.frontLightDecay = 2.5;
        this.frontLightAngle = Math.PI / 6; // 30 degrees
        this.frontLightPenumbra = 0.2;

        // Warning light
        this.warningLightFrequency = 5.0;
        
        this.createSubmarineParts();
        this.createShield();
        this.createFrontLight();
    }
    
    createSubmarineParts() {
        this.createBody();
        
        this.createHatch();
        
        if (this.params.periscopeEnabled) {
            this.createPeriscope();
        }
        
        this.createFins();
        
        this.createWindows();
    }
    
    createBody() {
        const bodyGeometry = new THREE.CapsuleGeometry(
            this.params.bodyRadius,
            this.params.bodyLength,
            8,
            16
        );
        
        // Rotate to make it horizontal (along Z-axis)
        bodyGeometry.rotateX(Math.PI / 2);
        
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: this.params.bodyColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness
        });
        
        this.body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        this.add(this.body);
    }
    
    createHatch() {
        // Create vertical cylinder for the hatch
        const hatchGeometry = new THREE.CylinderGeometry(
            this.params.hatchRadius,
            this.params.hatchRadius,
            this.params.hatchHeight,
            16
        );
        
        const hatchMaterial = new THREE.MeshStandardMaterial({
            color: this.params.hatchColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness
        });
        
        this.hatch = new THREE.Mesh(hatchGeometry, hatchMaterial);
        
        // Position on top of the body
        this.hatch.position.y = this.params.bodyRadius + this.params.hatchHeight / 2;
        this.hatch.position.z = this.params.bodyLength / 4; // Slightly towards the front
        
        this.add(this.hatch);
    }
    
    createShield() {
        const shieldRadius = Math.max(this.params.bodyLength, this.params.bodyRadius * 2) * 0.9;
        const shieldGeometry = new THREE.SphereGeometry(shieldRadius, 64, 64);
        
        const shieldMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                color: { value: new THREE.Color(0xffff00) }, // Yellow like in the image
                glowIntensity: { value: 1.4 }
            },
            vertexShader: `
                varying vec3 vNormal;
                varying vec3 vPosition;
                
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    vPosition = position;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 color;
                uniform float glowIntensity;
                
                varying vec3 vNormal;
                varying vec3 vPosition;
                
                void main() {
                    // Edge glow effect (Fresnel) - brighter edges
                    vec3 viewDirection = normalize(cameraPosition - vPosition);
                    float fresnel = 1.0 - abs(dot(viewDirection, vNormal));
                    fresnel = pow(fresnel, 3.0); // Sharper edge
                    
                    // Subtle pulsing animation (time is in seconds)
                    float pulse = sin(time * 2.0) * 0.15 + 0.85;
                    
                    // Subtle energy waves
                    float wave = sin(vPosition.x * 2.0 + time * 0.5) * 
                                 sin(vPosition.y * 2.0 + time * 0.75) * 
                                 sin(vPosition.z * 2.0 + time * 0.6);
                    wave = wave * 0.1 + 1.0; // Subtle variation
                    
                    // Higher base visibility, enhanced at edges
                    float alpha = fresnel * 0.7 + 0.4;
                    alpha *= pulse * wave;
                    
                    // Apply pulse to brightness for visible pulsation
                    vec3 finalColor = color * (glowIntensity * (1.5 + fresnel * 1.5) * pulse);
                    
                    gl_FragColor = vec4(finalColor, alpha * 0.6);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        this.shield = new THREE.Mesh(shieldGeometry, shieldMaterial);
        this.shield.visible = false;
        // Exclude shield from raycasting and bounding box calculations
        this.shield.userData.ignoreForBoundingBox = true;
        this.shield.raycast = () => {}; // Disable raycasting completely
        this.add(this.shield);
    }
    
    toggleShield(active) {
        this.shieldActive = active;
        if (this.shield) {
            this.shield.visible = active;
        }
    }
    
    updateShield(time) {
        if (this.shield && this.shieldActive) {
            if (this.shield.material.uniforms) {
                this.shield.material.uniforms.time.value = time;
            }
            
            // Subtle rotation for energy field effect
            this.shield.rotation.y += 0.005;
        }
    }

    updateWarningLight(time) {
        if (this.warningLight && this.warningLightMaterial && this.warningPointLight) {
            const flashCycle = Math.sin(time * this.warningLightFrequency);
            const intensity = flashCycle > 0 ? 1.0 : 0.1;

            this.warningLightMaterial.emissiveIntensity = intensity;
            this.warningPointLight.intensity = intensity * 5;
        }
    }

    setFrontLightColor(color) {
        this.frontLightColor = color;
        if (this.frontLight) {
            this.frontLight.color.setHex(color);
        }
    }
    
    setFrontLightIntensity(intensity) {
        this.frontLightIntensity = intensity;
        if (this.frontLight) {
            this.frontLight.intensity = intensity;
        }
        this.updateLampFixture();
    }

    setFrontLightDistance(distance) {
        this.frontLightDistance = distance;
        if (this.frontLight) {
            this.frontLight.distance = distance;
        }
    }
    
    setFrontLightDecay(decay) {
        this.frontLightDecay = decay;
        if (this.frontLight) {
            this.frontLight.decay = decay;
        }
    }
    
    setWarningLightFrequency(frequency) {
        this.warningLightFrequency = frequency;
    }

    setFrontLightAngle(angle) {
        this.frontLightAngle = angle;
        if (this.frontLight) {
            this.frontLight.angle = angle;
        }
    }
    
    setFrontLightPenumbra(penumbra) {
        this.frontLightPenumbra = penumbra;
        if (this.frontLight) {
            this.frontLight.penumbra = penumbra;
        }
    }
    
    // L
    createPeriscope() {
        const periscopeMaterial = new THREE.MeshStandardMaterial({
            color: this.params.periscopeColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness
        });
        
        // Vertical part of the periscope
        const verticalGeometry = new THREE.CylinderGeometry(
            this.params.periscopeRadius,
            this.params.periscopeRadius,
            this.params.periscopeVerticalHeight,
            12
        );
        
        this.periscopeVertical = new THREE.Mesh(verticalGeometry, periscopeMaterial);
        this.periscopeVertical.position.y = this.params.bodyRadius + this.params.hatchHeight + this.params.periscopeVerticalHeight / 2;
        this.periscopeVertical.position.z = this.params.bodyLength / 4 + this.params.hatchRadius * 0.6;
        
        this.add(this.periscopeVertical);
        
        // Horizontal part of the periscope (the "L" shape)
        const horizontalGeometry = new THREE.CylinderGeometry(
            this.params.periscopeRadius,
            this.params.periscopeRadius,
            this.params.periscopeHorizontalLength,
            12
        );
        
        this.periscopeHorizontal = new THREE.Mesh(horizontalGeometry, periscopeMaterial);
        this.periscopeHorizontal.rotateY(Math.PI / 2);
        this.periscopeHorizontal.rotateZ(Math.PI / 2);
        this.periscopeHorizontal.position.y = this.params.bodyRadius + this.params.hatchHeight + this.params.periscopeVerticalHeight;
        this.periscopeHorizontal.position.z = this.params.bodyLength / 4 + this.params.hatchRadius * 0.6 - (this.params.periscopeHorizontalLength / 2 - this.params.periscopeRadius);
        
        this.add(this.periscopeHorizontal);
        
        // Add a viewing lens at the end (small sphere)
        const lensGeometry = new THREE.SphereGeometry(this.params.periscopeRadius * 1.5, 12, 12);
        const lensMaterial = new THREE.MeshStandardMaterial({
            color: 0x111111,
            metalness: 0.9,
            roughness: 0.1
        });
        
        this.periscopeLens = new THREE.Mesh(lensGeometry, lensMaterial);
        this.periscopeLens.position.y = this.params.bodyRadius + this.params.hatchHeight + this.params.periscopeVerticalHeight;
        this.periscopeLens.position.z = this.params.bodyLength / 4 + this.params.hatchRadius * 0.6 - this.params.periscopeHorizontalLength;
       
        // warning light at top of periscope, in the back
        const warningLightGeometry = new THREE.SphereGeometry(this.params.periscopeRadius, 16, 16);
        this.warningLightMaterial = new THREE.MeshStandardMaterial({
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 1.0,
            metalness: 0.3,
            roughness: 0.4
        });
        
        this.warningLight = new THREE.Mesh(warningLightGeometry, this.warningLightMaterial);
        this.warningLight.position.y = this.params.bodyRadius + this.params.hatchHeight + this.params.periscopeVerticalHeight;
        this.warningLight.position.z = this.params.bodyLength / 4 + this.params.hatchRadius;
        
        this.add(this.warningLight);
        
        
        this.warningPointLight = new THREE.PointLight(0xff0000, 0, 3, 3);
        this.warningPointLight.position.copy(this.warningLight.position);
        this.add(this.warningPointLight);
        
        this.warningLightTime = 0;

        this.add(this.periscopeLens);
    }
    
    createFins() {
        const finMaterial = new THREE.MeshStandardMaterial({
            color: this.params.bodyColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness
        });
        
        // Top fin (dorsal)
        const topFinGeometry = new THREE.BoxGeometry(0.4, 0.6, 0.05);
        this.topFin = new THREE.Mesh(topFinGeometry, finMaterial);
        this.topFin.position.y = this.params.bodyRadius;
        this.topFin.position.z = -this.params.bodyLength / 3;
        this.add(this.topFin);
        
        // Side fins (left and right)
        const sideFinGeometry = new THREE.BoxGeometry(0.3, 0.05, 0.5);
        
        this.leftFin = new THREE.Mesh(sideFinGeometry, finMaterial);
        this.leftFin.position.z = this.params.bodyLength / 3 + 0.5;
        this.leftFin.position.x = this.params.bodyRadius;
        this.add(this.leftFin);
        
        this.rightFin = new THREE.Mesh(sideFinGeometry, finMaterial);
        this.rightFin.position.z = this.params.bodyLength / 3 + 0.5;
        this.rightFin.position.x = -this.params.bodyRadius;
        this.add(this.rightFin);
        
        // Rear rudder (vertical tail fin)
        // const rudderGeometry = new THREE.BoxGeometry(0.3, 0.8, 0.05);
        // this.rudder = new THREE.Mesh(rudderGeometry, finMaterial);
        // this.rudder.position.x = -this.params.bodyLength / 2 - 0.3;
        // this.add(this.rudder);
        
        // // Horizontal tail fins
        // const tailFinGeometry = new THREE.BoxGeometry(0.3, 0.05, 0.8);
        // this.tailFin = new THREE.Mesh(tailFinGeometry, finMaterial);
        // this.tailFin.position.z = -this.params.bodyLength / 2 - 0.3;
        // this.add(this.tailFin);
    }

    createWindows() {
        // Window parameters
        const windowRadius = 0.3;
        const spacing = 1.2; // Space between windows
        const yPosition = 0; 
        const zOffset = -0.2; 

        // Use CircleGeometry for flat circular windows (better UV mapping for video)
        const windowGeometry = new THREE.CircleGeometry(windowRadius, 32);

        const frameShape = new THREE.Shape();
        const outerRadius = windowRadius + 0.08; // border width
        const innerRadius = windowRadius;        // inner edge == windowRadius

        frameShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

        const holePath = new THREE.Path();
        holePath.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
        frameShape.holes.push(holePath);

        const extrudeSettings = {
            depth: 0.15,      // How far it extends back
            bevelEnabled: true, 
            bevelThickness: 0.02, 
            bevelSize: 0.02, 
            bevelSegments: 3
        };

        const frameGeometry = new THREE.ExtrudeGeometry(frameShape, extrudeSettings);
        
        const frameMaterial = new THREE.MeshStandardMaterial({
            color: this.params.bodyColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness,
            side: THREE.DoubleSide
        });

        // create windows + frames
        for (let i = 0; i < 6; i++) {
            const isLeft = i < 3;
            const sideMult = isLeft ? 1 : -1;
            const indexInRow = i % 3; 

            // make this a group to help with positioning
            const group = new THREE.Group();

            const glassMaterial = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.8,
                side: THREE.DoubleSide
            });

            const glass = new THREE.Mesh(windowGeometry, glassMaterial);
            const frame = new THREE.Mesh(frameGeometry, frameMaterial);
            
            // make frame go into submarine
            frame.position.z = -0.12; 

            group.add(glass);
            group.add(frame);

            group.position.set(
                (this.params.bodyRadius) * sideMult,
                yPosition,
                zOffset + (indexInRow - 1) * spacing
            );
            
            group.rotation.y = (Math.PI / 2) * sideMult;

            this.add(group);
            this.windows.push(glass); 
        }

    }

    createFrontLight() {
        this.frontLight = new THREE.SpotLight(
            this.frontLightColor,
            this.frontLightIntensity,
            this.frontLightDistance,
            this.frontLightAngle,
            this.frontLightPenumbra,
            this.frontLightDecay
        );
        
        this.frontLight.position.set(
            0,
            0,
            -this.params.bodyLength / 2 - 0.5
        );
        
        // shadow casting
        this.frontLight.castShadow = true;
        this.frontLight.shadow.mapSize.width = 512;
        this.frontLight.shadow.mapSize.height = 512;
        this.frontLight.shadow.camera.near = 0.5;
        this.frontLight.shadow.camera.far = 30;
        
        this.frontLightTarget = new THREE.Object3D();
        this.frontLightTarget.position.set(
            0,
            -3, // pointing downwards
            -this.params.bodyLength / 2 - 10
        );
        
        // Create physical lamp fixture
        this.createLampFixture();
        
        // Exclude lights from raycasting and bounding box calculations
        this.frontLight.userData.ignoreForBoundingBox = true;
        this.frontLightTarget.userData.ignoreForBoundingBox = true;
        this.frontLight.raycast = () => {}; // Disable raycasting
        this.frontLightTarget.raycast = () => {}; // Disable raycasting
        
        this.add(this.frontLight);
        this.add(this.frontLightTarget);
        this.frontLight.target = this.frontLightTarget;
    }

    createLampFixture() {
        const lampRadius = 0.18;
        const lampGeometry = new THREE.SphereGeometry(lampRadius, 24, 24);
        const lampMaterial = new THREE.MeshStandardMaterial({
            color: 0xfff7b2,
            emissive: 0xfff7b2,
            emissiveIntensity: this.frontLightIntensity / 150, // normalized to default intensity
            metalness: 0.2,
            roughness: 0.3,
            transparent: true,
            opacity: 0.95
        });
        const lamp = new THREE.Mesh(lampGeometry, lampMaterial);

        const outerRadius = lampRadius + 0.07;
        const innerRadius = lampRadius + 0.01;
        const casingShape = new THREE.Shape();
        casingShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
        const holePath = new THREE.Path();
        holePath.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
        casingShape.holes.push(holePath);

        const extrudeSettings = {
            depth: 0.10,
            bevelEnabled: true,
            bevelThickness: 0.015,
            bevelSize: 0.015,
            bevelSegments: 2
        };

        const casingGeometry = new THREE.ExtrudeGeometry(casingShape, extrudeSettings);
        const casingMaterial = new THREE.MeshStandardMaterial({
            color: this.params.bodyColor,
            metalness: this.params.metalness,
            roughness: this.params.roughness,
            side: THREE.DoubleSide
        });
        const casing = new THREE.Mesh(casingGeometry, casingMaterial);
        casing.position.z = -extrudeSettings.depth / 2;

        const lampGroup = new THREE.Group();
        lampGroup.add(lamp);
        lampGroup.add(casing);

        lampGroup.position.set(
            0,
            0,
            -this.params.bodyLength / 2 - lampRadius * 4
        );

        this.add(lampGroup);
        this.lampFixture = lampGroup;
        this.lampMesh = lamp;
    }

    updateLampFixture() {
        if (this.lampMesh) {
            this.lampMesh.material.emissiveIntensity = Math.max(0.1, this.frontLightIntensity / 150);
            this.lampMesh.material.needsUpdate = true;
        }
    }

    updateMovement(keys) {

        const rotationSpeed = 0.03; // Radians per frame
        
        if (keys['KeyA']) {
            this.rotation.y += rotationSpeed; // Rotate left
        }
        else if (keys['KeyD']) {
            this.rotation.y -= rotationSpeed; // Rotate right
        }

        // Keyboard movement
        const displacement = new THREE.Vector3(0, 0, 0);

        if (keys['KeyW']) {
            this.horizontal.speed += this.horizontal.acceleration;
        }
        else if (keys['KeyS']) {
            this.horizontal.speed -= this.horizontal.acceleration;
        }
        if (keys['KeyP']) {
            this.vertical.speed += this.vertical.acceleration;
        }
        else if (keys['KeyL']) {
            this.vertical.speed -= this.vertical.acceleration;
        }

        displacement.z -= this.horizontal.speed;
        displacement.y += this.vertical.speed;
        
        if (displacement.length() > 0) {
            const direction = displacement.clone();
            direction.applyQuaternion(this.quaternion);
            this.position.add(direction);

            // Limit movement to underwater area (within aquarium bounds with offset)
            const halfX = this.params.worldSize.x / 2 - this.params.bodyLength / 2 - 1;
            const halfY = this.params.worldSize.y / 2 - this.params.bodyLength / 2;
            const halfZ = this.params.worldSize.z / 2 - this.params.bodyLength / 2 - 1;
            
            this.position.x = Math.max(-halfX, Math.min(halfX, this.position.x));
            this.position.y = Math.max(-halfY, Math.min(halfY, this.position.y));
            this.position.z = Math.max(-halfZ, Math.min(halfZ, this.position.z));
        }

        if (this.horizontal.speed > 0) {
            this.horizontal.speed = Math.min(this.horizontal.speed, this.horizontal.speedLimit);
        }
        else {
            this.horizontal.speed = Math.max(this.horizontal.speed, -this.horizontal.speedLimit);
        }
        if (this.vertical.speed > 0) {
            this.vertical.speed = Math.min(this.vertical.speed, this.vertical.speedLimit);
        }
        else {
            this.vertical.speed = Math.max(this.vertical.speed, -this.vertical.speedLimit);
        }
    }
    
    setupVideoTexture(videoPath) {
        // Create video element
        this.video = document.createElement('video');
        this.video.src = videoPath;
        this.video.loop = true;
        this.video.muted = true;
        this.video.playsInline = true;
        this.video.crossOrigin = 'anonymous';
        
        // Add to DOM (hidden) to help with loading
        this.video.style.position = 'absolute';
        this.video.style.top = '-9999px';
        document.body.appendChild(this.video);
        
        // Create video texture
        // this.videoTexture = new THREE.VideoTexture(this.video);
        // this.videoTexture.minFilter = THREE.LinearFilter;
        // this.videoTexture.magFilter = THREE.LinearFilter;
        // this.videoTexture.colorSpace = THREE.SRGBColorSpace;
        
        // Apply texture to all windows
        // this.windows.forEach(window => {
        //     window.material.map = this.videoTexture;
        //     window.material.color.set(0xffffff);
        //     window.material.needsUpdate = true;
        // });

        const cuts = [
            { offset: [0, 0],    repeat: [0.33, 1] },
            { offset: [0.33, 0], repeat: [0.33, 1] },
            { offset: [0.66, 0], repeat: [0.33, 1] } 
        ];

        this.windows.forEach((window, index) => {
            // Create a new texture for this specific window using the same video source
            const texture = new THREE.VideoTexture(this.video);
            texture.colorSpace = THREE.SRGBColorSpace;

            
            const i = index % cuts.length

            const cut = cuts[i]; 
            texture.repeat.set(cut.repeat[0], cut.repeat[1]);
            texture.offset.set(cut.offset[0], cut.offset[1]);

            // Apply to the window material
            window.material.map = texture;
            window.material.color.set(0xb3d9ff);
            window.material.needsUpdate = true;
        });
        
        // Start playing
        this.video.play().catch(err => {
            console.warn('Video autoplay failed, click to play:', err);
            document.addEventListener('click', () => {
                this.video.play();
            }, { once: true });
        });
    }
    
    updateVideoTexture() {
        if (this.videoTexture && this.video && this.video.readyState >= this.video.HAVE_CURRENT_DATA) {
            this.videoTexture.needsUpdate = true;
        }
    }
    
    setVideoEnabled(enabled) {
        if (!this.video || !this.videoTexture) return;
        
        if (enabled) {
            this.windows.forEach(window => {
                window.material.map = this.videoTexture;
                window.material.color.set(0xffffff);
                window.material.needsUpdate = true;
            });
            this.videoTexture.needsUpdate = true;
            this.video.play().catch(err => console.warn('Video play failed:', err));
        } else {
            this.video.pause();
            this.windows.forEach(window => {
                window.material.map = null;
                window.material.color.set(0x88ccff);
                window.material.needsUpdate = true;
            });
        }
    }
}

export { Submarine };
