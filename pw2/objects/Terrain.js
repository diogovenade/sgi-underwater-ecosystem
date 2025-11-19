import * as THREE from 'three';

/**
 * Terrain class for creating a segmented ocean floor
 */
class Terrain extends THREE.Group {
    constructor(options = {}) {
        super();
        
        this.params = {
            width: options.width || 30,
            depth: options.depth || 30,
            height: options.height || 12,
            segments: options.segments || 10,
            heightVariation: options.heightVariation || 2,
            sandColor: options.sandColor || 0xC2B280,
            rockColor: options.rockColor || 0x8B7355
        };
        
        this.createTerrain();
    }
    
    createTerrain() {
        const geometry = new THREE.PlaneGeometry(
            this.params.width,
            this.params.depth,
            this.params.segments,
            this.params.segments
        );
        
        // Rotate to be horizontal (floor)
        geometry.rotateX(-Math.PI / 2);

        // Add height variation to vertices
        const positionAttribute = geometry.getAttribute('position');
        const vertex = new THREE.Vector3();
        
        for (let i = 0; i < positionAttribute.count; i++) {
            vertex.fromBufferAttribute(positionAttribute, i);
            
            // Add random height variation
            const height = Math.random() * this.params.heightVariation;
            vertex.y = height - this.params.heightVariation / 2;
            
            positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
        }
        
        // Recompute normals for proper lighting
        geometry.computeVertexNormals();
        
        // Create material with sand-like appearance
        const material = new THREE.MeshPhongMaterial({
            color: this.params.sandColor,
            flatShading: false,
            shininess: 5,
            side: THREE.DoubleSide
        });
        
        this.terrainMesh = new THREE.Mesh(geometry, material);
        this.terrainMesh.receiveShadow = true;
        this.add(this.terrainMesh);
        
        // Position at bottom of scene
        this.position.y = this.params.height;
    }
}

export { Terrain };
