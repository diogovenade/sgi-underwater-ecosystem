import * as THREE from 'three';

class Fish extends THREE.Group {
    constructor(options = {}) {
        super();
        
        // Default parameters with customizable options
        this.params = {
            headLength: options.headLength || 0.6,
            headWidth: options.headWidth || 0.5,
            bodyLength: options.bodyLength || 1.2,
            bodyWidth: options.bodyWidth || 0.4,
            tailLength: options.tailLength || 0.8,
            tailWidth: options.tailWidth || 0.6,
            dorsalFinHeight: options.dorsalFinHeight || 0.3,
            bellyFinLength: options.bellyFinLength || 0.2,
            bodyColor: options.bodyColor || 0xFF6347,
            finColor: options.finColor || 0xFF4500
        };
        
        this.createFishParts();
    }
    
    createFishParts() {
        // Create main fish body as a single mesh with all triangles
        this.fishMesh = this.createFishMesh();
        this.add(this.fishMesh);
    }
    
    createFishMesh() {
        const geometry = new THREE.BufferGeometry();
        const vertices = [];
        const indices = [];
        
        // Calculate key points for the fish (Z-axis points forward)
        const headStart = this.params.headLength / 3;
        const headEnd = -this.params.headLength / 3;
        const bodyEnd = headEnd - this.params.bodyLength;
        const tailEnd = bodyEnd - this.params.tailLength;
        
        const headHalfWidth = this.params.headWidth / 2;
        //const bodyHalfWidth = this.params.bodyWidth / 2;
        
        // Define vertices for the fish
        // Vertex 0: Nose (front point)
        vertices.push(0, 0, headStart);
        
        // Vertices 1-4: Head back ring (where head meets body)
        vertices.push(
            0, headHalfWidth, headEnd,      // 1 - top
            -headHalfWidth, 0, headEnd,     // 2 - left
            0, -headHalfWidth, headEnd,     // 3 - bottom
            headHalfWidth, 0, headEnd       // 4 - right
        );
        
        vertices.push(0, 0, bodyEnd);       // 5 - body end center
        
        // Tail vertices (starting from bodyEnd point)
        vertices.push(
            0, this.params.tailWidth / 2, tailEnd,   // 6 - tail top
            0, 0, tailEnd * 4 / 5,                           // 7 - tail center
            0, -this.params.tailWidth / 2, tailEnd   // 8 - tail bottom
        );
        
        // Define triangles using indices
        
        // HEAD: 4 triangles (nose to head-back ring)
        indices.push(
            0, 1, 2,  // top-left
            0, 2, 3,  // bottom-left
            0, 3, 4,  // bottom-right
            0, 4, 1   // top-right
        );
        
        // BODY: 4 triangles (head-back ring to body-end ring)
        indices.push(
            1, 2, 5,  
            2, 3, 5, 
            4, 3, 5, 
            1, 4, 5, 
        );
        
        // TAIL: 2 triangles (body-end to tail points)
        indices.push(
            5, 7, 6,
            5, 8, 7
        );
        
        geometry.setIndex(indices);
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.computeVertexNormals();
        
        const material = new THREE.MeshPhongMaterial({ 
            color: this.params.bodyColor,
            shininess: 30,
            side: THREE.DoubleSide
        });
        
        return new THREE.Mesh(geometry, material);
    }
    
    createDorsalFin() {
        const geometry = new THREE.BufferGeometry();
        const vertices = [];
        const indices = [];
        
        // Dorsal fin vertices (triangular fin on top)
        const finBaseY = this.params.headWidth / 2;
        const finTipY = finBaseY + this.params.dorsalFinHeight;
        const finStartZ = this.params.headLength / 4;
        const finEndZ = -this.params.headLength / 4;
        
        vertices.push(
            0, finBaseY, finStartZ,     // Front base
            0, finBaseY, finEndZ,       // Back base
            0, finTipY, (finStartZ + finEndZ) / 2  // Tip
        );
        
        indices.push(0, 1, 2);
        
        geometry.setIndex(indices);
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.computeVertexNormals();
        
        const material = new THREE.MeshPhongMaterial({ 
            color: this.params.finColor,
            shininess: 30,
            side: THREE.DoubleSide
        });
        
        const dorsalFin = new THREE.Mesh(geometry, material);
        dorsalFin.name = 'dorsalFin';
        return dorsalFin;
    }
    
    createBellyFin(isLeft) {
        const geometry = new THREE.BufferGeometry();
        const vertices = [];
        const indices = [];
        
        // Belly fin vertices
        const side = isLeft ? -1 : 1;
        const finBaseX = side * this.params.headWidth / 3;
        const finTipX = side * (this.params.headWidth / 3 + this.params.bellyFinLength);
        const finY = -this.params.headWidth / 4;
        const finZ = this.params.headLength / 6;
        
        vertices.push(
            finBaseX, finY, finZ,                               // Base near body
            finTipX, finY, finZ + this.params.bellyFinLength,   // Tip front
            finTipX, finY, finZ - this.params.bellyFinLength    // Tip back
        );
        
        indices.push(0, 1, 2);
        
        geometry.setIndex(indices);
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.computeVertexNormals();
        
        const material = new THREE.MeshPhongMaterial({ 
            color: this.params.finColor,
            shininess: 30,
            side: THREE.DoubleSide
        });
        
        const bellyFin = new THREE.Mesh(geometry, material);
        bellyFin.name = isLeft ? 'leftBellyFin' : 'rightBellyFin';
        return bellyFin;
    }
    
    // Animation methods for fins
    animateFins(time) {
        const finSpeed = 3.0;
        const finAmplitude = 0.2;
        
        // Animate dorsal fin
        if (this.dorsalFin) {
            this.dorsalFin.rotation.z = Math.sin(time * finSpeed) * finAmplitude;
        }
        
        // Animate belly fins
        if (this.leftBellyFin) {
            this.leftBellyFin.rotation.y = Math.sin(time * finSpeed + Math.PI) * finAmplitude;
        }
        
        if (this.rightBellyFin) {
            this.rightBellyFin.rotation.y = Math.sin(time * finSpeed) * finAmplitude;
        }
        
        // Animate the tail part of the main mesh (we can add tail animation later)
        if (this.fishMesh) {
            // Subtle body movement
            this.fishMesh.rotation.y = Math.sin(time * finSpeed * 0.5) * 0.1;
        }
    }
}

export { Fish };