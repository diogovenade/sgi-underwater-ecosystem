import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/**
 * Circular Vignette Shader
 * Creates a circular viewport with black border cutoff
 */
const CircularVignetteShader = {
    name: 'CircularVignetteShader',

    uniforms: {
        'tDiffuse': { value: null },
        'radius': { value: 0.8 }, // radius of the visible circle (0-1)
        'softness': { value: 0.1 }, // softness of the edge transition
        'aspectRatio': { value: 1.0 } // aspect ratio to make circle round on non-square screens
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
        uniform float radius;
        uniform float softness;
        uniform float aspectRatio;
        
        varying vec2 vUv;
        
        void main() {
            vec4 texel = texture2D(tDiffuse, vUv);
            
            // Calculate distance from center, accounting for aspect ratio
            vec2 center = vec2(0.5, 0.5);
            vec2 uv = vUv - center;
            uv.x *= aspectRatio;
            float dist = length(uv);
            
            // Create smooth circular mask
            float mask = smoothstep(radius, radius - softness, dist);
            
            // Apply black border
            vec3 finalColor = texel.rgb * mask;
            
            gl_FragColor = vec4(finalColor, texel.a);
        }
    `
};

/**
 * Circular Vignette Pass for post-processing
 * Creates a circular viewport with black border effect
 */
class CircularVignettePass extends ShaderPass {
    constructor(radius = 0.8, softness = 0.1) {
        super(CircularVignetteShader);
        
        this.radius = radius;
        this.softness = softness;
        
        this.uniforms['radius'].value = radius;
        this.uniforms['softness'].value = softness;
        
        // Will be updated on resize
        this.updateAspectRatio(window.innerWidth, window.innerHeight);
    }
    
    /**
     * Set the radius of the visible circle (0-1)
     * @param {number} radius - size of the circular viewport
     */
    setRadius(radius) {
        this.radius = radius;
        this.uniforms['radius'].value = radius;
    }
    
    /**
     * Set the softness of the edge transition (0-1)
     * @param {number} softness - how soft the edge falloff is
     */
    setSoftness(softness) {
        this.softness = softness;
        this.uniforms['softness'].value = softness;
    }
    
    /**
     * Update aspect ratio to keep circle round
     * @param {number} width - screen width
     * @param {number} height - screen height
     */
    updateAspectRatio(width, height) {
        const aspectRatio = width / height;
        this.uniforms['aspectRatio'].value = aspectRatio;
    }
    
    /**
     * Enable/disable the circular vignette effect
     * @param {boolean} enabled
     */
    setEnabled(enabled) {
        this.enabled = enabled;
    }
}

export { CircularVignettePass, CircularVignetteShader };
