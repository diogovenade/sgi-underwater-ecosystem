import * as THREE from 'three';

class Corals extends THREE.Object3D {

    constructor(contents) {
        super();
        this.contents = contents;
        this.createCorals();
        this.position.y += 0.8;
    }

    /**
     * Creates coral decorations with various types
     */
    createCorals() {
        // Create different coral types scattered around
        for (let i = 0; i < 5; i++) {
            const coralCluster = this.createCoralCluster();
            coralCluster.position.set(
                (Math.random() - 0.5) * 16,
                -5.5,
                (Math.random() - 0.5) * 16
            );
            coralCluster.rotation.y = Math.random() * Math.PI * 2;
            this.add(coralCluster);
        }
        
        // Add some pillar corals
        for (let i = 0; i < 4; i++) {
            const pillarCoral = this.createPillarCoral();
            pillarCoral.position.set(
                (Math.random() - 0.5) * 15,
                -5.5,
                (Math.random() - 0.5) * 15
            );
            this.add(pillarCoral);
        }
    }
    
    /**
     * Creates a branching coral cluster
     */
    createCoralCluster() {
        const cluster = new THREE.Group();
        const colors = [0xFF6B6B, 0xFF8E8E, 0xFFB6B6, 0xFFA0A0, 0xFF7F7F];
        const baseColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Create multiple branches
        const numBranches = 3 + Math.floor(Math.random() * 4);
        for (let i = 0; i < numBranches; i++) {
            const branch = this.createCoralBranch(baseColor);
            const angle = (i / numBranches) * Math.PI * 2;
            const radius = 0.2 + Math.random() * 0.3;
            
            branch.position.set(
                Math.cos(angle) * radius,
                0,
                Math.sin(angle) * radius
            );
            branch.rotation.z = (Math.random() - 0.5) * 0.5;
            cluster.add(branch);
        }
        
        return cluster;
    }
    
    /**
     * Creates a single coral branch
     */
    createCoralBranch(color) {
        const branch = new THREE.Group();
        const segments = 2 + Math.floor(Math.random() * 3);
        
        for (let i = 0; i < segments; i++) {
            const scale = 1 - (i * 0.2);
            const height = 0.3 + Math.random() * 0.2;
            
            const geometry = new THREE.CylinderGeometry(
                0.08 * scale,
                0.12 * scale,
                height,
                6
            );
            
            const material = new THREE.MeshPhongMaterial({
                color: color,
                shininess: 10,
                flatShading: true
            });
            
            const segment = new THREE.Mesh(geometry, material);
            segment.position.y = i * height * 0.8;
            
            // Add slight randomness
            if (i > 0) {
                segment.position.x = (Math.random() - 0.5) * 0.1;
                segment.position.z = (Math.random() - 0.5) * 0.1;
            }
            
            branch.add(segment);
        }
        
        return branch;
    }
    
    /**
     * Creates a pillar/tube coral
     */
    createPillarCoral() {
        const colors = [0xCC6699, 0xFF99CC, 0xDD77AA, 0xEE88BB];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        const height = 0.8 + Math.random() * 0.8;
        const radius = 0.15 + Math.random() * 0.1;
        
        const geometry = new THREE.CylinderGeometry(
            radius * 0.9,
            radius,
            height,
            8
        );
        
        const material = new THREE.MeshPhongMaterial({
            color: color,
            shininess: 20,
            flatShading: true
        });
        
        const coral = new THREE.Mesh(geometry, material);
        coral.position.y = height / 2;
        
        return coral;
    }

}

export { Corals };