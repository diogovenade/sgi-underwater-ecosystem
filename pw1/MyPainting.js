import * as THREE from 'three';

class MyPainting extends THREE.Object3D {
  constructor(paintingTexture, options = {}) {
    super();

    this.paintingWidth = options.paintingWidth || 2;
    this.paintingHeight = options.paintingHeight || 1.5;
    this.frameThickness = options.frameThickness || 0.1;
    this.frameDepth = options.frameDepth || 0.2;
    this.recessDepth = options.recessDepth || 0.05;  // painting sits inside the frame

    this.frameMaterial = new THREE.MeshPhongMaterial({
      color: options.frameColor || "#5a3e2b",
      specular: "#444",
      shininess: 60
    });

    this.paintingMaterial = new THREE.MeshPhongMaterial({
      map: paintingTexture,
      shininess: 25
    });

    this.buildPainting();
  }

  buildPainting() {
    const totalHeight = this.paintingHeight;

    const fw = this.paintingWidth;
    const fh = totalHeight;
    const t = this.frameThickness;
    const d = this.frameDepth;

    const parts = [];

    // Top and Bottom 
    parts.push(this.makeFrame(fw + 2 * t, t, d, 0, (fh / 2) + (t / 2), 0)); // top
    parts.push(this.makeFrame(fw + 2 * t, t, d, 0, -(fh / 2) - (t / 2), 0)); // bottom

    // Left and Right 
    parts.push(this.makeFrame(t, fh + 2 * t, d, -(fw / 2) - (t / 2), 0, 0)); // left
    parts.push(this.makeFrame(t, fh + 2 * t, d, (fw / 2) + (t / 2), 0, 0)); // right

    parts.forEach(p => this.add(p));

    const paintingGeometry = new THREE.PlaneGeometry(this.paintingWidth, this.paintingHeight);
    const painting = new THREE.Mesh(paintingGeometry, this.paintingMaterial);
    painting.position.z = -(this.frameDepth / 2) + this.recessDepth; // slightly inward
    painting.position.y = 0;

    this.add(painting);

    this.painting = painting;
  }

  // Helper function
  makeFrame(width, height, depth, x, y, z) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const mesh = new THREE.Mesh(geometry, this.frameMaterial);
    mesh.position.set(x, y, z);
    return mesh;
  }

}

export { MyPainting };
