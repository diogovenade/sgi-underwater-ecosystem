const fishSkinVertexShader = `
    varying vec3 vWorldPos;
    void main() {
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const fishSkinFragmentShader = `
    uniform vec3 skinTone;
    uniform vec3 accentColor;
    uniform float patternScale;

    varying vec3 vWorldPos;

    // Simple hash for value noise
    float hash13(vec3 p3) {
        p3 = fract(p3 * 0.1031);
        p3 += dot(p3, p3.zyx + 31.32);
        return fract((p3.x + p3.y) * p3.z);
    }

    float valueNoise(vec3 coords) {
        vec3 cellPos = floor(coords);
        vec3 localPos = fract(coords);
        vec3 blend = localPos * localPos * (3.0 - 2.0 * localPos);

        float c000 = hash13(cellPos);
        float c100 = hash13(cellPos + vec3(1.0, 0.0, 0.0));
        float c010 = hash13(cellPos + vec3(0.0, 1.0, 0.0));
        float c110 = hash13(cellPos + vec3(1.0, 1.0, 0.0));
        float c001 = hash13(cellPos + vec3(0.0, 0.0, 1.0));
        float c101 = hash13(cellPos + vec3(1.0, 0.0, 1.0));
        float c011 = hash13(cellPos + vec3(0.0, 1.0, 1.0));
        float c111 = hash13(cellPos + vec3(1.0, 1.0, 1.0));

        float bottom = mix(mix(c000, c100, blend.x), mix(c010, c110, blend.x), blend.y);
        float top = mix(mix(c001, c101, blend.x), mix(c011, c111, blend.x), blend.y);

        return mix(bottom, top, blend.z);
    }

    void main() {
        float noise = valueNoise(vWorldPos * patternScale);
        vec3 color = mix(skinTone, accentColor, noise);
        gl_FragColor = vec4(color, 1.0);
    }
`;

export { fishSkinVertexShader, fishSkinFragmentShader };
