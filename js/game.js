// Main game class
import { World, ResourceToItem } from './world.js';
import { EntityManager } from './entities.js';
import { Player } from './player.js';
import { Renderer } from './render.js';
import { InputManager } from './input.js';
import { UI } from './ui.js';
import { BeltSystem } from './systems/belt.js';
import { InserterSystem } from './systems/inserter.js';
import { MinerSystem } from './systems/miner.js';
import { AssemblerSystem } from './systems/assembler.js';
import { PowerSystem } from './systems/power.js';
import { PollutionSystem } from './systems/pollution.js';
import { Buildings, ItemToBuilding } from '../data/buildings.js';
import { Recipes } from './recipes.js';
import { TILE_SIZE } from './utils.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;

        // Core state
        this.world = new World(12345);
        this.entityManager = new EntityManager();
        this.player = new Player(0, 0);

        // Camera
        this.camera = {
            x: 0,
            y: 0,
            zoom: 1
        };

        // Systems
        this.beltSystem = new BeltSystem(this);
        this.inserterSystem = new InserterSystem(this);
        this.minerSystem = new MinerSystem(this);
        this.assemblerSystem = new AssemblerSystem(this);
        this.powerSystem = new PowerSystem(this);
        this.pollutionSystem = new PollutionSystem(this);

        // Rendering and input
        this.renderer = new Renderer(canvas, this);
        this.input = new InputManager(canvas, this);
        this.ui = new UI(this);

        // Timing
        this.lastTime = 0;
        this.accumulator = 0;
        this.tickRate = 1 / 60; // 60 UPS
        this.fps = 0;
        this.ups = 0;
        this.frameCount = 0;
        this.tickCount = 0;
        this.lastFpsUpdate = 0;

        // Mining by hand
        this.miningTarget = null;
        this.miningProgress = 0;

        // Alerts/popups
        this.alerts = [];
    }

    showAlert(message, type = 'info') {
        const container = document.getElementById('alerts-container');
        const alert = document.createElement('div');
        alert.className = `alert ${type}`;
        alert.textContent = message;
        container.appendChild(alert);

        setTimeout(() => {
            alert.remove();
        }, 3000);

        console.log(`[${type}] ${message}`);
    }

    start() {
        this.lastTime = performance.now();
        this.gameLoop();
    }

    gameLoop() {
        const currentTime = performance.now();
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        // Update FPS counter
        this.frameCount++;
        if (currentTime - this.lastFpsUpdate >= 1000) {
            this.fps = this.frameCount;
            this.ups = this.tickCount;
            this.frameCount = 0;
            this.tickCount = 0;
            this.lastFpsUpdate = currentTime;
            document.getElementById('fps-counter').textContent = `FPS: ${this.fps}`;
            document.getElementById('ups-counter').textContent = `UPS: ${this.ups}`;
        }

        // Fixed timestep updates
        this.accumulator += deltaTime;
        while (this.accumulator >= this.tickRate) {
            this.update(this.tickRate);
            this.accumulator -= this.tickRate;
            this.tickCount++;
        }

        // Handle input
        this.handleInput();

        // Render
        this.renderer.render(deltaTime);

        // Update UI
        this.ui.update();

        // Clear input state
        this.input.endFrame();

        requestAnimationFrame(() => this.gameLoop());
    }

    update(deltaTime) {
        // Update player
        this.player.update(deltaTime, this.world);

        // Update camera to follow player
        this.camera.x = this.player.x + this.player.width / 2;
        this.camera.y = this.player.y + this.player.height / 2;

        // Update systems
        this.minerSystem.update(deltaTime);
        this.assemblerSystem.update(deltaTime);
        this.beltSystem.update(deltaTime);
        this.inserterSystem.update(deltaTime);
        this.powerSystem.update(deltaTime);
        this.pollutionSystem.update(deltaTime);

        // Update hand mining
        this.updateHandMining(deltaTime);
    }

    handleInput() {
        const input = this.input;
        const player = this.player;

        // Left click - place building or mine
        if (input.isMouseJustPressed('left')) {
            console.log('Left click at', input.mouseTileX, input.mouseTileY);
            console.log('placementItem:', player.placementItem);
            console.log('heldItem:', this.ui.heldItem);

            // If holding an item from inventory, put it back first
            if (this.ui.heldItem) {
                this.ui.dropHeldItem();
            }

            if (player.placementItem) {
                this.tryPlaceBuilding(input.mouseTileX, input.mouseTileY);
            } else {
                // Start mining or select entity
                const entity = this.entityManager.getAtTile(input.mouseTileX, input.mouseTileY);
                if (entity) {
                    this.ui.showEntityPanel(entity);
                } else {
                    // Check for resource
                    const tile = this.world.getTile(input.mouseTileX, input.mouseTileY);
                    if (tile.hasResource() && player.canReach(input.mouseTileX, input.mouseTileY)) {
                        this.miningTarget = { x: input.mouseTileX, y: input.mouseTileY };
                        this.miningProgress = 0;
                        this.showAlert('Mining... hold click', 'info');
                    } else if (tile.hasResource()) {
                        this.showAlert('Too far to mine', 'warning');
                    }
                }
            }
        }

        // Hold left click for continuous placement
        if (input.isMouseDown('left') && player.placementItem) {
            const buildingType = ItemToBuilding[player.placementItem];
            if (buildingType) {
                const def = Buildings[buildingType];
                if (def && (def.width === 1 && def.height === 1)) {
                    // Only continuous placement for 1x1 buildings like belts
                    // Don't show alerts for continuous placement to avoid spam
                    this.tryPlaceBuilding(input.mouseTileX, input.mouseTileY, false);
                }
            }
        }

        // Right click - remove building or cancel
        if (input.isMouseJustPressed('right')) {
            if (player.placementItem) {
                player.placementItem = null;
                player.selectedSlot = -1;
            } else {
                this.tryRemoveBuilding(input.mouseTileX, input.mouseTileY);
            }
        }

        // Stop mining if not holding click
        if (!input.isMouseDown('left')) {
            this.miningTarget = null;
            this.miningProgress = 0;
        }
    }

    updateHandMining(deltaTime) {
        if (!this.miningTarget) return;

        const player = this.player;
        const tile = this.world.getTile(this.miningTarget.x, this.miningTarget.y);

        if (!tile.hasResource()) {
            this.showAlert('No resource here', 'warning');
            this.miningTarget = null;
            this.miningProgress = 0;
            return;
        }

        if (!player.canReach(this.miningTarget.x, this.miningTarget.y)) {
            this.showAlert('Too far away', 'warning');
            this.miningTarget = null;
            this.miningProgress = 0;
            return;
        }

        this.miningProgress += deltaTime * player.miningSpeed;

        if (this.miningProgress >= 1) {
            this.miningProgress = 0;
            const resourceType = tile.resource;
            const mined = tile.mineResource(1);
            if (mined > 0) {
                const itemType = ResourceToItem[resourceType];
                if (itemType) {
                    player.inventory.addItem(itemType, 1);
                    const itemName = itemType.replace(/-/g, ' ');
                    this.showAlert(`+1 ${itemName}`, 'info');
                }
            }
        }
    }

    tryPlaceBuilding(tileX, tileY, showAlerts = true) {
        const player = this.player;
        if (!player.placementItem) return false;

        const buildingType = ItemToBuilding[player.placementItem];
        if (!buildingType) return false;

        const def = Buildings[buildingType];
        if (!def) return false;

        // Check if player has item
        if (!player.inventory.hasItem(player.placementItem, 1)) {
            if (showAlerts) {
                const itemName = player.placementItem.replace(/-/g, ' ');
                this.showAlert(`No ${itemName} in inventory - craft some first!`, 'warning');
            }
            return false;
        }

        // Check if can place
        if (!this.entityManager.canPlace(tileX, tileY, def.width, def.height, this.world)) {
            if (showAlerts) {
                this.showAlert('Cannot place here - blocked or invalid', 'warning');
            }
            return false;
        }

        // Check reach
        if (!player.canReach(tileX, tileY)) {
            if (showAlerts) {
                this.showAlert('Too far away', 'warning');
            }
            return false;
        }

        // Create and place entity
        const entity = this.entityManager.createEntity(buildingType, tileX, tileY, player.placementRotation);
        this.entityManager.add(entity);

        // Mark tiles as occupied
        for (let dy = 0; dy < def.height; dy++) {
            for (let dx = 0; dx < def.width; dx++) {
                const tile = this.world.getTile(tileX + dx, tileY + dy);
                tile.entity = entity;
            }
        }

        // Consume item
        player.inventory.removeItem(player.placementItem, 1);

        return true;
    }

    tryRemoveBuilding(tileX, tileY) {
        const entity = this.entityManager.getAtTile(tileX, tileY);
        if (!entity) return false;

        const player = this.player;
        if (!player.canReach(tileX, tileY)) return false;

        // Clear tile references
        const def = entity.getDefinition();
        for (let dy = 0; dy < entity.height; dy++) {
            for (let dx = 0; dx < entity.width; dx++) {
                const tile = this.world.getTile(entity.tileX + dx, entity.tileY + dy);
                tile.entity = null;
            }
        }

        // Return item to player
        if (def?.itemType) {
            player.inventory.addItem(def.itemType, 1);
        }

        // Remove entity
        this.entityManager.remove(entity);

        return true;
    }

    getRecipe(recipeId) {
        return Recipes[recipeId];
    }
}
