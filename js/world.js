// World and chunk management
import {
    TILE_SIZE, CHUNK_SIZE, CHUNK_PIXELS,
    SimplexNoise, SeededRandom,
    tileToChunk, chunkToTile, localTileInChunk
} from './utils.js';
import { ItemType } from '../data/items.js';

export const TerrainType = {
    GRASS: 'grass',
    WATER: 'water',
    SAND: 'sand',
    DIRT: 'dirt'
};

export const ResourceType = {
    IRON_ORE: 'iron-ore',
    COPPER_ORE: 'copper-ore',
    COAL: 'coal',
    STONE: 'stone',
    CRUDE_OIL: 'crude-oil'
};

export const ResourceToItem = {
    [ResourceType.IRON_ORE]: ItemType.IRON_ORE,
    [ResourceType.COPPER_ORE]: ItemType.COPPER_ORE,
    [ResourceType.COAL]: ItemType.COAL,
    [ResourceType.STONE]: ItemType.STONE,
    [ResourceType.CRUDE_OIL]: ItemType.CRUDE_OIL
};

const TerrainColors = {
    [TerrainType.GRASS]: ['#3d6b2e', '#3a6529', '#366025', '#3d6b2e'],
    [TerrainType.WATER]: ['#2b5d8b', '#2a5a87', '#285583', '#2b5d8b'],
    [TerrainType.SAND]: ['#c9b57a', '#c5b176', '#c1ad72', '#c9b57a'],
    [TerrainType.DIRT]: ['#6b5344', '#665040', '#614c3c', '#6b5344']
};

const ResourceColors = {
    [ResourceType.IRON_ORE]: '#8B9DC3',
    [ResourceType.COPPER_ORE]: '#E87D3E',
    [ResourceType.COAL]: '#2C2C2C',
    [ResourceType.STONE]: '#B5A087',
    [ResourceType.CRUDE_OIL]: '#1a1a1a'
};

export class Tile {
    constructor(terrain = TerrainType.GRASS, resource = null, resourceAmount = 0) {
        this.terrain = terrain;
        this.resource = resource;
        this.resourceAmount = resourceAmount;
        this.pollution = 0;
        this.entity = null; // Building placed on this tile
        this.decorations = []; // Trees, rocks, etc.
    }

    hasResource() {
        return this.resource !== null && this.resourceAmount > 0;
    }

    mineResource(amount = 1) {
        if (this.hasResource()) {
            const mined = Math.min(amount, this.resourceAmount);
            this.resourceAmount -= mined;
            if (this.resourceAmount <= 0) {
                this.resource = null;
                this.resourceAmount = 0;
            }
            return mined;
        }
        return 0;
    }
}

export class Chunk {
    constructor(chunkX, chunkY) {
        this.x = chunkX;
        this.y = chunkY;
        this.tiles = new Array(CHUNK_SIZE * CHUNK_SIZE);
        this.entities = new Set();
        this.pollution = 0;
        this.trees = [];
        this.generated = false;
    }

    getTile(localX, localY) {
        return this.tiles[localY * CHUNK_SIZE + localX];
    }

    setTile(localX, localY, tile) {
        this.tiles[localY * CHUNK_SIZE + localX] = tile;
    }

    getWorldPosition() {
        return chunkToTile(this.x, this.y);
    }
}

export class World {
    constructor(seed = Date.now()) {
        this.seed = seed;
        this.chunks = new Map();
        this.terrainNoise = new SimplexNoise(seed);
        this.resourceNoise = new SimplexNoise(seed + 1);
        this.treeNoise = new SimplexNoise(seed + 2);
        this.random = new SeededRandom(seed);

        // Resource generation parameters
        this.resourceScales = {
            [ResourceType.IRON_ORE]: 0.03,
            [ResourceType.COPPER_ORE]: 0.025,
            [ResourceType.COAL]: 0.02,
            [ResourceType.STONE]: 0.015,
            [ResourceType.CRUDE_OIL]: 0.005
        };

        // Distance from spawn for resource spawning
        this.resourceDistances = {
            [ResourceType.IRON_ORE]: 10,
            [ResourceType.COPPER_ORE]: 20,
            [ResourceType.COAL]: 10,
            [ResourceType.STONE]: 10,
            [ResourceType.CRUDE_OIL]: 80
        };
    }

    getChunkKey(chunkX, chunkY) {
        return `${chunkX},${chunkY}`;
    }

    getChunk(chunkX, chunkY) {
        const key = this.getChunkKey(chunkX, chunkY);
        if (!this.chunks.has(key)) {
            const chunk = new Chunk(chunkX, chunkY);
            this.generateChunk(chunk);
            this.chunks.set(key, chunk);
        }
        return this.chunks.get(key);
    }

    getTile(tileX, tileY) {
        const chunkPos = tileToChunk(tileX, tileY);
        const chunk = this.getChunk(chunkPos.x, chunkPos.y);
        const local = localTileInChunk(tileX, tileY);
        return chunk.getTile(local.x, local.y);
    }

    setTile(tileX, tileY, tile) {
        const chunkPos = tileToChunk(tileX, tileY);
        const chunk = this.getChunk(chunkPos.x, chunkPos.y);
        const local = localTileInChunk(tileX, tileY);
        chunk.setTile(local.x, local.y, tile);
    }

