import * as THREE from 'three';

class Corals extends THREE.Object3D {

    constructor(contents) {
        super();
        this.contents = contents;
        
        // Stochastic branching rules for corals
        this.branchingRules = {
            'branch': [
                { prob: 0.50, rule: 'continue_multi_branch' },   
                { prob: 0.30, rule: 'continue_single_branch' },   
                { prob: 0.15, rule: 'continue_with_polyp' },      
                { prob: 0.05, rule: 'terminate' }                 
            ],
            // Rules for staghorn coral
            'staghorn': [
                { prob: 0.60, rule: 'continue_straight' },        
                { prob: 0.25, rule: 'branch_side' },              
                { prob: 0.10, rule: 'branch_double' },           
                { prob: 0.05, rule: 'terminate' }                 
            ]
        };
        
        this.createCorals();
        this.position.y += 0.8;
    }

    /**
     * Chooses next rule based on  probabilities (stochastic selection)
     * Similar to FractalTreeStochastic.chooseNextRule()
     */
    chooseNextRule(options) {
        // Sum the weights (probabilities) of all options
        const total = options.reduce((sum, o) => sum + o.prob, 0);
        
        // Number between 0 and `total`
        let randomValue = Math.random() * total;
        
        // The first option that makes randomValue <= 0 is the winner
        for (const opt of options) {
            randomValue -= opt.prob;
            if (randomValue <= 0)
                return opt.rule;
        }
        
        // Default: return the last option
        return options[options.length - 1].rule;
    }

    /**
     * Creates coral decorations with realistic branching structures
     */
    createCorals() {
        // Create realistic branching corals scattered around
        const coralTypes = [
            { count: 8, method: 'createRealisticBranchingCoral', colors: [0xFF6B9D, 0xFFB6C1, 0xFF69B4, 0xFFA0B4] },
            { count: 6, method: 'createRealisticStaghornCoral', colors: [0xF4A460, 0xFFD4A3, 0xFFB347, 0xDEB887] }
        ];

        coralTypes.forEach(type => {
            for (let i = 0; i < type.count; i++) {
                const coral = this[type.method](type.colors);
                coral.position.set(
                    (Math.random() - 0.5) * 16,
                    -5.5,
                    (Math.random() - 0.5) * 16
                );
                coral.rotation.y = Math.random() * Math.PI * 2;
                this.add(coral);
            }
        });
    }

    /**
     * Creates a realistic branching coral with tree-like structure
     */
    createRealisticBranchingCoral(colors) {
        const coral = new THREE.Group();
        const baseColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Create main trunk
        this.createBranchRecursive(coral, {
            position: new THREE.Vector3(0, 0, 0),
            direction: new THREE.Vector3(0, 1, 0),
            length: 0.5 + Math.random() * 0.4,
            radius: 0.12,
            depth: 0,
            maxDepth: 3,
            color: baseColor
        });
        
        return coral;
    }

    /**
     * Recursively creates branches for realistic coral structure using stochastic rules
     */
    createBranchRecursive(parent, params) {
        const { position, direction, length, radius, depth, maxDepth, color } = params;
        
        if (depth > maxDepth || radius < 0.02) return;
        
        // Create branch segment with slight taper
        const segments = 8;
        const geometry = new THREE.CylinderGeometry(
            radius * 0.7,  // top radius (narrower)
            radius,        // bottom radius
            length,
            segments,
            1
        );
        
        // Add texture variation
        const colorVariation = depth * 0.1;
        const material = new THREE.MeshPhongMaterial({
            color: new THREE.Color(color).multiplyScalar(1 - colorVariation),
            shininess: 20 + depth * 10,
            flatShading: false
        });
        
        const branch = new THREE.Mesh(geometry, material);
        
        // Position and orient the branch
        branch.position.copy(position);
        branch.position.y += length / 2;
        
        // Align branch with direction
        const axis = new THREE.Vector3(0, 1, 0).cross(direction).normalize();
        const angle = Math.acos(new THREE.Vector3(0, 1, 0).dot(direction));
        if (axis.length() > 0) {
            branch.quaternion.setFromAxisAngle(axis, angle);
        }
        
        parent.add(branch);
        
        const branchPoint = new THREE.Vector3().copy(position).add(direction.clone().multiplyScalar(length));
        
        // --- STOCHASTIC RULE SELECTION ---
        const rule = this.chooseNextRule(this.branchingRules['branch']);
        
        let numSubBranches = 0;
        let shouldAddPolyp = false;
        
        switch (rule) {
            case 'continue_multi_branch':
                numSubBranches = depth === 0 ? 4 + Math.floor(Math.random() * 3) : 3 + Math.floor(Math.random() * 2);
                break;
            case 'continue_single_branch':
                numSubBranches = 1 + Math.floor(Math.random() * 2);
                break;
            case 'continue_with_polyp':
                numSubBranches = 2 + Math.floor(Math.random() * 2);
                shouldAddPolyp = true;
                break;
            case 'terminate':
                shouldAddPolyp = true;
                break;
        }
        
        // Create sub-branches based on stochastic rule
        for (let i = 0; i < numSubBranches; i++) {
            // Calculate new direction with some randomness
            const spreadAngle = (Math.PI / 6) + (Math.random() * Math.PI / 4);
            const rotationAngle = (i / numSubBranches) * Math.PI * 2 + Math.random() * 0.5;
            
            const newDir = direction.clone();
            
            // Apply rotation for spreading
            const perpAxis1 = new THREE.Vector3(
                Math.cos(rotationAngle),
                0,
                Math.sin(rotationAngle)
            ).normalize();
            newDir.applyAxisAngle(perpAxis1, spreadAngle);
            
            // Slight upward bias
            newDir.y += 0.3;
            newDir.normalize();
            
            this.createBranchRecursive(parent, {
                position: branchPoint.clone(),
                direction: newDir,
                length: length * (0.6 + Math.random() * 0.2),
                radius: radius * (0.65 + Math.random() * 0.1),
                depth: depth + 1,
                maxDepth: maxDepth,
                color: color
            });
        }
        
        // Add small polyps at branch tips (when rule dictates or at max depth)
        if (shouldAddPolyp || depth === maxDepth) {
            const polypGeometry = new THREE.SphereGeometry(radius * 1.5, 6, 6);
            const polypMaterial = new THREE.MeshPhongMaterial({
                color: new THREE.Color(color).multiplyScalar(1.2),
                shininess: 40
            });
            const polyp = new THREE.Mesh(polypGeometry, polypMaterial);
            polyp.position.copy(branchPoint);
            parent.add(polyp);
        }
    }

