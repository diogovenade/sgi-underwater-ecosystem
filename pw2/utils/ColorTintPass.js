import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/**
 * Color Tint Shader
 * Applies a greenish/yellowish tint to the scene
 */
const ColorTintShader = {
    name: 'ColorTintShader',

    uniforms: {
        'tDiffuse': { value: null },
        'tintColor': { value: { x: 0.3, y: 0.4, z: 0.1 } }, // greenish-yellow tint
        'tintStrength': { value: 0.4 } // tint intensity (0-1)
    },

    vertexShader: /* glsl */`
        varying vec2 vUv;
        
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,

    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform vec3 tintColor;
        uniform float tintStrength;
        
        varying vec2 vUv;
        
        void main() {
            vec4 texel = texture2D(tDiffuse, vUv);
            
            // Apply tint by mixing original color with tint color
            vec3 tinted = mix(texel.rgb, texel.rgb * tintColor, tintStrength);
            
            // Preserve luminance while adding tint
            float originalLuminance = dot(texel.rgb, vec3(0.299, 0.587, 0.114));
            float tintedLuminance = dot(tinted, vec3(0.299, 0.587, 0.114));
            
            // Adjust to maintain similar brightness
            vec3 finalColor = tinted * (originalLuminance / max(tintedLuminance, 0.001));
            
            gl_FragColor = vec4(finalColor, texel.a);
        }
    `
};

/**
 * Color Tint Pass for post-processing
 * Applies a customizable color tint effect to the rendered scene
 */
class ColorTintPass extends ShaderPass {
    constructor(tintColor = { x: 0.3, y: 0.4, z: 0.1 }, tintStrength = 0.4) {
        super(ColorTintShader);
        
        this.uniforms['tintColor'].value = tintColor;
        this.uniforms['tintStrength'].value = tintStrength;
    }
}

export { ColorTintPass, ColorTintShader };
