import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ColorTintPass } from './ColorTintPass.js';
import { ScratchOverlayPass } from './ScratchOverlayPass.js';
import { CrosshairOverlayPass } from './CrosshairOverlayPass.js';
import { CircularVignettePass } from './CircularVignettePass.js';

class PostProcessingManager {
    constructor(renderer, scene, camera) {
        this.renderer = renderer;
        this.scene = scene;
        this.camera = camera;
        
        // Postprocessing components
        this.composer = null;
        this.renderPass = null;
        this.bokehPass = null;
        this.colorTintPass = null;
        this.scratchOverlayPass = null;
        this.crosshairOverlayPass = null;
        this.circularVignettePass = null;
        this.outputPass = null;
        
        // DOF parameters
        this.dofAperture = 0.0005;
        this.dofFocus = 10.0;
        this.dofMaxBlur = 0.01;
        
        // Color tint parameters
        this.tintColor = { x: 0.3, y: 0.4, z: 0.1 }; // greenish-yellow
        this.tintStrength = 0.4;
        
        this.setupPostProcessing();
    }
    
    setupPostProcessing() {
        try {
            this.composer = new EffectComposer(this.renderer);
            this.renderPass = new RenderPass(this.scene, this.camera);
            this.composer.addPass(this.renderPass);

            this.bokehPass = new BokehPass(this.scene, this.camera, {
                focus: this.dofFocus,
                aperture: this.dofAperture,
                maxblur: this.dofMaxBlur,
                width: window.innerWidth,
                height: window.innerHeight
            });
            this.composer.addPass(this.bokehPass);

            // Add color tint pass (disabled by default)
            this.colorTintPass = new ColorTintPass(this.tintColor, this.tintStrength);
            this.colorTintPass.enabled = false;
            this.composer.addPass(this.colorTintPass);

            // Add scratch overlay pass (disabled by default)
            this.scratchOverlayPass = new ScratchOverlayPass('./textures/scratches.jpg', 0.3);
            this.scratchOverlayPass.enabled = false;
            this.composer.addPass(this.scratchOverlayPass);

            // Add crosshair overlay pass (disabled by default)
            this.crosshairOverlayPass = new CrosshairOverlayPass('./textures/crosshair.png', 1.0, 0.9);
            this.crosshairOverlayPass.enabled = false;
            this.composer.addPass(this.crosshairOverlayPass);

            // Add circular vignette pass (disabled by default)
            this.circularVignettePass = new CircularVignettePass(0.7, 0.05);
            this.circularVignettePass.enabled = false;
            this.composer.addPass(this.circularVignettePass);

            // OutputPass ensures proper tone mapping and prevents darkening
            this.outputPass = new OutputPass();
            this.composer.addPass(this.outputPass);
        } catch (e) {
            console.warn('Postprocessing not available:', e);
            this.composer = null;
            this.renderPass = null;
            this.bokehPass = null;
            this.colorTintPass = null;
            this.scratchOverlayPass = null;
            this.crosshairOverlayPass = null;
            this.circularVignettePass = null;
            this.outputPass = null;
        }
    }
    
    updateCamera(camera) {
        this.camera = camera;
        
        if (this.renderPass) {
            this.renderPass.camera = camera;
        }
        
        if (this.bokehPass) {
            if (this.bokehPass.uniforms) {
                if (this.bokehPass.uniforms['focus']) {
                    this.bokehPass.uniforms['focus'].value = this.dofFocus;
                }
                if (this.bokehPass.uniforms['aperture']) {
                    this.bokehPass.uniforms['aperture'].value = this.dofAperture;
                }
                if (this.bokehPass.uniforms['maxblur']) {
                    this.bokehPass.uniforms['maxblur'].value = this.dofMaxBlur;
                }
                if (this.bokehPass.uniforms['aspect']) {
                    this.bokehPass.uniforms['aspect'].value = camera.aspect;
                }
            }
            try { 
                this.bokehPass.camera = camera;
            } catch(e) {}
        }
    }
    
    setAperture(value) {
        this.dofAperture = value;
        if (this.bokehPass && this.bokehPass.uniforms && this.bokehPass.uniforms['aperture']) {
            this.bokehPass.uniforms['aperture'].value = value;
        }
    }
    
    setFocus(value) {
        this.dofFocus = value;
        if (this.bokehPass && this.bokehPass.uniforms && this.bokehPass.uniforms['focus']) {
            this.bokehPass.uniforms['focus'].value = value;
        }
    }
    
    setMaxBlur(value) {
        this.dofMaxBlur = value;
        if (this.bokehPass && this.bokehPass.uniforms && this.bokehPass.uniforms['maxblur']) {
            this.bokehPass.uniforms['maxblur'].value = value;
        }
    }
    
    /**
     * Enable or disable the color tint effect
     * @param {boolean} enabled
     */
    enableColorTint(enabled) {
        if (this.colorTintPass) {
            this.colorTintPass.enabled = enabled;
        }
    }
    
    /**
     * Enable or disable the scratch overlay effect
     * @param {boolean} enabled
     */
    enableScratchOverlay(enabled) {
        if (this.scratchOverlayPass) {
            this.scratchOverlayPass.enabled = enabled;
        }
    }
    
    /**
     * Enable or disable the crosshair overlay effect
     * @param {boolean} enabled
     */
    enableCrosshairOverlay(enabled) {
        if (this.crosshairOverlayPass) {
            this.crosshairOverlayPass.enabled = enabled;
        }
    }
    
    /**
     * Enable or disable the circular vignette effect
     * @param {boolean} enabled
     */
    enableCircularVignette(enabled) {
        if (this.circularVignettePass) {
            this.circularVignettePass.enabled = enabled;
        }
    }

    resize(width, height) {
        if (this.composer) {
            this.composer.setSize(width, height);
        }
        if (this.circularVignettePass) {
            this.circularVignettePass.updateAspectRatio(width, height);
        }
        this.updateCamera(this.camera);
    }
    
    render() {
        if (this.composer) {
            this.composer.render();
        }
    }
    
    isAvailable() {
        return this.composer !== null;
    }
}

export { PostProcessingManager };
