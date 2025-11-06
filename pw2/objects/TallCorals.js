import * as THREE from 'three';

class TallCorals extends THREE.Object3D {

    constructor(contents) {
        super();
        this.contents = contents;
        
        // Symbols:
        // F - draw forward and create branch segment
        // + - rotate right
        // - - rotate left
        // ^ - pitch up
        // & - pitch down
        // [ - push state (save position/direction)
        // ] - pop state (restore position/direction)
        // T - tall coral node (minimal branching, vertical growth)
        // P - polyp (end decorator)
        
        this.lSystemRules = {
            // Rules for tall pillar coral - mostly vertical with more substantial branching
            'T': [
                { prob: 0.40, production: 'FT' },                      // Continue growing tall
                { prob: 0.25, production: 'F[+T][-T]T' },              // Two branches
                { prob: 0.20, production: 'F[+^T][-&T]T' },            // Angled branches
                { prob: 0.10, production: 'FFT' },                     // Extra tall growth spurt
                { prob: 0.05, production: 'FP' }                       // End with polyp
            ],
            'F': [
                { prob: 1.0, production: 'F' }
            ],
            // polyp decorator
            'P': [
                { prob: 1.0, production: 'P' }
            ]
        };
        
        this.createTallCorals();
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

    createTallCorals() {
        // Tall pillar coral colors - earthy tones and muted colors
        const tallCoralColors = [
            0x8B4513,  // Saddle brown
            0xA0522D,  // Sienna
            0xCD853F,  // Peru
            0xDEB887,  // Burlywood
            0xD2B48C,  // Tan
            0xBC8F8F,  // Rosy brown
            0x708090,  // Slate gray
            0x778899,  // Light slate gray
            0x696969,  // Dim gray
            0x8FBC8F,  // Dark sea green
            0x90EE90,  // Light green
            0x98FB98   // Pale green
        ];
        
        // Create 5-7 tall pillar corals
        const numTallCorals = 5 + Math.floor(Math.random() * 3);
        
        for (let i = 0; i < numTallCorals; i++) {
            const iterations = 5 + Math.floor(Math.random() * 3); // 5, 6, or 7 iterations
            const segmentLength = 0.6 + Math.random() * 0.4; // 0.6 to 1.0 - much longer segments
            const segmentRadius = 0.15 + Math.random() * 0.10; // 0.15 to 0.25 - much thicker
            
            const lSystemString = this.generateLSystem('T', iterations); 
            const coral = this.interpretLSystem(lSystemString, {
                segmentLength: segmentLength,  
                segmentRadius: segmentRadius,  
                angleVariation: 15,   // Less angle variation for more vertical growth
                colors: tallCoralColors
            });
            
            coral.position.set(
                (Math.random() - 0.5) * 30,
                -9.5,
                (Math.random() - 0.5) * 30
            );
            coral.rotation.y = Math.random() * Math.PI * 2;
            this.add(coral);
        }
    }

    interpretLSystem(lString, params) {
        const coral = new THREE.Group();
        const { segmentLength, segmentRadius, angleVariation, colors } = params;
        
        const baseColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Turtle state: position, direction, and heading angles
        const state = {
            position: new THREE.Vector3(0, 0, 0),
            direction: new THREE.Vector3(0, 1, 0), // Start pointing up
            up: new THREE.Vector3(1, 0, 0),
            radius: segmentRadius,
            depth: 0
        };
        
        const stateStack = [];
        
        for (const symbol of lString) {
            switch (symbol) {
                case 'F': {
                    // Draw forward - create thick vertical segment
                    const length = segmentLength * (0.9 + Math.random() * 0.2);
                    const radiusTop = state.radius * (0.85 + Math.random() * 0.1); // Less taper
                    
                    // Apply strong upward bias to keep growth vertical
                    const upwardBias = 0.8; // 80% vertical
                    state.direction.y = state.direction.y * (1 - upwardBias) + upwardBias;
                    state.direction.normalize();
                    
                    const geometry = new THREE.CylinderGeometry(
                        radiusTop,
                        state.radius,
                        length,
                        8,
                        1
                    );
                    
                    // Less color variation for more uniform appearance
                    const colorVariation = state.depth * 0.05;
                    const material = new THREE.MeshPhongMaterial({
                        color: new THREE.Color(baseColor).multiplyScalar(1 - colorVariation),
                        shininess: 15 + state.depth * 5,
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
                    
                    coral.add(branch);
                    
                    // Move forward
                    state.position.add(state.direction.clone().multiplyScalar(length));
                    state.radius = radiusTop;
                    break;
                }
                
                case '+': {
                    // Rotate right (around up vector) - reduced angle for tall corals
                    const angle = (angleVariation * 0.5 + (Math.random() - 0.5) * 5) * Math.PI / 180;
                    state.direction.applyAxisAngle(state.up, angle);
                    break;
                }
                
                case '-': {
                    // Rotate left (around up vector) - reduced angle for tall corals
                    const angle = -(angleVariation * 0.5 + (Math.random() - 0.5) * 5) * Math.PI / 180;
                    state.direction.applyAxisAngle(state.up, angle);
                    break;
                }
                
                case '^': {
                    // Pitch up - minimal effect for tall corals
                    const perpAxis = new THREE.Vector3().crossVectors(state.direction, state.up).normalize();
                    const angle = (angleVariation * 0.3 + Math.random() * 3) * Math.PI / 180;
                    state.direction.applyAxisAngle(perpAxis, angle);
                    state.up.applyAxisAngle(perpAxis, angle);
                    break;
                }
                
                case '&': {
                    // Pitch down - minimal effect for tall corals
                    const perpAxis = new THREE.Vector3().crossVectors(state.direction, state.up).normalize();
                    const angle = -(angleVariation * 0.3 + Math.random() * 3) * Math.PI / 180;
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
                    // Add polyp decoration at current position
                    const polypRadius = state.radius * (1.3 + Math.random() * 0.2);
                    const polypGeometry = new THREE.SphereGeometry(polypRadius, 6, 6);
                    const polypMaterial = new THREE.MeshPhongMaterial({
                        color: new THREE.Color(baseColor).multiplyScalar(1.1),
                        shininess: 30
                    });
                    const polyp = new THREE.Mesh(polypGeometry, polypMaterial);
                    polyp.position.copy(state.position);
                    coral.add(polyp);
                    break;
                }
                
                case 'T':
                    // This is just a marker for the production rules, doesn't produce geometry
                    break;
            }
        }
        
        return coral;
    }

}

export { TallCorals };
