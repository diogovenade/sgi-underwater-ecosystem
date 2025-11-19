import * as THREE from 'three';

/**
 * Implements flocking behavior (alignment, cohesion, separation)
 */
class BoidBehavior {
  constructor(worldSize, properties = {}) {
    this.worldSize = worldSize;
    
    this.properties = {
      cohesion: properties.cohesion ?? 2,
      separation: properties.separation ?? 2.2,
      alignment: properties.alignment ?? 2,
      maxSpeed: properties.maxSpeed ?? 5,
      awareness: properties.awareness ?? 4,
      dangerAwareness: properties.dangerAwareness ?? 8,
      dangerAvoidance: properties.dangerAvoidance ?? 10,
      ...properties
    };

    this.velocity = new THREE.Vector3(
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      Math.random() * 2 - 1
    );
    this.velocity.setLength(Math.random() * (4 - 2) + 2);
    this.acceleration = new THREE.Vector3(0, 0, 0);
  }

  /**
   * Check if another boid is within viewing angle (270 degrees FOV)
   */
  viewingAngle(position, quaternion, otherPosition) {
    const direction = new THREE.Vector3()
      .subVectors(otherPosition, position)
      .normalize();
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(quaternion);
    const angle = forward.angleTo(direction);

    const fov = Math.PI * 0.75; // 135 degrees on each side (270 degrees total)

    return angle < fov;
  }

  /**
   * Calculate flocking forces (alignment, cohesion, separation)
   * @param {THREE.Vector3} currentPosition - Current position
   * @param {THREE.Quaternion} currentQuaternion - Current rotation
   * @param {Array} nearbyBoids - Pre-filtered nearby boids (BVH accelerated)
   */
  calculateFlockingForces(currentPosition, currentQuaternion, nearbyBoids) {
    let alignment = new THREE.Vector3(0, 0, 0);
    let cohesion = new THREE.Vector3(0, 0, 0);
    let separation = new THREE.Vector3(0, 0, 0);

    let total = 0;

    // nearbyBoids are already pre-filtered by BVH proximity query
    for (let other of nearbyBoids) {
      if (!other.boidBehavior) continue; 
      
      let distance = currentPosition.distanceTo(other.position);

      // Still check viewing angle and exact distance
      if (
        other.boidBehavior !== this &&
        distance > 0 &&
        distance < this.properties.awareness &&
        this.viewingAngle(currentPosition, currentQuaternion, other.position)
      ) {
        alignment.add(other.boidBehavior.velocity);
        cohesion.add(other.position);
        separation.addScaledVector(
          currentPosition.clone().sub(other.position),
          1 / distance
        );

        total++;
      }
    }

    if (total > 0) {
      // Average direction of neighbors' velocities
      alignment.divideScalar(total);
      alignment.setLength(this.properties.alignment);

      // Average position of neighbors
      cohesion.divideScalar(total);
      cohesion.sub(currentPosition);
      cohesion.setLength(this.properties.cohesion);

      // Average direction of repulsion from neighbors
      separation.setLength(this.properties.separation);

      this.acceleration.add(alignment);
      this.acceleration.add(cohesion);
      this.acceleration.add(separation);
    }
  }

  /**
   * Calculate dangerous entity avoidance forces
   * @param {THREE.Vector3} position - Current position
   * @param {Array} nearbyDangers - Pre-filtered nearby dangerous entities (BVH accelerated)
   */
  calculateDangerAvoidance(position, nearbyDangers) {
    let avoidance = new THREE.Vector3(0, 0, 0);
    
    // nearbyDangers are already pre-filtered by BVH proximity query
    for (let danger of nearbyDangers) {
      if (!danger) continue;
      
      const dangerPosition = new THREE.Vector3();
      danger.getWorldPosition(dangerPosition);
      
      const distance = position.distanceTo(dangerPosition);
      
      // Double-check within danger awareness range
      if (distance < this.properties.dangerAwareness) {
        const awayDirection = position.clone().sub(dangerPosition);
        
        const forceMagnitude = this.properties.dangerAvoidance * 
                              (1 / (distance * distance + 0.1));
        
        awayDirection.normalize().multiplyScalar(forceMagnitude);
        avoidance.add(awayDirection);
      }
    }
    
    this.acceleration.add(avoidance);
  }

  /**
   * Calculate boundary avoidance forces
   */
  calculateBoundaryForces(position) {
    let boundavoid = new THREE.Vector3(0, 0, 0);
    const limit = this.worldSize - 4;

    if (position.x <= -limit) boundavoid.setX(1);
    if (position.x >= limit) boundavoid.setX(-1);

    if (position.y <= -limit * 0.5) boundavoid.setY(1);
    if (position.y >= limit * 0.5) boundavoid.setY(-1);

    if (position.z <= -limit) boundavoid.setZ(1);
    if (position.z >= limit) boundavoid.setZ(-1);

    boundavoid.setLength(this.properties.maxSpeed);
    this.acceleration.add(boundavoid);
  }

  /**
   * Update boid position and orientation based on accumulated forces
   */
  update(delta, position, quaternion) {
    // Update position
    position.addScaledVector(this.velocity, delta);
    
    // Update velocity
    this.velocity.add(this.acceleration);
    this.velocity.clampLength(2, this.properties.maxSpeed);

    // Reset acceleration
    this.acceleration.set(0, 0, 0);

    // Orient in movement direction
    if (this.velocity.lengthSq() > 0) {
      const direction = this.velocity.clone().normalize();
      const targetQuat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        direction
      );
      quaternion.slerp(targetQuat, 0.1);
    }
  }

  /**
   * Update boid properties
   */
  updateProperties(properties) {
    Object.assign(this.properties, properties);
  }
}

export { BoidBehavior };
