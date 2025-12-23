import * as THREE from 'three';
import { LODManager } from '../utils/LODManager.js';

class Corals extends THREE.Object3D {

    constructor(worldSize) {
        super();
        this.worldSize = worldSize;
        this.coralData = []; // for the animation
        
        // LOD manager with three distance levels
        this.lodManager = new LODManager();
        
        // Symbols:
        // F - draw forward and create branch segment
        // + - rotate right
        // - - rotate left
        // ^ - pitch up
        // & - pitch down
        // [ - push state (save position/direction)
        // ] - pop state (restore position/direction)
        // B - branch node (for branching coral)
        // S - staghorn node (for staghorn coral)
        // P - polyp (end decorator)
        
        this.lSystemRules = {
            // Rules for branching coral
            'B': [
                { prob: 0.45, production: 'F[+^B][-^B][^^B][&B]B' },  
                { prob: 0.30, production: 'F[+&B][-&B][^B]B' },       
                { prob: 0.15, production: 'F[+^B][-^B]B' },           
                { prob: 0.07, production: 'FP' },                      
                { prob: 0.03, production: 'F' }                        
            ],
            // staghorn coral
            'S': [
                { prob: 0.40, production: 'F[+&S][-&S]S' },           
                { prob: 0.35, production: 'FS' },                      
                { prob: 0.15, production: 'F[+^S][-^S][&S]S' },        
                { prob: 0.07, production: 'FP' },                      
                { prob: 0.03, production: 'F' }                        
            ],
            'F': [
                { prob: 1.0, production: 'F' }
            ],
            // polyp decorator
            'P': [
                { prob: 1.0, production: 'P' }
            ]
        };
        
        this.createCorals();
    }

    applyStochasticRule(symbol) {
        const rules = this.lSystemRules[symbol];
        if (!rules) return symbol; 
        
        const total = rules.reduce((sum, r) => sum + r.prob, 0);
        
        let randomValue = Math.random() * total;
        
        for (const rule of rules) {
            randomValue -= rule.prob;
            if (randomValue <= 0)
                return rule.production;
        }
        
        return rules[rules.length - 1].production;
    }

    generateLSystem(axiom, iterations) {
        let current = axiom;
        
        for (let i = 0; i < iterations; i++) {
            let next = '';
            
            for (const symbol of current) {
                next += this.applyStochasticRule(symbol);
            }
            
            current = next;
        }
        
        return current;
    }