    /**
     * Creates staghorn-style coral (like Acropora)
     */
    createRealisticStaghornCoral(colors) {
        const coral = new THREE.Group();
        const baseColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Create multiple main branches from base
        const numMainBranches = 5 + Math.floor(Math.random() * 4);
        
        for (let i = 0; i < numMainBranches; i++) {
            const angle = (i / numMainBranches) * Math.PI * 2;
            const spreadAngle = Math.PI / 6 + Math.random() * Math.PI / 8;
            
            const direction = new THREE.Vector3(
                Math.cos(angle) * Math.sin(spreadAngle),
                Math.cos(spreadAngle) + 0.3,
                Math.sin(angle) * Math.sin(spreadAngle)
            ).normalize();
            
            this.createStaghornBranch(coral, {
                position: new THREE.Vector3(0, 0, 0),
                direction: direction,
                length: 0.4 + Math.random() * 0.3,
                radius: 0.08 + Math.random() * 0.02,
                depth: 0,
                maxDepth: 2,
                color: baseColor
            });
        }
        
        return coral;
    }

    /**
     * Creates a single staghorn branch using stochastic rules
     */
    createStaghornBranch(parent, params) {
        const { position, direction, length, radius, depth, maxDepth, color } = params;
        
        if (depth > maxDepth) return;
        
        // Create cylindrical branch with bumpy texture
        const geometry = new THREE.CylinderGeometry(
            radius * 0.9,
            radius,
            length,
            8,
            3
        );
        
        // Add bumps to simulate coral texture
        const positions = geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const y = positions.getY(i);
            const noise = Math.random() * 0.015;
            positions.setX(i, positions.getX(i) + noise);
            positions.setZ(i, positions.getZ(i) + noise);
        }
        geometry.computeVertexNormals();
        
        const material = new THREE.MeshPhongMaterial({
            color: color,
            shininess: 25,
            flatShading: false
        });
        
        const branch = new THREE.Mesh(geometry, material);
        branch.position.copy(position).add(direction.clone().multiplyScalar(length / 2));
        
        // Orient branch
        const axis = new THREE.Vector3(0, 1, 0).cross(direction).normalize();
        const angle = Math.acos(new THREE.Vector3(0, 1, 0).dot(direction));
        if (axis.length() > 0) {
            branch.quaternion.setFromAxisAngle(axis, angle);
        }
        
        parent.add(branch);
        
        // Add tip polyp
        const tipPos = new THREE.Vector3().copy(position).add(direction.clone().multiplyScalar(length));
        const tipGeometry = new THREE.SphereGeometry(radius * 1.8, 6, 6);
        const tipMaterial = new THREE.MeshPhongMaterial({
            color: new THREE.Color(color).multiplyScalar(1.15),
            shininess: 50
        });
        const tip = new THREE.Mesh(tipGeometry, tipMaterial);
        tip.position.copy(tipPos);
        parent.add(tip);
        
        // --- STOCHASTIC RULE SELECTION ---
        if (depth < maxDepth) {
            const rule = this.chooseNextRule(this.branchingRules['staghorn']);
            
            let numSubs = 0;
            
            switch (rule) {
                case 'continue_straight':
                    // No side branches, just continue straight (tip already added)
                    numSubs = 0;
                    break;
                case 'branch_side':
                    numSubs = 1;
                    break;
                case 'branch_double':
                    numSubs = 2;
                    break;
                case 'terminate':
                    return;
            }
            
            // Create sub-branches based on stochastic rule
            for (let i = 0; i < numSubs; i++) {
                const t = 0.4 + Math.random() * 0.4;
                const branchPos = new THREE.Vector3().copy(position).add(direction.clone().multiplyScalar(length * t));
                
                // Random perpendicular direction
                const perpDir = new THREE.Vector3(
                    -direction.z + (Math.random() - 0.5) * 0.5,
                    0.3 + Math.random() * 0.3,
                    direction.x + (Math.random() - 0.5) * 0.5
                ).normalize();
                
                this.createStaghornBranch(parent, {
                    position: branchPos,
                    direction: perpDir,
                    length: length * (0.5 + Math.random() * 0.3),
                    radius: radius * 0.7,
                    depth: depth + 1,
                    maxDepth: maxDepth,
                    color: color
                });
            }
        }
    }

}

export { Corals };