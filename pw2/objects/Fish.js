import * as THREE from 'three';

class Fish extends THREE.Group {
  constructor(properties = {}, boids, mainProperties, boidProperties) {
    super();

    this.keyframes = []

    this.params = {
      headLength: properties.headLength || 0.6,
      headWidth: properties.headWidth || 0.5,
      bodyLength: properties.bodyLength || 1.2,
      bodyWidth: properties.bodyWidth || 0.4,
      tailLength: properties.tailLength || 0.8,
      tailWidth: properties.tailWidth || 0.6,
      bodyColor: properties.bodyColor || 0xFF6347,
    };

    this.boids = boids; // flag
    this.mainProperties = mainProperties;
    this.boidProperties = boidProperties;

    if (boids) {
      this.position.set(
        (Math.random() - 0.5) * mainProperties.worldSize,
        (Math.random() - 0.5) * mainProperties.worldSize * 0.5,
        (Math.random() - 0.5) * mainProperties.worldSize
      );

      this.velocity = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
      this.velocity.setLength(Math.random() * (4 - 2) + 2); // random speed between 2 and 4
      this.acceleration = new THREE.Vector3(0,0,0);
    }



    this.createSkinnedFish();
  }

  createSkinnedFish() {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const indices = []; // Calculate key points for the fish (Z-axis points forward) 
    const headStart = this.params.headLength / 3;
    const headEnd = -this.params.headLength / 3;
    const bodyEnd = headEnd - this.params.bodyLength;
    const tailEnd = bodyEnd - this.params.tailLength;
    const headHalfWidth = this.params.headWidth / 2;
    const bodyHalfWidth = this.params.bodyWidth / 2;


    // Define vertices for the fish 
    // Vertex 0: Nose (front point) 
    vertices.push(0, 0, headStart);

    // Vertices 1-4: Head back ring (where head meets body) 
    vertices.push(0, headHalfWidth, headEnd, // 1 - top 
      -headHalfWidth, 0, headEnd, // 2 - left 
      0, -headHalfWidth, headEnd, // 3 - bottom 
      headHalfWidth, 0, headEnd // 4 - right 
    );

    vertices.push(0, 0, bodyEnd); // 5 - body end center 

    // Tail vertices (starting from bodyEnd point) 
    vertices.push(0, this.params.tailWidth / 2, tailEnd, // 6 - tail top 
      0, 0, tailEnd * 4 / 5, // 7 - tail center 
      0, -this.params.tailWidth / 2, tailEnd // 8 - tail bottom 
    );

    // Define triangles using indices 
    // // HEAD: 4 triangles (nose to head-back ring) 
    indices.push(0, 1, 2, // top-left 
      0, 2, 3, // bottom-left 
      0, 3, 4, // bottom-right 
      0, 4, 1 // top-right 
    );

    // // BODY: 4 triangles (head-back ring to body-end ring) 
    indices.push(1, 2, 5, 2, 3, 5, 4, 3, 5, 1, 4, 5,);

    // // TAIL: 2 triangles (body-end to tail points) 
    indices.push(5, 7, 6, 5, 8, 7);

    geometry.setIndex(indices);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();

    // --- Define bones ---
    const headBone = new THREE.Bone();
    const midBone = new THREE.Bone();
    const tailBone = new THREE.Bone();

    headBone.position.set(0, 0, headStart);
    midBone.position.set(0, 0, headEnd);
    tailBone.position.set(0, 0, tailEnd);

    // Build hierarchy
    headBone.add(midBone);
    midBone.add(tailBone);

    const bones = [headBone, midBone, tailBone];

    // --- Create skin indices + weights ---
    const skinIndices = [];
    const skinWeights = [];

    // For each vertex, assign which bones affect it
    // Each vertex has up to 4 influences, but we’ll use 2
    for (let i = 0; i < vertices.length / 3; i++) {
      const z = vertices[i * 3 + 2];
      let weights;

      if (z > headEnd) {
        // Head region
        weights = [0, 1, 1.0, 0.0];
      } else if (z > tailEnd) {
        // Mid region
        weights = [0, 1, 0.5, 0.5];
      } else {
        // Tail region
        weights = [1, 2, 0.3, 0.7];
      }

      skinIndices.push(weights[0], weights[1], 0, 0);
      skinWeights.push(weights[2], weights[3], 0, 0);
    }

    geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
    geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
    geometry.computeVertexNormals();

    // Material
    const material = new THREE.MeshStandardMaterial({
      color: this.params.bodyColor,
      side: THREE.DoubleSide,
    });

    // Create skinned mesh
    const skinnedMesh = new THREE.SkinnedMesh(geometry, material);

    // Create skeleton
    const skeleton = new THREE.Skeleton(bones);
    skinnedMesh.add(headBone);
    skinnedMesh.bind(skeleton);

    this.skeleton = skeleton;
    this.bones = bones;
    this.skinnedMesh = skinnedMesh;

    this.add(skinnedMesh);
  }

