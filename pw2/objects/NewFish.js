import * as THREE from 'three';

class BetterFish extends THREE.Group {
  constructor(options = {}) {
    super();

    this.color = options.color;
    this.rand = options.rand;

    this.keyframes = []
    this.numBones = 6; 

    this.createFish()

  }

  createFish() {
    this.baseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(1, 1, 0),
      new THREE.Vector3(0, 3, 0),
      new THREE.Vector3(-1, 1, 0)
    ], true)

    this.divisions = 30
    this.slices = 10

    let basePoints = this.baseCurve.getSpacedPoints(this.divisions)

    let planeGeom = new THREE.PlaneGeometry(1, 1, this.divisions, this.slices)
    let pos = planeGeom.attributes.position

    let maxY = -Infinity

    // Add skinning attributes
    let skinIndices = [];
    let skinWeights = [];

    let zStart = this.slices * 0.5;
    let v = new THREE.Vector3();

    for (let i = 0; i <= this.slices; i++) {
      let z = zStart - i;
      let shift = Math.sin(1.3 * Math.PI * (i / this.slices));
      let scale = 0.2 + shift * 0.8 * this.rand;
      let yShift = (1 - shift) * 0.9 * this.rand;

      for (let j = 0; j <= this.divisions; j++) {
        let baseVect = basePoints[j];
        v.copy(baseVect).multiplyScalar(scale);
        v.y += yShift;
        let idx = ((this.divisions + 1) * i) + j;


        pos.setXYZ(idx, v.x, v.y, z);

        if (v.y > maxY) {
          maxY = v.y;
        }

        // Calculate bone influences for this vertex
        let normalizedZ = i / this.slices;
        let boneFloat = normalizedZ * (this.numBones - 1);
        let bone1 = Math.floor(boneFloat);
        let bone2 = Math.min(bone1 + 1, this.numBones - 1);
        let weight2 = boneFloat - bone1;
        let weight1 = 1 - weight2;

        skinIndices.push(bone1, bone2, 0, 0);
        skinWeights.push(weight1, weight2, 0, 0);
      }
    }

    planeGeom.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
    planeGeom.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));

    // Center fish around z-axis
    // planeGeom.center();

    planeGeom.computeVertexNormals();

    // Create bones
    this.bones = [];
    this.skeleton = this.createSkeleton();

    let planeMat = new THREE.MeshStandardMaterial({
      // wireframe: true,
      side: THREE.DoubleSide,
      color: this.color,
    });

    let mesh = new THREE.SkinnedMesh(planeGeom, planeMat);
    mesh.add(this.bones[0]);
    mesh.bind(this.skeleton);

    this.mesh = mesh;
    this.add(mesh);
  }


  createSkeleton() {
    let bones = [];
    let spacing = this.slices / (this.numBones - 1);

    for (let i = 0; i < this.numBones; i++) {
      let bone = new THREE.Bone();
      bones.push(bone);

      if (i === 0) {
        // Root bone at head (absolute position)
        bone.position.set(0, 0, this.slices * 0.5);
      } else {
        // Child bones use RELATIVE positions (moving backward along Z)
        bone.position.set(0, 0, -spacing);
        bones[i - 1].add(bone);
      }
    }

    this.bones = bones;
    return new THREE.Skeleton(bones);
  }

  animateSkeleton(time) {
    let frequency = 3;           // speed
    let baseAmplitude = 0.15;    // swing amp

    for (let i = 1; i < this.bones.length; i++) {
      // Increase amplitude towards the tail (exponential growth)
      let tailFactor = Math.pow(i / (this.bones.length - 1), 2);
      let amplitude = baseAmplitude * (0.2 + tailFactor * 2.5);

      let phase = i * 0.8 * this.rand; // rand => more real
      let angle = Math.sin(time * frequency - phase) * amplitude;

      this.bones[i].rotation.z = angle;
    }
  }
}

export { BetterFish };