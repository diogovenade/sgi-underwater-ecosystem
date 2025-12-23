import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/**
 * Crosshair Overlay Shader
 * Applies a crosshair texture overlay to the center of the screen
 */
const CrosshairOverlayShader = {
    name: 'CrosshairOverlayShader',

    uniforms: {
        'tDiffuse': { value: null },
        'tCrosshair': { value: null },
        'crosshairScale': { value: 0.1 }, // size of crosshair relative to screen
        'crosshairOpacity': { value: 0.8 } // crosshair opacity (0-1)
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
        uniform sampler2D tCrosshair;
        uniform float crosshairScale;
        uniform float crosshairOpacity;
        uniform float aspect;
        
        varying vec2 vUv;
        
        void main() {
            vec4 texel = texture2D(tDiffuse, vUv);
            
            vec2 centeredUv = vUv - vec2(0.5);
            centeredUv.x *= 2.0;
            
            vec2 scaledUv = centeredUv / crosshairScale;
            
            vec2 finalUv = scaledUv + vec2(0.5);
            
            vec4 crosshair = vec4(0.0);
            
            if (finalUv.x >= 0.0 && finalUv.x <= 1.0 && finalUv.y >= 0.0 && finalUv.y <= 1.0) {
                crosshair = texture2D(tCrosshair, finalUv);
            }
            
            vec3 finalColor = mix(texel.rgb, crosshair.rgb, crosshair.a * crosshairOpacity);
            
            gl_FragColor = vec4(finalColor, texel.a);
        }
    `
};

/**
 * Crosshair Overlay Pass for post-processing
 * Applies a crosshair texture overlay effect to the center of the screen
 */
class CrosshairOverlayPass extends ShaderPass {
    constructor(crosshairTexturePath, crosshairScale = 0.1, crosshairOpacity = 0.8) {
        super(CrosshairOverlayShader);
        
        this.crosshairTexture = null;
        this.crosshairScale = crosshairScale;
        this.crosshairOpacity = crosshairOpacity;
        
        // Load crosshair texture
        const loader = new THREE.TextureLoader();
        loader.load(
            crosshairTexturePath,
            (texture) => {
                texture.minFilter = THREE.LinearFilter;
                texture.magFilter = THREE.LinearFilter;
                this.crosshairTexture = texture;
                this.uniforms['tCrosshair'].value = texture;
                console.log('Crosshair texture loaded successfully');
            },
            undefined,
            (error) => {
                console.error('Error loading crosshair texture:', error);
            }
        );
        
        this.uniforms['crosshairScale'].value = crosshairScale;
        this.uniforms['crosshairOpacity'].value = crosshairOpacity;
    }
    
    /**
     * Set the crosshair scale (size relative to screen)
     * @param {number} scale - size of crosshair (smaller = larger crosshair)
     */
    setCrosshairScale(scale) {
        this.crosshairScale = scale;
        this.uniforms['crosshairScale'].value = scale;
    }
    
    /**
     * Set the crosshair opacity (0-1)
     * @param {number} opacity - transparency of the crosshair
     */
    setCrosshairOpacity(opacity) {
        this.crosshairOpacity = opacity;
        this.uniforms['crosshairOpacity'].value = opacity;
    }
    
    /**
     * Enable/disable the crosshair effect
     * @param {boolean} enabled
     */
    setEnabled(enabled) {
        this.enabled = enabled;
    }
}

export { CrosshairOverlayPass, CrosshairOverlayShader };
