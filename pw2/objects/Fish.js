import * as THREE from 'three';
import { fishSkinVertexShader, fishSkinFragmentShader } from '../shaders/FishShader.js';

class Fish extends THREE.Group {
  constructor(options = {}) {
    super();

    this.color = options.color ?? 0xFF6347;
    this.rand = options.rand ?? 1.5;
    this.numBones = 6;
    this.useShader = options.useShader !== false;

    this.createFish();
  }

  createFish() {
    // Create base curve for fish body shape
    this.baseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(1, 1, 0),
      new THREE.Vector3(0, 3, 0),
      new THREE.Vector3(-1, 1, 0)
    ], true);

    this.divisions = 30;
    this.slices = 10;

    let basePoints = this.baseCurve.getSpacedPoints(this.divisions);
    let planeGeom = new THREE.PlaneGeometry(1, 1, this.divisions, this.slices);
    let pos = planeGeom.attributes.position;

    // Skinning attributes for bone animation
    let skinIndices = [];
    let skinWeights = [];

    let zStart = this.slices * 0.5;
    let v = new THREE.Vector3();

    // Build fish geometry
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
    planeGeom.computeVertexNormals();

    // Create skeleton
    this.bones = [];
    this.skeleton = this.createSkeleton();

    // Create mesh material
    let planeMat;

    // Source: https://mrl.cs.nyu.edu/~perlin/noise/
    const perm = [
      151,160,137,91,90,15,131,13,201,95,96,53,194,233,7,225,140,36,103,30,69,142,8,99,37,240,21,10,23,
      190,6,148,247,120,234,75,0,26,197,62,94,252,219,203,117,35,11,32,57,177,33,
      88,237,149,56,87,174,20,125,136,171,168,68,175,74,165,71,134,139,48,27,166,
      77,146,158,231,83,111,229,122,60,211,133,230,220,105,92,41,55,46,245,40,244,
      102,143,54,65,25,63,161,1,216,80,73,209,76,132,187,208,89,18,169,200,196,
      135,130,116,188,159,86,164,100,109,198,173,186,3,64,52,217,226,250,124,123,
      5,202,38,147,118,126,255,82,85,212,207,206,59,227,47,16,58,17,182,189,28,42,
      223,183,170,213,119,248,152,2,44,154,163,70,221,153,101,155,167,43,172,9,
      129,22,39,253,19,98,108,110,79,113,224,232,178,185,112,104,218,246,97,228,
      251,34,242,193,238,210,144,12,191,179,162,241,81,51,145,235,249,14,239,107,
      49,192,214,31,181,199,106,157,184,84,204,176,115,121,50,45,127,4,150,254,
      138,236,205,93,222,114,67,29,24,72,243,141,128,195,78,66,215,61,156,180
    ];
    
    if (this.useShader) {
      // Create shader material for detailed fish
      planeMat = new THREE.ShaderMaterial({
        vertexShader: fishSkinVertexShader,
        fragmentShader: fishSkinFragmentShader,
        uniforms: {
          skinTone: { value: new THREE.Color(this.color) },
          accentColor: { value: new THREE.Color(this.color).multiplyScalar(0.9) },
          patternScale: { value: 2.0 + Math.random() * 2.0 },
          perm: { value: perm},
        },
        side: THREE.DoubleSide
      });
      
      this.shaderMaterial = planeMat;
    } else {
      planeMat = new THREE.MeshStandardMaterial({
        side: THREE.DoubleSide,
        color: this.color,
      });
    }

    // Create and bind skinned mesh
    let mesh = new THREE.SkinnedMesh(planeGeom, planeMat);
    mesh.add(this.bones[0]);
    mesh.bind(this.skeleton);

    this.mesh = mesh;
    this.add(mesh);
  }

  static createDetailed(options = {}) {
    return new Fish(options);
  }

  static createMedium(options = {}) {
    const params = {
      headLength: 0.6,
      headWidth: 0.5,
      bodyLength: 1.2,
      bodyWidth: 0.4,
      tailLength: 0.8,
      tailWidth: 0.6,
      color: options.color ?? 0xFF6347,
    };

    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const indices = [];
    
    // Calculate key points for the fish (Z-axis points forward)
    const headStart = params.headLength / 3;
    const headEnd = -params.headLength / 3;
    const bodyEnd = headEnd - params.bodyLength;
    const tailEnd = bodyEnd - params.tailLength;
    const headHalfWidth = params.headWidth / 2;

    // Define vertices for the fish
    vertices.push(0, 0, headStart); // Vertex 0: Nose

    // Vertices 1-4: Head back ring
    vertices.push(
      0, headHalfWidth, headEnd,
      -headHalfWidth, 0, headEnd,
      0, -headHalfWidth, headEnd,
      headHalfWidth, 0, headEnd
    );

    vertices.push(0, 0, bodyEnd); // Vertex 5: Body end

    // Tail vertices
    vertices.push(
      0, params.tailWidth / 2, tailEnd,
      0, 0, tailEnd * 4 / 5,
      0, -params.tailWidth / 2, tailEnd
    );

    // Define triangles
    indices.push(
      0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, // Head
      1, 2, 5, 2, 3, 5, 4, 3, 5, 1, 4, 5, // Body
      5, 7, 6, 5, 8, 7 // Tail
    );

    geometry.setIndex(indices);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();

    // Define bones
    const headBone = new THREE.Bone();
    const midBone = new THREE.Bone();
    const tailBone = new THREE.Bone();

    headBone.position.set(0, 0, headStart);
    midBone.position.set(0, 0, headEnd);
    tailBone.position.set(0, 0, tailEnd);

    headBone.add(midBone);
    midBone.add(tailBone);

    const bones = [headBone, midBone, tailBone];

    // Create skin indices + weights
    const skinIndices = [];
    const skinWeights = [];

    for (let i = 0; i < vertices.length / 3; i++) {
      const z = vertices[i * 3 + 2];
      let weights;

      if (z > headEnd) {
        weights = [0, 1, 1.0, 0.0]; // Head region
      } else if (z > tailEnd) {
        weights = [0, 1, 0.5, 0.5]; // Mid region
      } else {
        weights = [1, 2, 0.3, 0.7]; // Tail region
      }

      skinIndices.push(weights[0], weights[1], 0, 0);
      skinWeights.push(weights[2], weights[3], 0, 0);
    }

    geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
    geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      color: params.color,
      side: THREE.DoubleSide,
    });

    const skinnedMesh = new THREE.SkinnedMesh(geometry, material);
    const skeleton = new THREE.Skeleton(bones);
    skinnedMesh.add(headBone);
    skinnedMesh.bind(skeleton);

    return skinnedMesh;
  }

  static createSimple(options = {}) {
    const params = {
      bodyLength: 1.2,
      bodyWidth: 0.4,
      color: options.color ?? 0xFF6347,
    };

    const geometry = new THREE.BoxGeometry(
      params.bodyLength,
      params.bodyWidth,
      params.bodyWidth,
    );
    const material = new THREE.MeshPhongMaterial({
      color: params.color,
      shininess: 30
    });
    return new THREE.Mesh(geometry, material);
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
        // Child bones use relative positions (moving backward along Z)
        bone.position.set(0, 0, -spacing);
        bones[i - 1].add(bone);
      }
    }

    this.bones = bones;
    return new THREE.Skeleton(bones);
  }

  animateSkeleton(time) {
    let frequency = 3;
    let baseAmplitude = 0.15;

    for (let i = 1; i < this.bones.length; i++) {
      let tailFactor = Math.pow(i / (this.bones.length - 1), 2);
      let amplitude = baseAmplitude * (0.2 + tailFactor * 2.5);
      let phase = i * 0.8 * this.rand;
      let angle = Math.sin(time * frequency - phase) * amplitude;

      this.bones[i].rotation.z = angle;
    }
  }
}

export { Fish };