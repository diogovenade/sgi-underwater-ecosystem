// KeyframeAnimator.js
import * as THREE from 'three';

class KeyframeAnimator {
  constructor(object, keyframes = []) {
    this.object = object;
    this.keyframes = keyframes; // Array of {position, time, lookAt (optional)}
    this.currentKeyframe = 0;
    this.animationTime = 0;
    this.isAnimating = false;
    this.loop = true;
    this.speed = 1.0;
    this.startTime = 0;

  }

  // Set keyframes: [{position: Vector3, time: number, lookAt: Vector3 (optional)}, ...]
  setKeyframes(keyframes) {
    this.keyframes = keyframes;
    this.currentKeyframe = 0;
    this.animationTime = 0;
  }

  // Generate a random path underwater
  static generateRandomPath(numPoints = 10, bounds = { x: 50, y: 30, z: 50 }, duration = 20) {
    const keyframes = [];
    let time = 0;

    for (let i = 0; i < numPoints; i++) {
      const position = new THREE.Vector3(
        (Math.random() - 0.5) * bounds.x,
        (Math.random() - 0.5) * bounds.y,
        (Math.random() - 0.5) * bounds.z
      );

      time += duration / numPoints;
      keyframes.push({ position, time });
    }

    return keyframes;
  }

  // Generate a circular path
  static generateCircularPath(radius = 10, height = 0, numPoints = 20, duration = 30) {
    const keyframes = [];
    let time = 0;

    for (let i = 0; i <= numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const position = new THREE.Vector3(
        Math.cos(angle) * radius,
        height + Math.sin(angle * 2) * 2, // Add some vertical variation
        Math.sin(angle) * radius
      );

      time += duration / numPoints;
      keyframes.push({ position, time });
    }
    
    return keyframes;
  }

  // Generate a sine wave path
  static generateWavePath(length = 50, amplitude = 10, frequency = 2, numPoints = 30, duration = 25) {
    const keyframes = [];
    let time = 0;

    for (let i = 0; i < numPoints; i++) {
      const t = i / (numPoints - 1);
      const z = (t - 0.5) * length;
      const x = Math.sin(t * Math.PI * frequency) * amplitude;
      const y = Math.cos(t * Math.PI * frequency * 0.5) * (amplitude * 0.3);

      const position = new THREE.Vector3(x, y, z);
      time += duration / numPoints;
      keyframes.push({ position, time });
    }

    return keyframes;
  }

  // Generate similar paths (for schooling behavior)
  static generateSimilarPath(basePath, offset = new THREE.Vector3(), variance = 2) {
    return basePath.map(kf => {
      const randomOffset = new THREE.Vector3(
        (Math.random() - 0.5) * variance,
        (Math.random() - 0.5) * variance,
        (Math.random() - 0.5) * variance
      );

      return {
        position: kf.position.clone().add(offset).add(randomOffset),
        time: kf.time
      };
    });
  }

  start() {
    this.isAnimating = true;
    this.animationTime = 0;
    this.currentKeyframe = 0;
    this.startTime = 0
  }

  stop() {
    this.isAnimating = false;
  }

  resume() {
    this.isAnimating = true;
  }

  update(absoluteTime) {
    if (!this.isAnimating || this.keyframes.length < 2) return;

    // Initialize start time on first update
    // if (this.startTime === 0) {
    //   this.startTime = absoluteTime;
    // }

    // Calculate elapsed time since animation started
    const elapsedTime = (absoluteTime - this.startTime) * this.speed;

    // Get total animation duration
    const totalDuration = this.keyframes[this.keyframes.length - 1].time;

    // Calculate current animation time with looping
    let animationTime = elapsedTime % totalDuration;

    // Find current keyframe segment
    this.currentKeyframe = 0;
    for (let i = 0; i < this.keyframes.length - 1; i++) {
      if (animationTime >= this.keyframes[i].time && animationTime < this.keyframes[i + 1].time) {
        this.currentKeyframe = i;
        break;
      }
    }

    // Handle end of animation
    if (this.currentKeyframe >= this.keyframes.length - 1) {
      if (this.loop) {
        this.currentKeyframe = 0;
        animationTime = 0;
      } else {
        this.isAnimating = false;
        return;
      }
    }

    // Get current and next keyframe
    const currentKF = this.keyframes[this.currentKeyframe];
    const nextKF = this.keyframes[this.currentKeyframe + 1];

    // Calculate interpolation factor
    const segmentDuration = nextKF.time - currentKF.time;
    const segmentTime = animationTime - currentKF.time;
    const t = Math.min(segmentTime / segmentDuration, 1);

    // Smooth interpolation (ease in-out)
    const smoothT = this.smoothstep(t);

    // Interpolate position
    this.object.position.lerpVectors(currentKF.position, nextKF.position, smoothT);

    // Calculate direction for orientation
    const direction = new THREE.Vector3()
      .subVectors(currentKF.position, nextKF.position)
      .normalize();

    if (direction.lengthSq() > 0.0001) {
      // Calculate target quaternion for smooth rotation
      const targetQuat = new THREE.Quaternion();
      const up = new THREE.Vector3(0, 1, 0); // or adjust if you want 'fish up' differently
      const targetMatrix = new THREE.Matrix4();
      targetMatrix.lookAt(
        new THREE.Vector3(0, 0, 0), // object looks along -Z in its local space
        direction,
        up
      );
      targetQuat.setFromRotationMatrix(targetMatrix);

      // Smoothly slerp from current rotation to target
      this.object.quaternion.slerp(targetQuat, 0.1);
    }
  }

  // Not implemented
  smoothstep(t) {
    return t;
  }

  setSpeed(speed) {
    this.speed = speed
  }
}

export { KeyframeAnimator };