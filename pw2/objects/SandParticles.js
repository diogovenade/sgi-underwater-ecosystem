import * as THREE from 'three'

export default class SandParticles extends THREE.Points {
    constructor(bottomY) {
        super()
        this.gravity = -2.5
        this.clouds = []
        this.bottomY = bottomY
    }

    randomHemisphereDirection(normal) {
        // normal currently not used
        // +multipliers = +hemisphere
       const dir = new THREE.Vector3(
            THREE.MathUtils.randFloatSpread(0.5), 
            THREE.MathUtils.randFloat(0.8, 1.0),  
            THREE.MathUtils.randFloatSpread(0.5)  
        ).normalize()

        // const q = new THREE.Quaternion()
        // q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal)
        // dir.applyQuaternion(q)

        return dir
    }

    addSandCloud(position, normal = new THREE.Vector3(0, 1, 0)) {
        const count = 300
        const positions = new Float32Array(count * 3)
        const colors = new Float32Array(count * 3)
        
        const baseColor = new THREE.Color(0xc2b280)
        const particles = []

        for (let i = 0; i < count; i++) {
            const dir = this.randomHemisphereDirection(normal)
            const speed = THREE.MathUtils.randFloat(1.5, 4)
            const velocity = dir.multiplyScalar(speed)
            
            // slight x/z spread
            velocity.x += THREE.MathUtils.randFloatSpread(0.8)
            velocity.z += THREE.MathUtils.randFloatSpread(0.8)

            particles.push({
                pos: position.clone(),
                vel: velocity,
                age: 0,
                lifetime: THREE.MathUtils.randFloat(1, 3)
            })

            positions[i * 3] = position.x
            positions[i * 3 + 1] = position.y
            positions[i * 3 + 2] = position.z

            colors[i * 3] = baseColor.r
            colors[i * 3 + 1] = baseColor.g
            colors[i * 3 + 2] = baseColor.b
        }

        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

        const material = new THREE.PointsMaterial({
            size: 0.035,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true // size attenuated by camera depth
        })

        const points = new THREE.Points(geometry, material)
        this.add(points)

        this.clouds.push({
            points,
            particles,
            alive: true
        })
    }

    removeSandCloud(index) {
        const cloud = this.clouds[index]
        if (!cloud) return

        this.remove(cloud.points)
        cloud.points.geometry.dispose()
        cloud.points.material.dispose()
        this.clouds.splice(index, 1)
    }

    update(delta) {
        for (let c = this.clouds.length - 1; c >= 0; c--) {
            const cloud = this.clouds[c]
            const positions = cloud.points.geometry.attributes.position.array
            const colors = cloud.points.geometry.attributes.color.array
            let stillAlive = false

            for (let i = 0; i < cloud.particles.length; i++) {
                const p = cloud.particles[i]

                if (p.age < p.lifetime && p.pos.y > this.bottomY) {
                    stillAlive = true
                    p.age += delta

                    p.vel.y += this.gravity * delta
                    p.pos.addScaledVector(p.vel, delta)

                    // Update Buffer Data
                    positions[i * 3] = p.pos.x
                    positions[i * 3 + 1] = p.pos.y
                    positions[i * 3 + 2] = p.pos.z

                    // darken color as it ages
                    const fade = 1 - (p.age / p.lifetime)

                    // multipliers are based on the color #c2b280
                    colors[i * 3] =      0.76 * fade 
                    colors[i * 3 + 1] =  0.70 * fade
                    colors[i * 3 + 2] =  0.50 * fade
                } else {
                    // move particles away -> to be removed
                    positions[i * 3 + 1] = -1000 
                }
            }

            cloud.points.geometry.attributes.position.needsUpdate = true
            cloud.points.geometry.attributes.color.needsUpdate = true

            if (!stillAlive) {
                this.removeSandCloud(c)
            }
        }
    }
}