    generateChunk(chunk) {
        const worldStartX = chunk.x * CHUNK_SIZE;
        const worldStartY = chunk.y * CHUNK_SIZE;

        // Generate terrain
        for (let ly = 0; ly < CHUNK_SIZE; ly++) {
            for (let lx = 0; lx < CHUNK_SIZE; lx++) {
                const wx = worldStartX + lx;
                const wy = worldStartY + ly;

                const terrain = this.generateTerrain(wx, wy);
                const tile = new Tile(terrain);

                // Generate resources
                if (terrain === TerrainType.GRASS || terrain === TerrainType.DIRT) {
                    const resource = this.generateResource(wx, wy);
                    if (resource) {
                        tile.resource = resource.type;
                        tile.resourceAmount = resource.amount;
                    }
                }

                chunk.setTile(lx, ly, tile);
            }
        }

        // Generate trees
        this.generateTrees(chunk);

        chunk.generated = true;
    }

    generateTerrain(x, y) {
        // Use multiple octaves for more natural terrain
        const elevation = this.terrainNoise.octaveNoise2D(x * 0.02, y * 0.02, 4, 0.5);
        const moisture = this.terrainNoise.octaveNoise2D((x + 1000) * 0.015, (y + 1000) * 0.015, 3, 0.5);

        // Create varied terrain
        if (elevation < -0.3) {
            return TerrainType.WATER;
        } else if (elevation < -0.1 && moisture < 0.2) {
            return TerrainType.SAND;
        } else if (elevation > 0.3 || moisture < -0.3) {
            return TerrainType.DIRT;
        } else {
            return TerrainType.GRASS;
        }
    }

    generateResource(x, y) {
        const distFromSpawn = Math.sqrt(x * x + y * y);

        // Check each resource type
        const resourceTypes = [
            ResourceType.IRON_ORE,
            ResourceType.COPPER_ORE,
            ResourceType.COAL,
            ResourceType.STONE,
            ResourceType.CRUDE_OIL
        ];

        for (const resourceType of resourceTypes) {
            const minDist = this.resourceDistances[resourceType];

            // Different noise offset for each resource
            const offset = Object.keys(ResourceType).indexOf(resourceType) * 1000;
            const noise = this.resourceNoise.octaveNoise2D(
                (x + offset) * this.resourceScales[resourceType],
                (y + offset) * this.resourceScales[resourceType],
                3, 0.5
            );

            // Resource spawns in patches where noise is high
            const threshold = resourceType === ResourceType.CRUDE_OIL ? 0.7 : 0.5;

            if (noise > threshold && (distFromSpawn > minDist || distFromSpawn < 5)) {
                // Guarantee some resources near spawn
                const richness = (noise - threshold) / (1 - threshold);
                const amount = resourceType === ResourceType.CRUDE_OIL
                    ? Math.floor(50000 + richness * 100000)
                    : Math.floor(100 + richness * 2000);

                return { type: resourceType, amount };
            }
        }

        return null;
    }

    generateTrees(chunk) {
        const worldStartX = chunk.x * CHUNK_SIZE;
        const worldStartY = chunk.y * CHUNK_SIZE;

        for (let ly = 0; ly < CHUNK_SIZE; ly++) {
            for (let lx = 0; lx < CHUNK_SIZE; lx++) {
                const wx = worldStartX + lx;
                const wy = worldStartY + ly;
                const tile = chunk.getTile(lx, ly);

                if (tile.terrain !== TerrainType.GRASS) continue;
                if (tile.resource) continue;

                const treeNoise = this.treeNoise.noise2D(wx * 0.1, wy * 0.1);
                const density = this.treeNoise.noise2D(wx * 0.02, wy * 0.02);

                if (treeNoise > 0.3 && density > 0) {
                    chunk.trees.push({
                        x: wx,
                        y: wy,
                        type: treeNoise > 0.6 ? 'large' : 'small',
                        health: treeNoise > 0.6 ? 50 : 20
                    });
                }
            }
        }
    }

    getVisibleChunks(cameraX, cameraY, viewWidth, viewHeight, zoom) {
        const startTileX = Math.floor((cameraX - viewWidth / 2 / zoom) / TILE_SIZE);
        const startTileY = Math.floor((cameraY - viewHeight / 2 / zoom) / TILE_SIZE);
        const endTileX = Math.ceil((cameraX + viewWidth / 2 / zoom) / TILE_SIZE);
        const endTileY = Math.ceil((cameraY + viewHeight / 2 / zoom) / TILE_SIZE);

        const startChunk = tileToChunk(startTileX, startTileY);
        const endChunk = tileToChunk(endTileX, endTileY);

        const visibleChunks = [];
        for (let cy = startChunk.y - 1; cy <= endChunk.y + 1; cy++) {
            for (let cx = startChunk.x - 1; cx <= endChunk.x + 1; cx++) {
                visibleChunks.push(this.getChunk(cx, cy));
            }
        }

        return visibleChunks;
    }

    isWater(tileX, tileY) {
        return this.getTile(tileX, tileY).terrain === TerrainType.WATER;
    }

    canBuild(tileX, tileY, width = 1, height = 1) {
        for (let dy = 0; dy < height; dy++) {
            for (let dx = 0; dx < width; dx++) {
                const tile = this.getTile(tileX + dx, tileY + dy);
                if (tile.terrain === TerrainType.WATER) return false;
                if (tile.entity) return false;
            }
        }
        return true;
    }

    getTerrainColor(terrain, x, y) {
        const colors = TerrainColors[terrain];
        const index = Math.abs((x * 7 + y * 13) % colors.length);
        return colors[index];
    }

    getResourceColor(resourceType) {
        return ResourceColors[resourceType];
    }
}
