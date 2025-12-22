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
        const geometry = new THREE.SphereGeometry(0.05, 12, 12)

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

        this.bubbles[i] = {
            y,
            baseX: x,
            speed: THREE.MathUtils.randFloat(0.05, 0.2),
            popChance: THREE.MathUtils.randFloat(0.05, 0.2),
            swayPhase: Math.random() * Math.PI * 2,
            swaySpeed: THREE.MathUtils.randFloat(0.5, 1),
            swayAmount: THREE.MathUtils.randFloat(0.05, 0.1)
        }

        this.dummy.position.set(x, y, z)
        this.dummy.scale.setScalar(scale)
        this.dummy.updateMatrix()

        this.mesh.setMatrixAt(i, this.dummy.matrix)
    }

    update(delta) {
        for (let i = 0; i < this.count; i++) {
            const bubble = this.bubbles[i]

            bubble.y += bubble.speed * delta
            bubble.swayPhase += bubble.swaySpeed * delta

            const swayX = Math.sin(bubble.swayPhase) * bubble.swayAmount

            // bubbles are popped rand or when reach top of aquarium
            if (Math.random() < bubble.popChance * delta) {
                this.resetBubble(i)
                continue
            }

            if (bubble.y >= this.topY) {
                this.resetBubble(i)
                continue
            }

            // update instance transform
            this.mesh.getMatrixAt(i, this.dummy.matrix)
            this.dummy.matrix.decompose(
                this.dummy.position,
                this.dummy.quaternion,
                this.dummy.scale
            )

            this.dummy.position.x = bubble.baseX + swayX
            this.dummy.position.y = bubble.y

            this.dummy.updateMatrix()
            this.mesh.setMatrixAt(i, this.dummy.matrix)
        }

        this.mesh.instanceMatrix.needsUpdate = true
    }

}
