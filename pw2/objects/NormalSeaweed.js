import * as THREE from 'three';

class NormalSeaweed extends THREE.Object3D {

    constructor(worldSize, count = 6, onLoadCallback = null) {
        super();
        this.worldSize = worldSize;
        this.seaweedCount = count;
        this.seaweedMeshes = [];
        this.onLoadCallback = onLoadCallback;
        this.createSeaweeds();
        
        // Call the callback immediately since we're not loading external assets
        if (this.onLoadCallback) {
            this.onLoadCallback(this);
        }
    }

    /**
     * Creates a single seaweed plant with multiple blades
     * @param {THREE.Vector3} position - Position where to place the seaweed
     * @returns {THREE.Group} A group containing all blades of the seaweed
     */
    createSeaweedPlant(position) {
        const plant = new THREE.Group();
        plant.position.copy(position);
        
        const numBlades = 3 + Math.floor(Math.random() * 3);
        
        for (let i = 0; i < numBlades; i++) {
            const blade = this.createSeaweedBlade();
            
            const angle = (i / numBlades) * Math.PI * 2 + Math.random() * 0.3;
            const radius = 0.1 + Math.random() * 0.15;
            blade.position.set(
                Math.cos(angle) * radius,
                0,
                Math.sin(angle) * radius
            );
            
            blade.rotation.y = angle + Math.random() * 0.5;
            
            plant.add(blade);
        }
        
        return plant;
    }

    /**
     * Creates a single seaweed blade using a curved tube geometry
     * @returns {THREE.Mesh} The seaweed blade mesh
     */
    createSeaweedBlade() {
        // Randomize blade properties
        const height = 1 + Math.random() * 1.5;
        const segments = 8 + Math.floor(Math.random() * 8);
        const width = 0.08 + Math.random() * 0.08;
        
        // Create control points for the curve
        const points = [];
        const curviness = 0.3 + Math.random() * 0.4;
        
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const y = t * height;
            
            // Create wavy pattern that gets more pronounced toward the top
            const xOffset = Math.sin(t * Math.PI * 2 + Math.random()) * curviness * t;
            const zOffset = Math.cos(t * Math.PI * 3 + Math.random()) * curviness * t * 0.5;
            
            points.push(new THREE.Vector3(xOffset, y, zOffset));
        }
        
        // Create smooth curve through points
        const curve = new THREE.CatmullRomCurve3(points);
        
        // Create tube geometry following the curve
        const tubeSegments = segments * 4;
        const radiusSegments = 4;
        
        // Create the base tube geometry
        const geometry = new THREE.TubeGeometry(curve, tubeSegments, width, radiusSegments);
        
        // Apply tapering effect directly to the geometry
        const positions = geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const t = Math.floor(i / (radiusSegments + 1)) / tubeSegments;
            const taperedRadius = 1 - t * 0.7; // Taper to 30% of original width at top
            
            const vertex = new THREE.Vector3();
            vertex.fromBufferAttribute(positions, i);
            
            // Get the center point at this segment
            const centerIndex = Math.floor(i / (radiusSegments + 1)) * (radiusSegments + 1);
            const center = new THREE.Vector3();
            center.fromBufferAttribute(positions, centerIndex);
            
            // Scale vertex position relative to center
            const direction = vertex.clone().sub(center);
            vertex.copy(center).add(direction.multiplyScalar(taperedRadius));
            
            positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
        }
        
        positions.needsUpdate = true;
        geometry.computeVertexNormals();
        
        const hue = 0.25 + Math.random() * 0.15; // Green to yellow-green
        const saturation = 0.4 + Math.random() * 0.3;
        const lightness = 0.2 + Math.random() * 0.2;
        const color = new THREE.Color().setHSL(hue, saturation, lightness);
        
        const material = new THREE.MeshPhongMaterial({
            color: color,
            shininess: 10,
            flatShading: false,
            side: THREE.DoubleSide,
            transparent: false,
        });
        
        const blade = new THREE.Mesh(geometry, material);
        blade.castShadow = true;
        blade.receiveShadow = true;
        
        // Store animation data for this blade
        blade.userData.animationData = {
            curve: curve,
            points: points,
            originalPoints: points.map(p => p.clone()),
            offset: Math.random() * Math.PI * 2,
            speed: 0.6 + Math.random() * 0.4,
            swayAmount: 0.2 + Math.random() * 0.2,
            waveFrequency1: 1.0 + Math.random() * 0.5,
            waveFrequency2: 2.0 + Math.random() * 1.0,
            wavePhase: Math.random() * Math.PI * 2
        };
        
        return blade;
    }

    /**
     * Creates all seaweed plants in the scene
     */
    createSeaweeds() {
        const baseY = -(this.worldSize / 2) + 0.5;
        
        for (let i = 0; i < this.seaweedCount; i++) {
            const position = new THREE.Vector3(
                (Math.random() - 0.5) * 2 * (this.worldSize - 8),
                baseY,
                (Math.random() - 0.5) * 2 * (this.worldSize - 8)
            );
            
            const plant = this.createSeaweedPlant(position);
            
            // Store animation data for the entire plant
            const plantData = {
                group: plant,
                offset: Math.random() * Math.PI * 2,
                speed: 0.5 + Math.random() * 0.5,
                baseY: baseY
            };
            
            this.seaweedMeshes.push(plantData);
            this.add(plant);
        }
        
        console.log(`Created ${this.seaweedCount} procedural seaweed plants`);
    }

    /**
     * Updates seaweed animation with gentle swaying
     * @param {number} time - Current time in seconds
     */
    update(time) {
        this.seaweedMeshes.forEach(plantData => {
            const { group, baseY, offset, speed } = plantData;
            
            // Slight rotation of entire plant
            const rotationAmount = 0.05;
            group.rotation.y = Math.sin(time * speed * 0.3 + offset) * rotationAmount;
            
            // Very subtle vertical movement of entire plant
            group.position.y = baseY + Math.sin(time * speed + offset) * 0.03;
            
            // Update individual blades
            group.children.forEach(blade => {
                if (blade.userData.animationData) {
                    this.updateBlade(blade, time);
                }
            });
        });
    }

    /**
     * Updates the curve points of a single blade to create swaying animation
     * Uses traveling sine waves for realistic underwater motion
     * @param {THREE.Mesh} blade - The blade mesh to update
     * @param {number} time - Current time in seconds
     */
    updateBlade(blade, time) {
        const { curve, originalPoints, offset, speed, swayAmount, waveFrequency1, waveFrequency2, wavePhase } = blade.userData.animationData;
        
        const newPoints = originalPoints.map((point, index) => {
            const t = index / (originalPoints.length - 1);
            
            // Progressive height factor - more sway at the top
            // cubic easing for more natural motion
            const heightFactor = t * t * t;
            
            const wave1 = Math.sin(time * speed + offset - t * waveFrequency1 * Math.PI * 2);
            
            const wave2 = Math.sin(time * speed * 0.8 + wavePhase - t * waveFrequency2 * Math.PI);
            
            // slower 
            const wave3 = Math.cos(time * speed * 0.5 + offset);
            
            const xDisplacement = (
                wave1 * swayAmount * 0.6 +  // Main wave
                wave2 * swayAmount * 0.3 +  // Secondary wave
                wave3 * swayAmount * 0.1    // Base sway
            ) * heightFactor;
            
            // Z-axis has phase-shifted wave for 3D motion
            const zDisplacement = (
                Math.cos(time * speed + offset - t * waveFrequency1 * Math.PI * 2) * swayAmount * 0.4 +
                Math.sin(time * speed * 0.7 + wavePhase - t * waveFrequency2 * Math.PI * 0.8) * swayAmount * 0.2
            ) * heightFactor;
            
            return new THREE.Vector3(
                point.x + xDisplacement,
                point.y,
                point.z + zDisplacement
            );
        });
        
        // Update the curve
        curve.points = newPoints;
        
        // Rebuild geometry
        const geometry = blade.geometry;
        const tubeGeometry = new THREE.TubeGeometry(
            curve,
            geometry.parameters.tubularSegments,
            geometry.parameters.radius,
            geometry.parameters.radialSegments
        );
        
        // Apply tapering
        const positions = tubeGeometry.attributes.position;
        const radialSegments = geometry.parameters.radialSegments;
        const tubularSegments = geometry.parameters.tubularSegments;
        
        for (let i = 0; i < positions.count; i++) {
            const t = Math.floor(i / (radialSegments + 1)) / tubularSegments;
            const taperedRadius = 1 - t * 0.7;
            
            const vertex = new THREE.Vector3();
            vertex.fromBufferAttribute(positions, i);
            
            const centerIndex = Math.floor(i / (radialSegments + 1)) * (radialSegments + 1);
            const center = new THREE.Vector3();
            center.fromBufferAttribute(positions, centerIndex);
            
            const direction = vertex.clone().sub(center);
            vertex.copy(center).add(direction.multiplyScalar(taperedRadius));
            
            positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
        }
        
        positions.needsUpdate = true;
        tubeGeometry.computeVertexNormals();
        
        blade.geometry.dispose();
        blade.geometry = tubeGeometry;
    }
}

export { NormalSeaweed };
