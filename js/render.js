// Canvas rendering
import { TILE_SIZE, CHUNK_SIZE, Direction, DirectionVectors } from './utils.js';
import { TerrainType, ResourceType } from './world.js';
import { Buildings, BuildingType, ItemToBuilding } from '../data/buildings.js';
import { Items, ItemType } from '../data/items.js';
import {
    BeltEntity, InserterEntity, MinerEntity, FurnaceEntity,
    AssemblerEntity, ElectricPoleEntity, TurretEntity, ContainerEntity
} from './entities.js';

export class Renderer {
    constructor(canvas, game) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.game = game;

        // Resize handling
        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Colors
        this.terrainColors = {
            [TerrainType.GRASS]: '#3d6b2e',
            [TerrainType.WATER]: '#2b5d8b',
            [TerrainType.SAND]: '#c9b57a',
            [TerrainType.DIRT]: '#6b5344'
        };

        this.resourceColors = {
            [ResourceType.IRON_ORE]: '#8B9DC3',
            [ResourceType.COPPER_ORE]: '#E87D3E',
            [ResourceType.COAL]: '#2C2C2C',
            [ResourceType.STONE]: '#B5A087',
            [ResourceType.CRUDE_OIL]: '#1a1a1a'
        };

        // Animation
        this.animationTime = 0;
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    render(deltaTime) {
        this.animationTime += deltaTime;

        const ctx = this.ctx;
        const camera = this.game.camera;

        // Clear
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Apply camera transform
        ctx.save();
        ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
        ctx.scale(camera.zoom, camera.zoom);
        ctx.translate(-camera.x, -camera.y);

        // Calculate visible area
        const viewWidth = this.canvas.width / camera.zoom;
        const viewHeight = this.canvas.height / camera.zoom;
        const startX = Math.floor((camera.x - viewWidth / 2) / TILE_SIZE) - 1;
        const startY = Math.floor((camera.y - viewHeight / 2) / TILE_SIZE) - 1;
        const endX = Math.ceil((camera.x + viewWidth / 2) / TILE_SIZE) + 1;
        const endY = Math.ceil((camera.y + viewHeight / 2) / TILE_SIZE) + 1;

        // Render terrain
        this.renderTerrain(startX, startY, endX, endY);

        // Render resources
        this.renderResources(startX, startY, endX, endY);

        // Render trees
        this.renderTrees(startX, startY, endX, endY);

        // Render entities
        this.renderEntities();

        // Render player
        this.renderPlayer();

        // Render ghost placement
        this.renderGhost();

        // Render selection highlight
        this.renderSelection();

        ctx.restore();

        // Render UI elements
        this.renderMinimap();
    }

    renderTerrain(startX, startY, endX, endY) {
        const ctx = this.ctx;
        const world = this.game.world;

        for (let y = startY; y <= endY; y++) {
            for (let x = startX; x <= endX; x++) {
                const tile = world.getTile(x, y);
                const screenX = x * TILE_SIZE;
                const screenY = y * TILE_SIZE;

                // Get varied terrain color
                const baseColor = this.terrainColors[tile.terrain];
                const variation = ((x * 7 + y * 13) % 4) * 0.02;
                ctx.fillStyle = this.adjustBrightness(baseColor, variation);
                ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);

                // Water animation
                if (tile.terrain === TerrainType.WATER) {
                    const waveOffset = Math.sin(this.animationTime * 2 + x * 0.5 + y * 0.3) * 0.1;
                    ctx.fillStyle = this.adjustBrightness(baseColor, waveOffset);
                    ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
                }
            }
        }