    createCorals() {
        const branchingColors = [
            0xFF6B9D,  // Hot pink
            0xFFB6C1,  // Light pink
            0xFF69B4,  // Medium pink
            0xFFA0B4,  // Pale pink
            0xFF1493,  // Deep pink
            0xDB7093,  // Pale violet red
            0xFF85C1,  // Coral pink
            0xFFAACC,  // Light rose
            0x9370DB,  // Medium purple
            0xBA55D3,  // Medium orchid
            0x87CEEB,  // Sky blue
            0x6495ED,  // Cornflower blue
            0x4682B4,  // Steel blue
            0x00CED1   // Dark turquoise
        ];
        
        for (let i = 0; i < 15; i++) {
            const iterations = 3 + Math.floor(Math.random() * 3); // 3, 4, or 5
            const segmentLength = 0.25 + Math.random() * 0.30; // 0.25 to 0.55
            const segmentRadius = 0.08 + Math.random() * 0.04; // 0.08 to 0.12
            
            const lSystemString = this.generateLSystem('B', iterations); 
            
            // Create detailed coral (highest detail)
            const detailedCoral = this.interpretLSystem(lSystemString, {
                segmentLength: segmentLength,  
                segmentRadius: segmentRadius,  
                angleVariation: 30,   
                colors: branchingColors,
                type: 'branching',
                includePolyps: true
            });
            
            // Create medium detail coral
            const mediumLSystemString = this.generateLSystem('B', Math.max(2, iterations - 1));
            const mediumCoral = this.interpretLSystem(mediumLSystemString, {
                segmentLength: segmentLength * 1.1,  
                segmentRadius: segmentRadius * 1.15,  
                angleVariation: 30,   
                colors: branchingColors,
                type: 'branching',
                includePolyps: false // Skip polyps for medium detail
            });
            
            // Create simplified coral (lowest detail)
            const simplifiedLSystemString = this.generateLSystem('B', Math.max(1, iterations - 2));
            const simplifiedCoral = this.interpretLSystem(simplifiedLSystemString, {
                segmentLength: segmentLength * 1.3,  
                segmentRadius: segmentRadius * 1.4,  
                angleVariation: 30,   
                colors: branchingColors,
                type: 'branching',
                includePolyps: false
            });
            
            // Create LOD object with three levels
            const coralLOD = this.lodManager.createLOD([detailedCoral, mediumCoral, simplifiedCoral]);
            coralLOD.autoUpdate = false; // Manual update control
            
            coralLOD.position.set(
                (Math.random() - 0.5) * 2 * (this.worldSize - 5),
                - (this.worldSize / 2) + 0.5,
                (Math.random() - 0.5) * 2 * (this.worldSize - 5)
            );
            coralLOD.rotation.y = Math.random() * Math.PI * 2;
            
            this.coralData.push({
                lod: coralLOD,
                detailedGroup: detailedCoral,
                mediumGroup: mediumCoral,
                simplifiedGroup: simplifiedCoral,
                offset: Math.random() * Math.PI * 2,
                speed: 0.3 + Math.random() * 0.3,
                swayAmount: 0.12 + Math.random() * 0.08
            });
            
            this.add(coralLOD);
        }
        
        const staghornColors = [
            0xF4A460,  // Sandy brown
            0xFFD4A3,  // Peach
            0xFFB347,  // Orange
            0xDEB887,  // Burlywood
            0xD2691E,  // Chocolate
            0xCD853F,  // Peru
            0xF0E68C,  // Khaki
            0xFFDAB9,  // Peach puff
            0xE9967A,  // Dark salmon
            0x3CB371,  // Medium sea green
            0x2E8B57,  // Sea green
            0x20B2AA,  // Light sea green
            0x66CDAA,  // Medium aquamarine
            0x7FFFD4,  // Aquamarine
            0x40E0D0   // Turquoise
        ];
        
        for (let i = 0; i < 12; i++) {
            const iterations = 4 + Math.floor(Math.random() * 3);
            const segmentLength = 0.20 + Math.random() * 0.25;
            const segmentRadius = 0.06 + Math.random() * 0.04;
            
            const lSystemString = this.generateLSystem('S', iterations);
            
            // Create detailed coral
            const detailedCoral = this.interpretLSystem(lSystemString, {
                segmentLength: segmentLength,  
                segmentRadius: segmentRadius,  
                angleVariation: 25,   
                colors: staghornColors,
                type: 'staghorn',
                includePolyps: true
            });
            
            // Create medium detail coral
            const mediumLSystemString = this.generateLSystem('S', Math.max(3, iterations - 1));
            const mediumCoral = this.interpretLSystem(mediumLSystemString, {
                segmentLength: segmentLength * 1.1,  
                segmentRadius: segmentRadius * 1.15,  
                angleVariation: 25,   
                colors: staghornColors,
                type: 'staghorn',
                includePolyps: false
            });
            
            // Create simplified coral
            const simplifiedLSystemString = this.generateLSystem('S', Math.max(2, iterations - 2));
            const simplifiedCoral = this.interpretLSystem(simplifiedLSystemString, {
                segmentLength: segmentLength * 1.3,  
                segmentRadius: segmentRadius * 1.4,  
                angleVariation: 25,   
                colors: staghornColors,
                type: 'staghorn',
                includePolyps: false
            });
            
            // Create LOD object with three levels
            const coralLOD = this.lodManager.createLOD([detailedCoral, mediumCoral, simplifiedCoral]);
            coralLOD.autoUpdate = false;
            
            coralLOD.position.set(
                (Math.random() - 0.5) * 2 * (this.worldSize - 5),
                - (this.worldSize / 2) + 0.5,
                (Math.random() - 0.5) * 2 * (this.worldSize - 5)
            );
            coralLOD.rotation.y = Math.random() * Math.PI * 2;
            
            this.coralData.push({
                lod: coralLOD,
                detailedGroup: detailedCoral,
                mediumGroup: mediumCoral,
                simplifiedGroup: simplifiedCoral,
                offset: Math.random() * Math.PI * 2,
                speed: 0.3 + Math.random() * 0.3,
                swayAmount: 0.12 + Math.random() * 0.08
            });
            
            this.add(coralLOD);
        }
        
        this.storeOriginalPositions();
    }

