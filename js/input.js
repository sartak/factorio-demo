// Input handling (keyboard and mouse)
import { TILE_SIZE, worldToTile } from './utils.js';

export class InputManager {
    constructor(canvas, game) {
        this.canvas = canvas;
        this.game = game;

        // Mouse state
        this.mouseX = 0;
        this.mouseY = 0;
        this.mouseWorldX = 0;
        this.mouseWorldY = 0;
        this.mouseTileX = 0;
        this.mouseTileY = 0;
        this.mouseDown = { left: false, right: false, middle: false };
        this.mouseJustPressed = { left: false, right: false, middle: false };

        // Keyboard state
        this.keys = new Set();
        this.keysJustPressed = new Set();

        // Camera dragging
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.cameraDragStartX = 0;
        this.cameraDragStartY = 0;

        // Bind event handlers
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('wheel', (e) => this.onWheel(e));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        // Keyboard events
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));

        // Prevent default for game keys
        document.addEventListener('keydown', (e) => {
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
        });
    }

    onMouseDown(e) {
        const button = e.button === 0 ? 'left' : e.button === 2 ? 'right' : 'middle';
        this.mouseDown[button] = true;
        this.mouseJustPressed[button] = true;

        if (button === 'middle' || (button === 'left' && this.keys.has('Space'))) {
            this.isDragging = true;
            this.dragStartX = e.clientX;
            this.dragStartY = e.clientY;
            this.cameraDragStartX = this.game.camera.x;
            this.cameraDragStartY = this.game.camera.y;
        }
    }

    onMouseUp(e) {
        const button = e.button === 0 ? 'left' : e.button === 2 ? 'right' : 'middle';
        this.mouseDown[button] = false;

        if (button === 'middle') {
            this.isDragging = false;
        }
    }

    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;

        // Update world coordinates
        this.updateWorldPosition();

        // Camera dragging
        if (this.isDragging) {
            const dx = e.clientX - this.dragStartX;
            const dy = e.clientY - this.dragStartY;
            this.game.camera.x = this.cameraDragStartX - dx / this.game.camera.zoom;
            this.game.camera.y = this.cameraDragStartY - dy / this.game.camera.zoom;
        }
    }

    onWheel(e) {
        e.preventDefault();
        const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
        this.game.camera.zoom = Math.max(0.25, Math.min(4, this.game.camera.zoom * zoomFactor));
        this.updateWorldPosition();
    }

    onKeyDown(e) {
        if (!this.keys.has(e.code)) {
            this.keys.add(e.code);
            this.keysJustPressed.add(e.code);
        }

        // Player movement
        const player = this.game.player;
        switch (e.code) {
            case 'KeyW':
            case 'ArrowUp':
                player.moving.up = true;
                break;
            case 'KeyS':
            case 'ArrowDown':
                player.moving.down = true;
                break;
            case 'KeyA':
            case 'ArrowLeft':
                player.moving.left = true;
                break;
            case 'KeyD':
            case 'ArrowRight':
                player.moving.right = true;
                break;
        }

        // Hotbar selection (1-0)
        if (e.code.startsWith('Digit')) {
            const num = parseInt(e.code.charAt(5));
            const slot = num === 0 ? 9 : num - 1;
            player.selectHotbarSlot(slot);
        }

        // Rotation
        if (e.code === 'KeyR') {
            player.rotateBuilding();
        }

        // Toggle panels
        if (e.code === 'KeyE') {
            this.game.ui.togglePanel('inventory');
        }
        if (e.code === 'KeyT') {
            this.game.ui.togglePanel('research');
        }

        // Clear selection
        if (e.code === 'KeyQ') {
            player.placementItem = null;
            player.selectedSlot = -1;
            this.game.ui.dropHeldItem();
        }

        // Remove building under cursor (X key)
        if (e.code === 'KeyX') {
            this.game.tryRemoveBuilding(this.mouseTileX, this.mouseTileY);
        }

        // Close panels but keep held item
        if (e.code === 'Escape') {
            this.game.ui.closeAllPanels();
            player.placementItem = null;
            // Don't drop held item - user may want to place it elsewhere
        }
    }

    onKeyUp(e) {
        this.keys.delete(e.code);

        // Player movement
        const player = this.game.player;
        switch (e.code) {
            case 'KeyW':
            case 'ArrowUp':
                player.moving.up = false;
                break;
            case 'KeyS':
            case 'ArrowDown':
                player.moving.down = false;
                break;
            case 'KeyA':
            case 'ArrowLeft':
                player.moving.left = false;
                break;
            case 'KeyD':
            case 'ArrowRight':
                player.moving.right = false;
                break;
        }

        if (e.code === 'Space') {
            this.isDragging = false;
        }
    }

    updateWorldPosition() {
        const camera = this.game.camera;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        this.mouseWorldX = camera.x + (this.mouseX - centerX) / camera.zoom;
        this.mouseWorldY = camera.y + (this.mouseY - centerY) / camera.zoom;

        const tile = worldToTile(this.mouseWorldX, this.mouseWorldY);
        this.mouseTileX = tile.x;
        this.mouseTileY = tile.y;
    }

    isKeyDown(code) {
        return this.keys.has(code);
    }

    isKeyJustPressed(code) {
        return this.keysJustPressed.has(code);
    }

    isMouseDown(button) {
        return this.mouseDown[button];
    }

    isMouseJustPressed(button) {
        return this.mouseJustPressed[button];
    }

    // Clear "just pressed" states at end of frame
    endFrame() {
        this.keysJustPressed.clear();
        this.mouseJustPressed.left = false;
        this.mouseJustPressed.right = false;
        this.mouseJustPressed.middle = false;
    }
}
