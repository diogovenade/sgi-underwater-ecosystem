import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/**
 * Scratch Overlay Shader
 * Applies a scratch texture overlay to the scene
 */
const ScratchOverlayShader = {
    name: 'ScratchOverlayShader',

    uniforms: {
        'tDiffuse': { value: null },
        'tScratches': { value: null },
        'scratchIntensity': { value: 0.5 } // scratch overlay intensity (0-1)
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
        uniform sampler2D tScratches;
        uniform float scratchIntensity;
        
        varying vec2 vUv;
        
        void main() {
            vec4 texel = texture2D(tDiffuse, vUv);
            vec4 scratch = texture2D(tScratches, vUv);
            
            // Use the scratch texture's luminance as overlay
            // White scratches will brighten, black will darken
            float scratchValue = scratch.r; // Assuming grayscale texture
            
            // Mix original with scratch overlay
            // Scratches (white parts) will add highlights
            vec3 finalColor = mix(texel.rgb, texel.rgb * (1.0 + scratchValue), scratchIntensity);
            
            // Alternative: multiply blend for darkening effect
            // vec3 finalColor = mix(texel.rgb, texel.rgb * scratchValue, scratchIntensity);
            
            gl_FragColor = vec4(finalColor, texel.a);
        }
    `
};

/**
 * Scratch Overlay Pass for post-processing
 * Applies a scratch texture overlay effect to the rendered scene
 */
class ScratchOverlayPass extends ShaderPass {
    constructor(scratchTexturePath, scratchIntensity = 0.5) {
        super(ScratchOverlayShader);
        
        this.scratchTexture = null;
        this.scratchIntensity = scratchIntensity;
        
        // Load scratch texture
        const loader = new THREE.TextureLoader();
        loader.load(
            scratchTexturePath,
            (texture) => {
                texture.wrapS = THREE.RepeatWrapping;
                texture.wrapT = THREE.RepeatWrapping;
                this.scratchTexture = texture;
                this.uniforms['tScratches'].value = texture;
                console.log('Scratch texture loaded successfully');
            },
            undefined,
            (error) => {
                console.error('Error loading scratch texture:', error);
            }
        );
        
        this.uniforms['scratchIntensity'].value = scratchIntensity;
    }
    
    /**
     * Set the scratch overlay intensity (0-1)
     * @param {number} intensity - intensity of the scratch effect
     */
    setScratchIntensity(intensity) {
        this.scratchIntensity = intensity;
        this.uniforms['scratchIntensity'].value = intensity;
    }
    
    /**
     * Enable/disable the scratch effect
     * @param {boolean} enabled
     */
    setEnabled(enabled) {
        this.enabled = enabled;
    }
}

export { ScratchOverlayPass, ScratchOverlayShader };