    interpretLSystem(lString, params) {
        const coral = new THREE.Group();
        const { segmentLength, segmentRadius, angleVariation, colors, type, includePolyps } = params;
        
        const baseColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Turtle state: position, direction, and heading angles
        const state = {
            position: new THREE.Vector3(0, 0, 0),
            direction: new THREE.Vector3(0, 1, 0),
            up: new THREE.Vector3(1, 0, 0),
            radius: segmentRadius,
            depth: 0
        };
        
        const stateStack = [];
        
        for (const symbol of lString) {
            switch (symbol) {
                case 'F': {
                    // Draw forward - create branch segment
                    const length = segmentLength * (0.85 + Math.random() * 0.3);
                    const radiusTop = state.radius * (0.7 + Math.random() * 0.1);
                    
                    const geometry = new THREE.CylinderGeometry(
                        radiusTop,
                        state.radius,
                        length,
                        8,
                        1
                    );
                    
                    // Add texture variation based on depth
                    const colorVariation = state.depth * 0.08;
                    const material = new THREE.MeshPhongMaterial({
                        color: new THREE.Color(baseColor).multiplyScalar(1 - colorVariation),
                        shininess: 20 + state.depth * 10,
                        flatShading: false
                    });
                    
                    const branch = new THREE.Mesh(geometry, material);
                    
                    // Position at midpoint
                    const midpoint = state.position.clone().add(
                        state.direction.clone().multiplyScalar(length / 2)
                    );
                    branch.position.copy(midpoint);
                    
                    // Orient branch
                    const axis = new THREE.Vector3(0, 1, 0).cross(state.direction).normalize();
                    const angle = Math.acos(new THREE.Vector3(0, 1, 0).dot(state.direction));
                    if (axis.length() > 0) {
                        branch.quaternion.setFromAxisAngle(axis, angle);
                    }
                    
                    branch.userData.originalPosition = midpoint.clone();
                    branch.userData.branchDirection = state.direction.clone();
                    branch.userData.branchHeight = midpoint.y;
                    
                    coral.add(branch);
                    
                    state.position.add(state.direction.clone().multiplyScalar(length));
                    state.radius = radiusTop;
                    break;
                }
                
                case '+': {
                    // Rotate right (around up vector)
                    const angle = (angleVariation + (Math.random() - 0.5) * 10) * Math.PI / 180;
                    state.direction.applyAxisAngle(state.up, angle);
                    break;
                }
                
                case '-': {
                    // Rotate left (around up vector)
                    const angle = -(angleVariation + (Math.random() - 0.5) * 10) * Math.PI / 180;
                    state.direction.applyAxisAngle(state.up, angle);
                    break;
                }
                
                case '^': {
                    // Pitch up
                    const perpAxis = new THREE.Vector3().crossVectors(state.direction, state.up).normalize();
                    const angle = (angleVariation + Math.random() * 10) * Math.PI / 180;
                    state.direction.applyAxisAngle(perpAxis, angle);
                    state.up.applyAxisAngle(perpAxis, angle);
                    break;
                }
                
                case '&': {
                    // Pitch down
                    const perpAxis = new THREE.Vector3().crossVectors(state.direction, state.up).normalize();
                    const angle = -(angleVariation + Math.random() * 10) * Math.PI / 180;
                    state.direction.applyAxisAngle(perpAxis, angle);
                    state.up.applyAxisAngle(perpAxis, angle);
                    break;
                }
                
                case '[': {
                    // Push state - save current turtle state
                    stateStack.push({
                        position: state.position.clone(),
                        direction: state.direction.clone(),
                        up: state.up.clone(),
                        radius: state.radius,
                        depth: state.depth
                    });
                    state.depth++;
                    break;
                }
                
                case ']': {
                    // Pop state - restore previous turtle state
                    if (stateStack.length > 0) {
                        const restored = stateStack.pop();
                        state.position.copy(restored.position);
                        state.direction.copy(restored.direction);
                        state.up.copy(restored.up);
                        state.radius = restored.radius;
                        state.depth = restored.depth;
                    }
                    break;
                }
                
                case 'P': {
                    // Add polyp decoration only if includePolyps is true
                    if (includePolyps) {
                        const polypRadius = state.radius * (1.5 + Math.random() * 0.3);
                        const polypGeometry = new THREE.SphereGeometry(polypRadius, 6, 6);
                        const polypMaterial = new THREE.MeshPhongMaterial({
                            color: new THREE.Color(baseColor).multiplyScalar(1.15),
                            shininess: 40
                        });
                        const polyp = new THREE.Mesh(polypGeometry, polypMaterial);
                        polyp.position.copy(state.position);
                        coral.add(polyp);
                    }
                    break;
                }
                
                case 'B':
                case 'S':
                    // These are just markers for the production rules, they don't produce geometry directly
                    break;
            }
        }
        
        return coral;
    }

