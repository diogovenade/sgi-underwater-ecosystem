import * as THREE from 'three';

/**
 * Rock class for creating individual underwater rocks/stones
 */
class Rock extends THREE.Group {
    constructor(options = {}) {
        super();
        
        this.params = {
            size: options.size || 1,
            color: options.color || 0x0F0800,
            roughness: options.roughness || 0.8,
            segments: options.segments || 8
        };
        
        this.createRock();
    }
    
    /**
     * Creates a rock using deformed sphere geometry
     */
    createRock() {
        const geometry = new THREE.SphereGeometry(
            this.params.size,
            this.params.segments,
            this.params.segments
        );
        
        // Deform the sphere to make it look like a rock
        const positionAttribute = geometry.getAttribute('position');
        const vertex = new THREE.Vector3();
        
        for (let i = 0; i < positionAttribute.count; i++) {
            vertex.fromBufferAttribute(positionAttribute, i);
            
            // Add random deformation
            const deformation = (Math.random() - 0.5) * 0.3;
            vertex.multiplyScalar(1 + deformation);
            
            positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
        }
        
        geometry.computeVertexNormals();
        
        const material = new THREE.MeshPhongMaterial({
            color: this.params.color,
            flatShading: true,
            shininess: 5
        });
        
        const rock = new THREE.Mesh(geometry, material);
        rock.castShadow = true;
        rock.receiveShadow = true;
        
        this.add(rock);
    }
}

export { Rock };