        // Grid lines (only at higher zoom)
        if (this.game.camera.zoom > 0.5) {
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.lineWidth = 1 / this.game.camera.zoom;
            ctx.beginPath();
            for (let x = startX; x <= endX; x++) {
                ctx.moveTo(x * TILE_SIZE, startY * TILE_SIZE);
                ctx.lineTo(x * TILE_SIZE, endY * TILE_SIZE);
            }
            for (let y = startY; y <= endY; y++) {
                ctx.moveTo(startX * TILE_SIZE, y * TILE_SIZE);
                ctx.lineTo(endX * TILE_SIZE, y * TILE_SIZE);
            }
            ctx.stroke();
        }
    }

    renderResources(startX, startY, endX, endY) {
        const ctx = this.ctx;
        const world = this.game.world;

        for (let y = startY; y <= endY; y++) {
            for (let x = startX; x <= endX; x++) {
                const tile = world.getTile(x, y);
                if (!tile.hasResource()) continue;

                const screenX = x * TILE_SIZE;
                const screenY = y * TILE_SIZE;
                const color = this.resourceColors[tile.resource];

                // Draw resource patch
                const size = TILE_SIZE * 0.8;
                const offset = (TILE_SIZE - size) / 2;

                if (tile.resource === ResourceType.CRUDE_OIL) {
                    // Oil is a pool
                    ctx.fillStyle = color;
                    ctx.beginPath();
                    ctx.ellipse(
                        screenX + TILE_SIZE / 2,
                        screenY + TILE_SIZE / 2,
                        size / 2,
                        size / 3,
                        0, 0, Math.PI * 2
                    );
                    ctx.fill();
                } else {
                    // Ore patches are rocky
                    ctx.fillStyle = color;
                    const richness = Math.min(1, tile.resourceAmount / 1000);
                    const numRocks = 3 + Math.floor(richness * 4);

                    for (let i = 0; i < numRocks; i++) {
                        const rx = screenX + offset + ((i * 7) % 3) * (size / 3);
                        const ry = screenY + offset + Math.floor((i * 11) % 3) * (size / 3);
                        const rsize = 6 + (i % 3) * 3;
                        ctx.beginPath();
                        ctx.arc(rx + rsize / 2, ry + rsize / 2, rsize / 2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }
        }
    }

    renderTrees(startX, startY, endX, endY) {
        const ctx = this.ctx;
        const world = this.game.world;

        // Get visible chunks and their trees
        const chunks = world.getVisibleChunks(
            this.game.camera.x,
            this.game.camera.y,
            this.canvas.width,
            this.canvas.height,
            this.game.camera.zoom
        );

        for (const chunk of chunks) {
            for (const tree of chunk.trees) {
                if (tree.x < startX || tree.x > endX || tree.y < startY || tree.y > endY) continue;

                const screenX = tree.x * TILE_SIZE + TILE_SIZE / 2;
                const screenY = tree.y * TILE_SIZE + TILE_SIZE / 2;

                // Tree trunk
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(screenX - 3, screenY - 5, 6, 15);

                // Tree foliage
                const size = tree.type === 'large' ? 20 : 14;
                ctx.fillStyle = tree.type === 'large' ? '#2E7D32' : '#388E3C';
                ctx.beginPath();
                ctx.arc(screenX, screenY - 10, size / 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    renderEntities() {
        const ctx = this.ctx;
        const entities = this.game.entityManager;

        // Render belts first (below everything)
        for (const belt of entities.belts) {
            this.renderBelt(belt);
        }

        // Render other entities
        for (const entity of entities.getAll()) {
            if (entity instanceof BeltEntity) continue; // Already rendered
            this.renderEntity(entity);
        }

        // Render items on belts
        for (const belt of entities.belts) {
            this.renderBeltItems(belt);
        }

        // Render inserter arms on top
        for (const inserter of entities.inserters) {
            this.renderInserterArm(inserter);
        }

        // Render power connections
        this.renderPowerConnections();
    }

    renderEntity(entity) {
        const ctx = this.ctx;
        const def = entity.getDefinition();
        if (!def) return;

        const x = entity.worldX;
        const y = entity.worldY;
        const w = entity.width * TILE_SIZE;
        const h = entity.height * TILE_SIZE;

        // Entity base
        ctx.fillStyle = def.color || '#888';
        ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

        // Entity-specific rendering
        if (entity instanceof MinerEntity) {
            this.renderMiner(entity);
        } else if (entity instanceof FurnaceEntity) {
            this.renderFurnace(entity);
        } else if (entity instanceof AssemblerEntity) {
            this.renderAssembler(entity);
        } else if (entity instanceof InserterEntity) {
            this.renderInserterBase(entity);
        } else if (entity instanceof ElectricPoleEntity) {
            this.renderPole(entity);
        } else if (entity instanceof TurretEntity) {
            this.renderTurret(entity);
        } else if (entity instanceof ContainerEntity) {
            this.renderContainer(entity);
        }

        // Direction indicator for rotatable buildings
        if (def.rotatable && entity.direction !== undefined) {
            this.renderDirectionIndicator(entity);
        }

        // Health bar if damaged
        if (entity.health < entity.maxHealth) {
            this.renderHealthBar(entity);
        }
    }

    renderBelt(belt) {
        const ctx = this.ctx;
        const x = belt.worldX;
        const y = belt.worldY;
        const size = TILE_SIZE;

        // Belt base
        ctx.fillStyle = belt.type === BuildingType.FAST_BELT ? '#cc3333' : '#D4A017';
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);

        // Belt animation lines - moves in belt direction
        const animOffset = (this.animationTime * belt.beltSpeed * 20) % 8;
        ctx.strokeStyle = '#8B7500';
        ctx.lineWidth = 2;

        ctx.save();
        ctx.translate(x + size / 2, y + size / 2);
        ctx.rotate(belt.direction * Math.PI / 2);
        ctx.translate(-size / 2, -size / 2);

        // Animated lines - subtract offset so lines move in direction of belt
        for (let i = -1; i < 5; i++) {
            const lineY = ((i * 8 - animOffset) % 32 + 32) % 32;
            ctx.beginPath();
            ctx.moveTo(4, lineY);
            ctx.lineTo(size - 4, lineY);
            ctx.stroke();
        }

        ctx.restore();

        // Direction arrow
        this.renderDirectionArrow(x + size / 2, y + size / 2, belt.direction, 8, '#666');
    }

    renderBeltItems(belt) {
        const ctx = this.ctx;
        const dir = belt.direction;
        const vec = DirectionVectors[dir];

        // Render items on both lanes
        const renderLane = (lane, offset) => {
            for (const item of lane) {
                const progress = item.progress;
                const itemX = belt.worldX + TILE_SIZE / 2 +
                    vec.x * (progress - 0.5) * TILE_SIZE +
                    (dir % 2 === 0 ? offset : 0);
                const itemY = belt.worldY + TILE_SIZE / 2 +
                    vec.y * (progress - 0.5) * TILE_SIZE +
                    (dir % 2 === 1 ? offset : 0);

                this.renderItemIcon(itemX, itemY, item.itemType, 10);
            }
        };

        renderLane(belt.leftLane, -6);
        renderLane(belt.rightLane, 6);
    }

    renderMiner(miner) {
        const ctx = this.ctx;
        const x = miner.worldX;
        const y = miner.worldY;
        const w = miner.width * TILE_SIZE;
        const h = miner.height * TILE_SIZE;

        // Mining animation (drill spinning)
        if (miner.active) {
            ctx.save();
            ctx.translate(x + w / 2, y + h / 2);
            ctx.rotate(this.animationTime * 3);
            ctx.fillStyle = '#444';
            ctx.fillRect(-8, -8, 16, 16);
            ctx.restore();
        }

        // Progress bar
        if (miner.miningProgress > 0) {
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(x + 4, y + h - 8, (w - 8) * miner.miningProgress, 4);
        }

        // Output direction indicator - yellow square on the output tile
        const outputPos = miner.getOutputPosition();
        const outX = outputPos.x * TILE_SIZE;
        const outY = outputPos.y * TILE_SIZE;

        // Draw yellow highlight on output tile
        ctx.fillStyle = 'rgba(255, 255, 0, 0.4)';
        ctx.fillRect(outX + 2, outY + 2, TILE_SIZE - 4, TILE_SIZE - 4);

        // Draw arrow from miner center to output
        ctx.strokeStyle = '#ff0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + w / 2, y + h / 2);
        ctx.lineTo(outX + TILE_SIZE / 2, outY + TILE_SIZE / 2);
        ctx.stroke();

        // Debug: log position
        console.log('Miner at', miner.tileX, miner.tileY, 'dir', miner.direction, 'output', outputPos);
    }

    renderFurnace(furnace) {
        const ctx = this.ctx;
        const x = furnace.worldX;
        const y = furnace.worldY;
        const w = furnace.width * TILE_SIZE;
        const h = furnace.height * TILE_SIZE;

        // Fire glow when active
        if (furnace.active) {
            const flicker = 0.8 + Math.sin(this.animationTime * 10) * 0.2;
            ctx.fillStyle = `rgba(255, 100, 0, ${0.5 * flicker})`;
            ctx.fillRect(x + w / 4, y + h / 4, w / 2, h / 2);
        }

        // Progress bar
        if (furnace.craftingProgress > 0 && furnace.currentRecipe) {
            const progress = furnace.craftingProgress / furnace.currentRecipe.time;
            ctx.fillStyle = '#FF9800';
            ctx.fillRect(x + 4, y + h - 8, (w - 8) * progress, 4);
        }
    }

    renderAssembler(assembler) {
        const ctx = this.ctx;
        const x = assembler.worldX;
        const y = assembler.worldY;
        const w = assembler.width * TILE_SIZE;
        const h = assembler.height * TILE_SIZE;

        // Gears when active
        if (assembler.active) {
            ctx.save();
            ctx.translate(x + w / 2, y + h / 2);
            ctx.rotate(this.animationTime * 2);
            ctx.strokeStyle = '#666';
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                ctx.moveTo(Math.cos(angle) * 10, Math.sin(angle) * 10);
                ctx.lineTo(Math.cos(angle) * 15, Math.sin(angle) * 15);
            }
            ctx.stroke();
            ctx.restore();
        }

        // Recipe icon
        if (assembler.recipe) {
            // Show recipe output icon
        }

        // Progress bar
        if (assembler.craftingProgress > 0 && assembler.currentRecipe) {
            const progress = assembler.craftingProgress / assembler.currentRecipe.time;
            ctx.fillStyle = '#2196F3';
            ctx.fillRect(x + 4, y + h - 8, (w - 8) * progress, 4);
        }
    }

    renderInserterBase(inserter) {
        const ctx = this.ctx;
        const x = inserter.worldX;
        const y = inserter.worldY;

        // Base platform
        ctx.fillStyle = '#555';
        ctx.fillRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);
    }

    renderInserterArm(inserter) {
        const ctx = this.ctx;
        const centerX = inserter.worldX + TILE_SIZE / 2;
        const centerY = inserter.worldY + TILE_SIZE / 2;

        const pickupPos = inserter.getPickupPosition();
        const dropPos = inserter.getDropPosition();

        // Calculate arm end position based on progress
        const progress = inserter.armProgress;
        const armEndX = centerX + (dropPos.x - inserter.tileX) * TILE_SIZE * progress +
            (pickupPos.x - inserter.tileX) * TILE_SIZE * (1 - progress);
        const armEndY = centerY + (dropPos.y - inserter.tileY) * TILE_SIZE * progress +
            (pickupPos.y - inserter.tileY) * TILE_SIZE * (1 - progress);

        // Draw arm
        ctx.strokeStyle = inserter.needsFuel ? '#8B4513' : '#FFD700';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(armEndX, armEndY);
        ctx.stroke();

        // Draw hand
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(armEndX, armEndY, 5, 0, Math.PI * 2);
        ctx.fill();

        // Draw held item
        if (inserter.heldItem) {
            this.renderItemIcon(armEndX, armEndY - 8, inserter.heldItem, 8);
        }
    }

    renderPole(pole) {
        const ctx = this.ctx;
        const x = pole.worldX + TILE_SIZE / 2;
        const y = pole.worldY + TILE_SIZE / 2;

        // Pole
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x - 3, y - 20, 6, 25);

        // Wire connections visual
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(x, y - 20, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    renderPowerConnections() {
        const ctx = this.ctx;
        const poles = this.game.entityManager.poles;

        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 1;

        for (const pole of poles) {
            const x1 = pole.worldX + TILE_SIZE / 2;
            const y1 = pole.worldY - 15;

            for (const connectedId of pole.connections) {
                const other = this.game.entityManager.getById(connectedId);
                if (!other || other.id < pole.id) continue; // Avoid drawing twice

                const x2 = other.worldX + TILE_SIZE / 2;
                const y2 = other.worldY - 15;

                // Catenary curve
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                const midX = (x1 + x2) / 2;
                const midY = Math.max(y1, y2) + 10;
                ctx.quadraticCurveTo(midX, midY, x2, y2);
                ctx.stroke();
            }
        }
    }

    renderTurret(turret) {
        const ctx = this.ctx;
        const x = turret.worldX;
        const y = turret.worldY;
        const w = turret.width * TILE_SIZE;
        const h = turret.height * TILE_SIZE;
        const centerX = x + w / 2;
        const centerY = y + h / 2;

        // Turret barrel
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(turret.aimAngle);

        ctx.fillStyle = turret.isLaser ? '#DC143C' : '#666';
        ctx.fillRect(0, -3, 20, 6);

        ctx.restore();
    }

    renderContainer(container) {
        const ctx = this.ctx;
        const x = container.worldX;
        const y = container.worldY;
        const size = TILE_SIZE;

        // Fill indicator
        const fillRatio = container.getTotalSlots() / container.inventorySize;
        if (fillRatio > 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(x + 4, y + size - 4 - fillRatio * (size - 8), size - 8, fillRatio * (size - 8));
        }
    }

    renderPlayer() {
        const ctx = this.ctx;
        const player = this.game.player;

        // Player body
        ctx.fillStyle = '#4a90d9';
        ctx.fillRect(player.x, player.y, player.width, player.height);

        // Direction indicator
        const dirVec = DirectionVectors[player.direction];
        const eyeX = player.x + player.width / 2 + dirVec.x * 5;
        const eyeY = player.y + player.height / 2 + dirVec.y * 5;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    renderGhost() {
        const player = this.game.player;
        if (!player.placementItem) return;

        const input = this.game.input;
        const building = Buildings[player.placementItem] ||
            this.getBuildingFromItem(player.placementItem);
        if (!building) return;

        const ctx = this.ctx;
        const tileX = input.mouseTileX;
        const tileY = input.mouseTileY;
        const x = tileX * TILE_SIZE;
        const y = tileY * TILE_SIZE;
        const w = building.width * TILE_SIZE;
        const h = building.height * TILE_SIZE;

        // Check if placement is valid
        const canPlace = this.game.entityManager.canPlace(
            tileX, tileY, building.width, building.height, this.game.world
        );

        // Ghost building
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = canPlace ? building.color : '#ff0000';
        ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

        // Direction indicator
        if (building.rotatable) {
            this.renderDirectionArrow(
                x + w / 2, y + h / 2,
                player.placementRotation,
                Math.min(w, h) / 3,
                '#fff'
            );
        }

        ctx.globalAlpha = 1;
    }

    renderSelection() {
        const input = this.game.input;
        const ctx = this.ctx;

        // Highlight tile under cursor
        const x = input.mouseTileX * TILE_SIZE;
        const y = input.mouseTileY * TILE_SIZE;

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

        // Mining progress bar
        if (this.game.miningTarget && this.game.miningProgress > 0) {
            const mx = this.game.miningTarget.x * TILE_SIZE;
            const my = this.game.miningTarget.y * TILE_SIZE;

            // Background
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(mx, my - 10, TILE_SIZE, 8);

            // Progress
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(mx + 1, my - 9, (TILE_SIZE - 2) * this.game.miningProgress, 6);

            // Border
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.strokeRect(mx, my - 10, TILE_SIZE, 8);
        }
    }

    renderDirectionIndicator(entity) {
        const ctx = this.ctx;
        const x = entity.worldX + entity.width * TILE_SIZE / 2;
        const y = entity.worldY + entity.height * TILE_SIZE / 2;

        this.renderDirectionArrow(x, y, entity.direction, 10, '#fff');
    }

    renderDirectionArrow(x, y, direction, size, color) {
        const ctx = this.ctx;
        const vec = DirectionVectors[direction];

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(direction * Math.PI / 2);

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.6, size * 0.5);
        ctx.lineTo(-size * 0.6, size * 0.5);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    renderHealthBar(entity) {
        const ctx = this.ctx;
        const x = entity.worldX;
        const y = entity.worldY - 8;
        const w = entity.width * TILE_SIZE;
        const healthRatio = entity.health / entity.maxHealth;

        ctx.fillStyle = '#333';
        ctx.fillRect(x, y, w, 4);

        ctx.fillStyle = healthRatio > 0.5 ? '#4CAF50' : healthRatio > 0.25 ? '#FF9800' : '#f44336';
        ctx.fillRect(x, y, w * healthRatio, 4);
    }

    renderItemIcon(x, y, itemType, size) {
        const ctx = this.ctx;
        const item = Items[itemType];
        if (!item) return;

        ctx.fillStyle = item.color || '#888';
        ctx.beginPath();
        ctx.arc(x, y, size / 2, 0, Math.PI * 2);
        ctx.fill();

        // Small border
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    renderMinimap() {
        const ctx = this.ctx;
        const minimapSize = 200;
        const padding = 20;
        const x = this.canvas.width - minimapSize - padding;
        const y = padding;

        // Background
        ctx.fillStyle = 'rgba(30, 30, 30, 0.9)';
        ctx.fillRect(x, y, minimapSize, minimapSize);

        // Border
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, minimapSize, minimapSize);

        // Simple minimap rendering
        const scale = 0.5; // tiles per pixel
        const player = this.game.player;
        const centerTileX = player.tileX;
        const centerTileY = player.tileY;
        const radius = Math.floor(minimapSize / 2 * scale);

        for (let dy = -radius; dy <= radius; dy++) {
            for (let dx = -radius; dx <= radius; dx++) {
                const tileX = centerTileX + dx;
                const tileY = centerTileY + dy;
                const tile = this.game.world.getTile(tileX, tileY);

                const px = x + minimapSize / 2 + dx / scale;
                const py = y + minimapSize / 2 + dy / scale;

                // Terrain
                ctx.fillStyle = this.terrainColors[tile.terrain];
                ctx.fillRect(px, py, 1 / scale, 1 / scale);

                // Resources
                if (tile.hasResource()) {
                    ctx.fillStyle = this.resourceColors[tile.resource];
                    ctx.fillRect(px, py, 1 / scale, 1 / scale);
                }
            }
        }

        // Entities on minimap
        for (const entity of this.game.entityManager.getAll()) {
            const dx = entity.tileX - centerTileX;
            const dy = entity.tileY - centerTileY;
            if (Math.abs(dx) > radius || Math.abs(dy) > radius) continue;

            const px = x + minimapSize / 2 + dx / scale;
            const py = y + minimapSize / 2 + dy / scale;

            ctx.fillStyle = entity.getDefinition()?.color || '#888';
            ctx.fillRect(px, py, entity.width / scale, entity.height / scale);
        }

        // Player indicator
        ctx.fillStyle = '#4a90d9';
        ctx.beginPath();
        ctx.arc(x + minimapSize / 2, y + minimapSize / 2, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    adjustBrightness(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.min(255, Math.max(0, parseInt(hex.substr(0, 2), 16) + amount * 255));
        const g = Math.min(255, Math.max(0, parseInt(hex.substr(2, 2), 16) + amount * 255));
        const b = Math.min(255, Math.max(0, parseInt(hex.substr(4, 2), 16) + amount * 255));
        return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
    }

    getBuildingFromItem(itemType) {
        // Map item types to building definitions
        const buildingType = ItemToBuilding[itemType];
        return buildingType ? Buildings[buildingType] : null;
    }
}
