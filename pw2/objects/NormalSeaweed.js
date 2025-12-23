import * as THREE from 'three';

class NormalSeaweed extends THREE.Object3D {

    constructor(worldSize, count = 6, onLoadCallback = null) {
        super();
        this.worldSize = worldSize;
        this.seaweedCount = count;
        this.seaweedMeshes = [];
        this.onLoadCallback = onLoadCallback;
        this.createSeaweeds();
        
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
        const width = 0.05 + Math.random() * 0.05;
        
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
        
        // Apply tapering effect by scaling radial vertices
        const positions = geometry.attributes.position;
        const verticesPerRing = radiusSegments + 1;
        const ringCount = tubeSegments + 1;
        
        for (let i = 0; i < ringCount; i++) {
            const t = i / tubeSegments;
            const taperedRadius = 1 - t * 0.7;
            
            const centerPos = curve.getPoint(t);
            
            // Scale vertices in this ring
            for (let j = 0; j < verticesPerRing; j++) {
                const index = i * verticesPerRing + j;
                if (index < positions.count) {
                    const vertex = new THREE.Vector3();
                    vertex.fromBufferAttribute(positions, index);
                    
                    // Scale from center
                    const offset = vertex.clone().sub(centerPos);
                    vertex.copy(centerPos).add(offset.multiplyScalar(taperedRadius));
                    
                    positions.setXYZ(index, vertex.x, vertex.y, vertex.z);
                }
            }
        }
        
        positions.needsUpdate = true;
        geometry.computeVertexNormals();
        
        const hue = 0.25 + Math.random() * 0.15;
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
     * Updates seaweed animation
     * @param {number} time - Current time in seconds
     */
    update(time) {
        this.seaweedMeshes.forEach(plantData => {
            const { group, baseY, offset, speed } = plantData;
            
            const rotationAmount = 0.05;
            group.rotation.y = Math.sin(time * speed * 0.3 + offset) * rotationAmount;
            group.position.y = baseY + Math.sin(time * speed + offset) * 0.03;
            
            group.children.forEach(blade => {
                if (blade.userData.animationData) {
                    this.updateBlade(blade, time);
                }
            });
        });
    }

    /**
     * Updates a single blade's curve points for swaying animation
     * @param {THREE.Mesh} blade - The blade mesh to update
     * @param {number} time - Current time in seconds
     */
    updateBlade(blade, time) {
        const { curve, originalPoints, offset, speed, swayAmount, waveFrequency1, waveFrequency2, wavePhase } = blade.userData.animationData;
        
        const newPoints = originalPoints.map((point, index) => {
            const t = originalPoints.length > 1 ? index / (originalPoints.length - 1) : 0;
            
            // Progressive height factor - more sway at the top
            // cubic easing for more natural motion
            const heightFactor = t * t * t;
            
            const wave1 = Math.sin(time * speed + offset - t * waveFrequency1 * Math.PI * 2);
            const wave2 = Math.sin(time * speed * 0.8 + wavePhase - t * waveFrequency2 * Math.PI);
            const wave3 = Math.cos(time * speed * 0.5 + offset);
            
            const xDisplacement = (
                wave1 * swayAmount * 0.6 +
                wave2 * swayAmount * 0.3 +
                wave3 * swayAmount * 0.1
            ) * heightFactor;
            
            const zDisplacement = (
                Math.cos(time * speed + offset - t * waveFrequency1 * Math.PI * 2) * swayAmount * 0.4 +
                Math.sin(time * speed * 0.7 + wavePhase - t * waveFrequency2 * Math.PI * 0.8) * swayAmount * 0.2
            ) * heightFactor;
            
            const newX = point.x + xDisplacement;
            const newY = point.y;
            const newZ = point.z + zDisplacement;
            
            if (!isFinite(newX) || !isFinite(newY) || !isFinite(newZ)) {
                console.warn('Invalid point detected in seaweed animation, using original point');
                return point.clone();
            }
            
            return new THREE.Vector3(newX, newY, newZ);
        });
        
        const hasInvalidPoints = newPoints.some(p => !isFinite(p.x) || !isFinite(p.y) || !isFinite(p.z));
        if (hasInvalidPoints) {
            console.warn('Invalid points detected in curve, skipping update');
            return;
        }
        
        curve.points = newPoints;
        
        // Rebuild geometry
        const geometry = blade.geometry;
        const tubeGeometry = new THREE.TubeGeometry(
            curve,
            geometry.parameters.tubularSegments,
            geometry.parameters.radius,
            geometry.parameters.radialSegments
        );
        
        const positions = tubeGeometry.attributes.position;
        const radialSegments = geometry.parameters.radialSegments;
        const tubularSegments = geometry.parameters.tubularSegments;
        const verticesPerRing = radialSegments + 1;
        const ringCount = tubularSegments + 1;
        
        for (let i = 0; i < ringCount; i++) {
            const t = i / tubularSegments;
            const taperedRadius = 1 - t * 0.7;
            
            const centerPos = curve.getPoint(t);
            
            for (let j = 0; j < verticesPerRing; j++) {
                const index = i * verticesPerRing + j;
                if (index < positions.count) {
                    const vertex = new THREE.Vector3();
                    vertex.fromBufferAttribute(positions, index);
                    
                    const offset = vertex.clone().sub(centerPos);
                    vertex.copy(centerPos).add(offset.multiplyScalar(taperedRadius));
                    
                    if (isFinite(vertex.x) && isFinite(vertex.y) && isFinite(vertex.z)) {
                        positions.setXYZ(index, vertex.x, vertex.y, vertex.z);
                    }
                }
            }
        }
        
        positions.needsUpdate = true;
        tubeGeometry.computeVertexNormals();
        
        blade.geometry.dispose();
        blade.geometry = tubeGeometry;
    }
}

export { NormalSeaweed };