  animateSkeleton(t) {
    const wave = Math.sin(t) * 0.3;
    const wave2 = Math.sin(t + 1.0) * 0.4;

    this.bones[1].rotation.y = wave;
    this.bones[2].rotation.y = wave2;
  };

  addKeyframe(time, position) {
    if (!this.keyframes) this.keyframes = [];
    this.keyframes.push({ time, position: new THREE.Vector3(...position) });
    this.keyframes.sort((a, b) => a.time - b.time);
  }

  animateWithKeyframe(time) {
    if (!this.keyframes || this.keyframes.length < 2) return;

    const duration = this.keyframes[this.keyframes.length - 1].time;
    const t = time % duration;

    let kf1 = this.keyframes[0];
    let kf2 = this.keyframes[this.keyframes.length - 1];

    for (let i = 0; i < this.keyframes.length - 1; i++) {
      const a = this.keyframes[i];
      const b = this.keyframes[i + 1];
      if (t >= a.time && t <= b.time) {
        kf1 = a;
        kf2 = b;
        break;
      }
    }

    // Interpolate between positions
    const localT = (t - kf1.time) / (kf2.time - kf1.time);
    const newPos = new THREE.Vector3().lerpVectors(kf1.position, kf2.position, localT);
    this.position.copy(newPos);

    // Orient the fish in its movement direction
    const direction = new THREE.Vector3().subVectors(kf2.position, kf1.position);
    if (direction.lengthSq() > 0) {
      direction.normalize();
      const targetQuat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        direction
      );
      this.quaternion.slerp(targetQuat, 0.02);
    }
  }

  viewingAngle(other) {
    // direction vector from this fish to the other
    const direction = new THREE.Vector3().subVectors(other, this.position).normalize();
    
    // fish's forward direction (assuming it faces along positive Z-axis)
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(this.quaternion);
    
    // angle between forward direction and direction to other
    const angle = forward.angleTo(direction);
    
    // 135 degrees on each side (270 degrees total)
    const fov = Math.PI * 0.75; // 135 degrees
    
    return angle < fov;
  }

  flock(fishes) {
    //by adding all the forces together, we can simulate all of them at the same time (just like physics in real life)
    let alignment = new THREE.Vector3(0, 0, 0);
    let cohesion = new THREE.Vector3(0, 0, 0);
    let separation = new THREE.Vector3(0, 0, 0);

    let total = 0; //number of boids we've sampled
    //loop through every nearby boid and set your own direction to the average of everyone elses
    for (let other of fishes) {
      let distance = this.position.distanceTo(other.position);

      if (other != this && distance > 0 && distance < this.boidProperties.awareness && this.viewingAngle(other.position)) {
        {
          alignment.add(other.velocity);
          cohesion.add(other.position);
          separation.addScaledVector(this.position.clone().sub(other.position),1/distance);

          total++;
        }
      }
    }
  
    if (total > 0) {
      // the average direction of the neighbors' velocities
      alignment.divideScalar(total);
      alignment.setLength(this.boidProperties.alignment);

      // the average position of neighbors
      cohesion.divideScalar(total);
      // the direction from current position to average
      cohesion.sub(this.position);
      // an acceleration with that direction
      cohesion.setLength(this.boidProperties.cohesion); 

      // and average direction of the repulsion from neighbors
      separation.setLength(this.boidProperties.separation);

      this.acceleration.add(alignment);
      this.acceleration.add(cohesion);
      this.acceleration.add(separation);
    }

    // boundary avoidance
    let boundavoid = new THREE.Vector3(0, 0, 0);

    const limit = this.mainProperties.worldSize - 8;
    if (this.position.x <= -limit) boundavoid.setX(1);
    if (this.position.x >= limit) boundavoid.setX(-1);

    if (this.position.y <= -limit * 0.5) boundavoid.setY(1);
    if (this.position.y >= limit * 0.5) boundavoid.setY(-1);

    if (this.position.z <= -limit) boundavoid.setZ(1);
    if (this.position.z >= limit) boundavoid.setZ(-1);

    boundavoid.setLength(this.boidProperties.maxSpeed);

    this.acceleration.add(boundavoid);

  }

  updateBoid(delta) {
    this.position.addScaledVector(this.velocity, delta); //update reference position
    this.velocity.add(this.acceleration);
    this.velocity.clampLength(2, this.boidProperties.maxSpeed); //clamp the length of the vector so it doesn't get faster than the maxSpeed
    
    this.acceleration.set(0, 0, 0); //reset acceleration
    
    // Orient the fish in its movement direction
    if (this.velocity.lengthSq() > 0) {
      const direction = this.velocity.clone().normalize();
      const targetQuat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        direction
      );
      this.quaternion.slerp(targetQuat, 0.1);
    }
  }
}

export { Fish };
