import * as THREE from 'three';

/**
 * CoordinateDisplay - Displays submarine coordinates using number spritesheets
 */
class CoordinateDisplay {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
        this.camera.position.z = 1;
        
        // Textures
        this.numberTexture = null;
        this.minusTexture = null;
        
        // Sprite groups for each coordinate component
        this.sprites = [];
        
        // Load textures
        this.loadTextures();
        
        // Position for bottom left 
        this.position = { x: -0.85, y: -0.85 };
        this.scale = 0.08;
        this.spacing = 0.06;
    }
    
    loadTextures() {
        const loader = new THREE.TextureLoader();
        
        loader.load('./spritesheets/numbers.png', (texture) => {
            texture.magFilter = THREE.NearestFilter;
            texture.minFilter = THREE.NearestFilter;
            this.numberTexture = texture;
            console.log('Number spritesheet loaded');
        });
        
        // Load minus sign
        loader.load('./spritesheets/minus.png', (texture) => {
            texture.magFilter = THREE.NearestFilter;
            texture.minFilter = THREE.NearestFilter;
            this.minusTexture = texture;
            console.log('Minus sign loaded');
        });
    }
    
    /**
     * Get UV coordinates for a specific digit in the spritesheet
     * Layout: 0 1 2 3 4 5 6 7 8 9 (single row, full image)
     */
    getDigitUV(digit) {
        const digitIndex = parseInt(digit, 10);
        if (isNaN(digitIndex) || digitIndex < 0 || digitIndex > 9) return null;
        
        const cellWidth = 1 / 10; // 10 digits in a row
        const cellHeight = 1; // Single row, full height
        
        return {
            offsetX: digitIndex * cellWidth,
            offsetY: 0,
            repeatX: cellWidth,
            repeatY: cellHeight
        };
    }
    
    /**
     * Create a sprite for a single character (digit, decimal point, or minus)
     */
    createCharacterSprite(char, xPosition) {
        let material;
        
        if (char === '-') {
            // Use minus texture
            material = new THREE.SpriteMaterial({
                map: this.minusTexture,
                transparent: true,
                depthTest: false,
                depthWrite: false
            });
        } else if (char === '.') {
            // Create a small dot using a circle
            const canvas = document.createElement('canvas');
            canvas.width = 32;
            canvas.height = 32;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(16, 16, 6, 0, Math.PI * 2);
            ctx.fill();
            
            const dotTexture = new THREE.CanvasTexture(canvas);
            material = new THREE.SpriteMaterial({
                map: dotTexture,
                transparent: true,
                depthTest: false,
                depthWrite: false
            });
        } else {
            // Use number spritesheet
            const uv = this.getDigitUV(char);
            if (!uv) return null;
            
            const texture = this.numberTexture.clone();
            texture.needsUpdate = true;
            texture.offset.set(uv.offsetX, uv.offsetY);
            texture.repeat.set(uv.repeatX, uv.repeatY);
            
            material = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: false,
                depthWrite: false
            });
        }
        
        const sprite = new THREE.Sprite(material);
        sprite.position.set(xPosition, this.position.y, 0);
        sprite.scale.set(this.scale, this.scale, 1);
        
        return sprite;
    }
    
    /**
     * Update coordinate display with submarine position
     */
    updateCoordinates(position) {
        if (!this.numberTexture || !this.minusTexture) return;
        
        // Clear existing sprites
        this.sprites.forEach(sprite => this.scene.remove(sprite));
        this.sprites = [];
        
        // Format coordinates: "10.5 2.3 -5.7"
        const x = position.x.toFixed(1);
        const y = position.y.toFixed(1);
        const z = position.z.toFixed(1);
        const coordString = `${x} ${y} ${z}`;
        
        // Create sprites for each character
        let xPos = this.position.x;
        for (let char of coordString) {
            if (char === ' ') {
                xPos += this.spacing * 1.5; // Extra space between coordinates
                continue;
            }
            
            const sprite = this.createCharacterSprite(char, xPos);
            if (sprite) {
                this.scene.add(sprite);
                this.sprites.push(sprite);
                xPos += this.spacing;
            }
        }
    }
    
    /**
     * Render the coordinate display on top of the scene
     */
    render(renderer) {
        // Save current state
        const currentAutoClear = renderer.autoClear;
        
        // Disable auto clear to render on top
        renderer.autoClear = false;
        
        // Render coordinate display
        renderer.render(this.scene, this.camera);
        
        // Restore state
        renderer.autoClear = currentAutoClear;
    }
    
    /**
     * Clean up resources
     */
    dispose() {
        this.sprites.forEach(sprite => {
            if (sprite.material.map) sprite.material.map.dispose();
            sprite.material.dispose();
            this.scene.remove(sprite);
        });
        this.sprites = [];
        
        if (this.numberTexture) this.numberTexture.dispose();
        if (this.minusTexture) this.minusTexture.dispose();
    }
}

export { CoordinateDisplay };
