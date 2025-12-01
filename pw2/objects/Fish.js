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
    
    if (this.useShader) {
      // Create shader material for detailed fish
      planeMat = new THREE.ShaderMaterial({
        vertexShader: fishSkinVertexShader,
        fragmentShader: fishSkinFragmentShader,
        uniforms: {
          skinTone: { value: new THREE.Color(this.color) },
          accentColor: { value: new THREE.Color(this.color).multiplyScalar(0.7) },
          timeOffset: { value: Math.random() * 100 },
          patternScale: { value: 2.0 + Math.random() * 2.0 },
          patternStrength: { value: 0.4 + Math.random() * 0.3 },
          shimmerIntensity: { value: 0.5 + Math.random() * 0.5 }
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

    // Update shader time if using shader
    if (this.shaderMaterial && this.shaderMaterial.uniforms) {
      this.shaderMaterial.uniforms.timeOffset.value = time;
    }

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