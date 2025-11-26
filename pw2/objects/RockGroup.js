import * as THREE from 'three';
import { Rock } from './Rock.js';

/**
 * RockGroup class for creating clusters of rocks
 */
class RockGroup extends THREE.Group {
    constructor(options = {}) {
        super();
        
        this.params = {
            numRocks: options.numRocks || 3,
            baseSize: options.baseSize || 0.5,
            rockColor: options.rockColor || 0x808080,
            spread: options.spread || 2,
            renderer: options.renderer || null
        };
        
        this.createRockCluster();

        /*let randomX = Math.random() * (9 + 9 + 1) - 9;
        let randomZ = Math.random() * (9 + 9 + 1) - 9;
        this.position.set(randomX, -5, randomZ);*/
    }
    
    /**
     * Creates a cluster of rocks
     */
    createRockCluster() {
        for (let i = 0; i < this.params.numRocks; i++) {
            const size = this.params.baseSize * (0.5 + Math.random() * 1);
            const rock = new Rock({
                size: size,
                color: this.params.rockColor,
                renderer: this.params.renderer
            });
            
            // Random position within cluster
            rock.position.set(
                (Math.random() - 0.5) * this.params.spread,
                Math.random() * 0.5,
                (Math.random() - 0.5) * this.params.spread
            );
            
            // Random rotation
            rock.rotation.set(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI
            );
            
            this.add(rock);
        }
    }
}

export { RockGroup };