    storeOriginalPositions() {
        this.coralData.forEach(data => {
            // Store original positions for all three LOD levels
            [data.detailedGroup, data.mediumGroup, data.simplifiedGroup].forEach(group => {
                group.children.forEach(branch => {
                    if (branch.userData.originalPosition) {
                        branch.userData.originalWorldPosition = new THREE.Vector3();
                        branch.getWorldPosition(branch.userData.originalWorldPosition);
                    }
                });
            });
        });
    }

    update(time, camera) {
        this.coralData.forEach(coralData => {
            const { lod, detailedGroup, mediumGroup, simplifiedGroup, offset, speed, swayAmount } = coralData;
            
            // Update LOD based on camera distance
            if (camera) {
                lod.update(camera);
            }
            
            // Get currently active group based on LOD level
            const currentLevel = lod.getCurrentLevel();
            const activeGroup = currentLevel === 0 ? detailedGroup : 
                                currentLevel === 1 ? mediumGroup : 
                                simplifiedGroup;
            
            // Apply animation only to the active group
            activeGroup.children.forEach(branch => {
                if (!branch.userData.originalPosition) return;
                
                const baseHeight = branch.userData.branchHeight;
                const groupBaseY = lod.position.y;
                const relativeHeight = baseHeight - groupBaseY;
                const maxHeight = Math.max(...activeGroup.children
                    .filter(b => b.userData.branchHeight)
                    .map(b => b.userData.branchHeight - groupBaseY));
                
                const heightFactor = Math.max(0, relativeHeight / maxHeight) * 1.5;
                
                const wave1 = Math.sin(time * speed + offset - heightFactor * Math.PI * 2);
                const wave2 = Math.sin(time * speed * 0.8 + offset - heightFactor * Math.PI * 1.5);
                const wave3 = Math.cos(time * speed * 0.5 + offset);
                
                const xDisplacement = (
                    wave1 * swayAmount * 0.6 +
                    wave2 * swayAmount * 0.3 +
                    wave3 * swayAmount * 0.1
                ) * heightFactor;
                
                const zDisplacement = (
                    Math.cos(time * speed + offset - heightFactor * Math.PI * 2) * swayAmount * 0.4 +
                    Math.sin(time * speed * 0.7 + offset - heightFactor * Math.PI * 1.2) * swayAmount * 0.2
                ) * heightFactor;
                
                branch.position.copy(branch.userData.originalPosition);
                branch.position.x += xDisplacement;
                branch.position.z += zDisplacement;
            });
        });
    }

}

export { Corals };