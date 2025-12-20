import * as THREE from 'three';

/**
 * MarineSnow - Particle system for slow-falling organic particles
 */
class MarineSnow extends THREE.Points {
    constructor(particleCount, spawnRegion, seabedY) {
        super();
        
        this.particleCount = particleCount;
        this.spawnRegion = spawnRegion;
        this.seabedY = seabedY;
        
        this.createParticles();
    }
    
    createParticles() {
        const geometry = new THREE.BufferGeometry(); // efficient for particles
        
        const positions = new Float32Array(this.particleCount * 3);
        const velocities = new Float32Array(this.particleCount * 3);
        const sizes = new Float32Array(this.particleCount);
        
        for (let i = 0; i < this.particleCount; i++) {
            const index = i * 3;
            
            positions[index] = (Math.random() - 0.5) * this.spawnRegion.x;
            positions[index + 1] = (Math.random() - 0.5) * this.spawnRegion.y;
            positions[index + 2] = (Math.random() - 0.5) * this.spawnRegion.z;
            
            // x and z speeds for horizontal meandering
            velocities[index] = (Math.random() - 0.5) * 0.1;
            velocities[index + 1] = -0.2 - Math.random() * 0.3;
            velocities[index + 2] = (Math.random() - 0.5) * 0.1;
            
            sizes[i] = 0.02 + Math.random() * 0.05;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        this.velocities = velocities;
        
        const material = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.05,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending // to make overlapping particles look brighter
        });
        
        this.geometry = geometry;
        this.material = material;
    }
    
    update(delta) {
        const positions = this.geometry.getAttribute('position');
        const velocities = this.velocities;

        const halfX = this.spawnRegion.x / 2;
        const halfY = this.spawnRegion.y / 2;
        const halfZ = this.spawnRegion.z / 2;

        for (let i = 0; i < this.particleCount; i++) {
            const index = i * 3;

            positions.array[index] += velocities[index] * delta;
            positions.array[index + 1] += velocities[index + 1] * delta;
            positions.array[index + 2] += velocities[index + 2] * delta;

            // horizontal meandering
            velocities[index] += (Math.random() - 0.5) * 0.05;
            velocities[index] = Math.max(-0.15, Math.min(0.15, velocities[index]));
            velocities[index + 2] += (Math.random() - 0.5) * 0.05;
            velocities[index + 2] = Math.max(-0.15, Math.min(0.15, velocities[index + 2]));

            // recycle particles if out of bounds
            const x = positions.array[index];
            const y = positions.array[index + 1];
            const z = positions.array[index + 2];

            if (
                y < this.seabedY ||
                x < -halfX || x > halfX ||
                z < -halfZ || z > halfZ
            ) {
                positions.array[index] = (Math.random() - 0.5) * this.spawnRegion.x;
                positions.array[index + 1] = halfY;
                positions.array[index + 2] = (Math.random() - 0.5) * this.spawnRegion.z;

                velocities[index] = (Math.random() - 0.5) * 0.1;
                velocities[index + 1] = -0.2 - Math.random() * 0.3;
                velocities[index + 2] = (Math.random() - 0.5) * 0.1;
            }
        }
        positions.needsUpdate = true;
    }
}

export { MarineSnow };
