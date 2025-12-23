import * as THREE from 'three';

/**
 * CoordinateDisplay - Displays submarine coordinates using number spritesheets
 */
class CoordinateDisplay {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
        this.camera.position.z = 1;
        
        this.numberTexture = null;
        this.minusTexture = null;
        this.digitTextureCache = {};
        this.dotTexture = null;
        this.sprites = [];
        this.lastCoordString = '';
        
        this.loadTextures();
        
        this.position = { x: -0.85, y: -0.85 };
        this.scale = 0.08;
        this.spacing = 0.06;
    }
    
    loadTextures() {
        const loader = new THREE.TextureLoader();
        
        loader.load('./spritesheets/numbers2.png', (texture) => {
            texture.magFilter = THREE.NearestFilter;
            texture.minFilter = THREE.NearestFilter;
            this.numberTexture = texture;
            console.log('Number spritesheet loaded');
            // Pre-cache all digit textures
            this.cacheDigitTextures();
        });
        
        // Load minus sign
        loader.load('./spritesheets/minus.png', (texture) => {
            texture.magFilter = THREE.NearestFilter;
            texture.minFilter = THREE.NearestFilter;
            this.minusTexture = texture;
            console.log('Minus sign loaded');
        });
    }
    
    // Pre-cache textures for all digits and dot
    cacheDigitTextures() {
        if (!this.numberTexture || !this.numberTexture.image || !this.numberTexture.image.complete) return;
        
        const img = this.numberTexture.image;
        const cellW = Math.floor(img.width / 5);
        const cellH = Math.floor(img.height / 2);
        
        // Cache all 10 digits
        for (let digit = 0; digit <= 9; digit++) {
            const position = this.getDigitPosition(digit.toString());
            if (!position) continue;
            
            const srcX = position.col * cellW;
            const srcY = position.row * cellH;
            
            const canvas = document.createElement('canvas');
            canvas.width = cellW;
            canvas.height = cellH;
            const ctx = canvas.getContext('2d');
            
            ctx.drawImage(img, srcX, srcY, cellW, cellH, 0, 0, cellW, cellH);
            
            const digitTexture = new THREE.CanvasTexture(canvas);
            digitTexture.magFilter = THREE.NearestFilter;
            digitTexture.minFilter = THREE.NearestFilter;
            
            this.digitTextureCache[digit.toString()] = digitTexture;
        }
        
        // Cache dot texture
        const dotCanvas = document.createElement('canvas');
        dotCanvas.width = 32;
        dotCanvas.height = 32;
        const dotCtx = dotCanvas.getContext('2d');
        dotCtx.fillStyle = 'white';
        dotCtx.beginPath();
        dotCtx.arc(16, 16, 6, 0, Math.PI * 2);
        dotCtx.fill();
        
        this.dotTexture = new THREE.CanvasTexture(dotCanvas);
        
        console.log('Digit textures cached');
    }
    
    // Spritesheet layout: 2 rows x 5 columns (0-4, 5-9)
    getDigitPosition(digit) {
        const digitIndex = parseInt(digit, 10);
        if (isNaN(digitIndex) || digitIndex < 0 || digitIndex > 9) return null;
        
        const row = digitIndex < 5 ? 0 : 1;
        const col = digitIndex % 5;
        
        return { col, row };
    }
    
    createCharacterSprite(char, xPosition) {
        let material;
        
        if (char === '-') {
            material = new THREE.SpriteMaterial({
                map: this.minusTexture,
                transparent: true,
                depthTest: false,
                depthWrite: false
            });
        } else if (char === '.') {
            material = new THREE.SpriteMaterial({
                map: this.dotTexture,
                transparent: true,
                depthTest: false,
                depthWrite: false
            });
        } else {
            const cachedTexture = this.digitTextureCache[char];
            if (!cachedTexture) return null;
            
            material = new THREE.SpriteMaterial({
                map: cachedTexture,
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
    
    updateCoordinates(position) {
        if (!this.numberTexture || !this.minusTexture) return;
        if (!this.numberTexture.image || !this.numberTexture.image.complete) return;
        if (!this.minusTexture.image || !this.minusTexture.image.complete) return;
        if (Object.keys(this.digitTextureCache).length === 0) return;
        
        const x = position.x.toFixed(1);
        const y = position.y.toFixed(1);
        const z = position.z.toFixed(1);
        const coordString = `${x} ${y} ${z}`;
        
        if (coordString === this.lastCoordString) return;
        this.lastCoordString = coordString;
        
        this.sprites.forEach(sprite => this.scene.remove(sprite));
        this.sprites = [];
        let xPos = this.position.x;
        for (let char of coordString) {
            if (char === ' ') {
                xPos += this.spacing * 1.5;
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
    
    render(renderer) {
        const currentAutoClear = renderer.autoClear;
        renderer.autoClear = false;
        renderer.render(this.scene, this.camera);
        renderer.autoClear = currentAutoClear;
    }
    
    dispose() {
        this.sprites.forEach(sprite => {
            sprite.material.dispose();
            this.scene.remove(sprite);
        });
        this.sprites = [];
        
        Object.values(this.digitTextureCache).forEach(texture => texture.dispose());
        this.digitTextureCache = {};
        
        if (this.dotTexture) this.dotTexture.dispose();
        if (this.numberTexture) this.numberTexture.dispose();
        if (this.minusTexture) this.minusTexture.dispose();
    }
}

export { CoordinateDisplay };
