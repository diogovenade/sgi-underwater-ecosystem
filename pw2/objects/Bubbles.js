import * as THREE from 'three'
import { LODManager } from '../utils/LODManager.js'

export default class Bubbles extends THREE.Group {
    constructor({
        count = 200,
        aquariumTopY,
        aquariumBottomY,
        spread = 2,
        activeCamera
    }) {
        super()

        this.radius = 0.05

        this.count = count
        this.topY = aquariumTopY
        this.bottomY = aquariumBottomY
        this.spread = spread

        this.lodManager = new LODManager([0, 20])
        
        this.camera = activeCamera

        this.bubblesLOD = this.createBubblesLOD()

        this.enabled = true
    }

    createBubblesLOD() {
        const detailed = Bubbles.createBubblesMesh(this.bottomY, this.spread, this.count, this.radius);
        const low = Bubbles.createBubblesMesh(this.bottomY, this.spread, this.count*0.25, this.radius);

        const lod = this.lodManager.createLOD([detailed.group, low.group]);        

        this.add(lod);

        return {
            lod,
            levels: [detailed, low]
        };
    }

    static createBubblesMesh(bottomY, spread, count, radius) {
        const geometry = new THREE.SphereGeometry(radius, 12, 12);

        const material = new THREE.MeshStandardMaterial({
            color: 0xb3d9ff,
            transparent: true,
            opacity: 0.4,
            roughness: 0.1,
            metalness: 0
        });

        const mesh = new THREE.InstancedMesh(geometry, material, count);
        mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);

        const bubbles = [];
        const dummy = new THREE.Object3D();

        for (let i = 0; i < count; i++) {
            // initialize bubble
            const x = THREE.MathUtils.randFloatSpread(spread);
            const y = THREE.MathUtils.randFloat(bottomY, bottomY + 0.5);
            const z = THREE.MathUtils.randFloatSpread(spread);
            const scale = THREE.MathUtils.randFloat(0.5, 1.5);
            const speed = THREE.MathUtils.randFloat(0.05, 0.2);
            const size = radius * scale;

            bubbles[i] = {
                x, z, y,
                speed,
                maxSpeed: speed * (1 / Math.sqrt(size)),
                acceleration: THREE.MathUtils.randFloat(0.02, 0.12),
                popChance: THREE.MathUtils.randFloat(0.05, 0.2),
                swayPhase: Math.random() * Math.PI * 2,
                swaySpeed: THREE.MathUtils.randFloat(0.5, 1),
                swayAmount: THREE.MathUtils.randFloat(0.05, 0.1),
                expired: false,
                size,
                fade: 1.0
            };

            dummy.scale.setScalar(scale);
            dummy.position.set(x, y, z);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
        }

        return { group: new THREE.Group().add(mesh), mesh, bubbles, dummy, count };
    }

    resetBubble(i, {group, mesh, bubbles, dummy, count}) {
        const x = THREE.MathUtils.randFloatSpread(this.spread)
        const y = THREE.MathUtils.randFloat(
            this.bottomY,
            this.bottomY + 0.5
        )
        const z = THREE.MathUtils.randFloatSpread(this.spread)

        const scale = THREE.MathUtils.randFloat(0.5, 1.5)
        const speed = THREE.MathUtils.randFloat(0.05, 0.2) // vertical speed
        const size = this.radius * scale

        bubbles[i] = {
            x, z, // base pos
            y,
            speed,
            maxSpeed: speed * (1/Math.sqrt(size)), // max speed depends on size -> smaller = faster
            acceleration: THREE.MathUtils.randFloat(0.02, 0.12), // vertical acceleration
            popChance: THREE.MathUtils.randFloat(0.05, 0.2),
            swayPhase: Math.random() * Math.PI * 2,
            swaySpeed: THREE.MathUtils.randFloat(0.5, 1),
            swayAmount: THREE.MathUtils.randFloat(0.05, 0.1),
            expired: false,
            size,
            fade: 1.0,
        }

        dummy.position.set(x, y, z)
        dummy.scale.setScalar(scale)
        dummy.updateMatrix()

        mesh.setMatrixAt(i, dummy.matrix)
    }

    update(delta) {
        if (this.enabled) {
            this.bubblesLOD.lod.update(this.camera)
        }

        // update both levels to ensure movement stays kinda coherent
        for (const level of this.bubblesLOD.levels) {
            const { group, mesh, bubbles, dummy, count } = level;

            for (let i = 0; i < count; i++) {
                const bubble = bubbles[i]

                if (bubble.expired) {
                    bubble.fade -= 0.2 * delta

                    if (bubble.fade <= 0) {
                        this.resetBubble(i, level)
                        continue
                    }
                    
                }

                bubble.speed += bubble.acceleration * delta
                bubble.speed = Math.min(bubble.maxSpeed, bubble.speed)
                
                bubble.y += bubble.speed * delta
                bubble.swayPhase += bubble.swaySpeed * delta

                const swayX = Math.sin(bubble.swayPhase) * bubble.swayAmount
                const swayZ = Math.sin(bubble.swayPhase * 1.5) * bubble.swayAmount

                // bubbles are popped rand or when reach top of aquarium
                if (!bubble.expired) {
                    if (Math.random() < bubble.popChance * delta) {
                        bubble.expired = true
                        continue
                    }

                    if (bubble.y + bubble.size * 10 >= this.topY) {
                        bubble.expired = true
                        continue
                    }
                }
                

                // get bubble matrix
                mesh.getMatrixAt(i, dummy.matrix)
                dummy.matrix.decompose(
                    dummy.position,
                    dummy.quaternion,
                    dummy.scale
                )

                dummy.position.x = bubble.x + swayX
                dummy.position.y = bubble.y
                dummy.position.z = bubble.z + swayZ

                // TODO fade color -> make this better
                mesh.setColorAt(
                    i,
                    new THREE.Color(1, 1, 1).multiplyScalar(bubble.fade)
                )

                dummy.updateMatrix()
                mesh.setMatrixAt(i, dummy.matrix)
            }

            // updates color and position
            mesh.instanceMatrix.needsUpdate = true
            mesh.instanceColor.needsUpdate = true

        }        
    }

}
