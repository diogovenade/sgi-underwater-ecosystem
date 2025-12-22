import * as THREE from 'three'

export default class Bubbles extends THREE.Group {
    constructor({
        count = 200,
        aquariumTopY,
        aquariumBottomY,
        spread = 2
    }) {
        super()

        this.count = count
        this.topY = aquariumTopY
        this.bottomY = aquariumBottomY
        this.spread = spread

        this.bubbles = []
        this.dummy = new THREE.Object3D()

        this.createBubbles()
    }

    createBubbles() {
        this.radius = 0.05
        const geometry = new THREE.SphereGeometry(this.radius, 12, 12)

        const material = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.40,
            roughness: 0.1,
            metalness: 0,
        })

        this.mesh = new THREE.InstancedMesh(
            geometry,
            material,
            this.count
        )

        this.mesh.instanceColor = new THREE.InstancedBufferAttribute(
            new Float32Array(this.count * 3),
            3
        )

        for (let i = 0; i < this.count; i++) {
            this.resetBubble(i)
        }

        this.add(this.mesh)
    }

    resetBubble(i) {
        const x = THREE.MathUtils.randFloatSpread(this.spread)
        const y = THREE.MathUtils.randFloat(
            this.bottomY,
            this.bottomY + 0.5
        )
        const z = THREE.MathUtils.randFloatSpread(this.spread)

        const scale = THREE.MathUtils.randFloat(0.5, 1.5)
        const speed = THREE.MathUtils.randFloat(0.05, 0.2) // vertical speed
        const size = this.radius * scale

        this.bubbles[i] = {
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

        this.dummy.position.set(x, y, z)
        this.dummy.scale.setScalar(scale)
        this.dummy.updateMatrix()

        this.mesh.setMatrixAt(i, this.dummy.matrix)
    }

    update(delta) {
        for (let i = 0; i < this.count; i++) {
            const bubble = this.bubbles[i]

            if (bubble.expired) {
                bubble.fade -= 0.5 * delta
                if (bubble.fade <= 0) {
                    this.resetBubble(i)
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

                if (bubble.y + bubble.size * 5 >= this.topY) {
                    bubble.expired = true
                    continue
                }
            }
            

            // get bubble matrix
            this.mesh.getMatrixAt(i, this.dummy.matrix)
            this.dummy.matrix.decompose(
                this.dummy.position,
                this.dummy.quaternion,
                this.dummy.scale
            )

            this.dummy.position.x = bubble.x + swayX
            this.dummy.position.y = bubble.y
            this.dummy.position.z = bubble.z + swayZ
            // this.dummy.scale.setScalar(bubble.fade)
            this.mesh.setColorAt(
                i,
                new THREE.Color(1, 1, 1).multiplyScalar(bubble.fade)
            )

            this.dummy.updateMatrix()
            this.mesh.setMatrixAt(i, this.dummy.matrix)



        }

        this.mesh.instanceMatrix.needsUpdate = true
        this.mesh.instanceColor.needsUpdate = true
    }

}
