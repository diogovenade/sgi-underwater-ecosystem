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
    }
    
    update(delta) {
    }
}

export { MarineSnow };
