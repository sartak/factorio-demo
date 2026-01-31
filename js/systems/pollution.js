// Pollution system - handles pollution spread and absorption
import { tileToChunk, CHUNK_SIZE } from '../utils.js';
import { TerrainType } from '../world.js';
import { MinerEntity, FurnaceEntity, AssemblerEntity, BoilerEntity } from '../entities.js';

export class PollutionSystem {
    constructor(game) {
        this.game = game;
        this.chunkPollution = new Map(); // "cx,cy" -> pollution value
        this.diffusionRate = 0.02; // Percentage that spreads to neighbors per second
        this.absorptionRate = 0.01; // Base absorption per second
    }

    update(deltaTime) {
        // Generate pollution from entities
        this.generatePollution(deltaTime);

        // Spread pollution between chunks
        this.spreadPollution(deltaTime);

        // Absorb pollution (trees, water)
        this.absorbPollution(deltaTime);
    }

    getChunkKey(cx, cy) {
        return `${cx},${cy}`;
    }

    getPollution(cx, cy) {
        return this.chunkPollution.get(this.getChunkKey(cx, cy)) || 0;
    }

    setPollution(cx, cy, value) {
        this.chunkPollution.set(this.getChunkKey(cx, cy), Math.max(0, value));
    }

    addPollution(cx, cy, amount) {
        const current = this.getPollution(cx, cy);
        this.setPollution(cx, cy, current + amount);
    }

    generatePollution(deltaTime) {
        const entities = this.game.entityManager;

        // Miners generate pollution when active
        for (const miner of entities.miners) {
            if (miner.active) {
                const def = miner.getDefinition();
                const pollution = (def?.pollution || 0) * deltaTime / 60;
                const chunk = tileToChunk(miner.tileX, miner.tileY);
                this.addPollution(chunk.x, chunk.y, pollution);
            }
        }

        // Furnaces generate pollution when active
        for (const furnace of entities.furnaces) {
            if (furnace.active) {
                const def = furnace.getDefinition();
                const pollution = (def?.pollution || 0) * deltaTime / 60;
                const chunk = tileToChunk(furnace.tileX, furnace.tileY);
                this.addPollution(chunk.x, chunk.y, pollution);
            }
        }

        // Assemblers generate pollution when active
        for (const assembler of entities.assemblers) {
            if (assembler.active) {
                const def = assembler.getDefinition();
                const pollution = (def?.pollution || 0) * deltaTime / 60;
                const chunk = tileToChunk(assembler.tileX, assembler.tileY);
                this.addPollution(chunk.x, chunk.y, pollution);
            }
        }

        // Boilers generate significant pollution
        for (const entity of entities.getAll()) {
            if (entity instanceof BoilerEntity && entity.active) {
                const def = entity.getDefinition();
                const pollution = (def?.pollution || 0) * deltaTime / 60;
                const chunk = tileToChunk(entity.tileX, entity.tileY);
                this.addPollution(chunk.x, chunk.y, pollution);
            }
        }
    }

    spreadPollution(deltaTime) {
        const newPollution = new Map();

        // Copy current values
        for (const [key, value] of this.chunkPollution) {
            newPollution.set(key, value);
        }

        // Spread to neighbors
        for (const [key, value] of this.chunkPollution) {
            if (value <= 0.1) continue; // Skip negligible pollution

            const [cx, cy] = key.split(',').map(Number);
            const spreadAmount = value * this.diffusionRate * deltaTime;

            // Spread to 4 adjacent chunks
            const neighbors = [
                [cx - 1, cy], [cx + 1, cy],
                [cx, cy - 1], [cx, cy + 1]
            ];

            for (const [nx, ny] of neighbors) {
                const neighborKey = this.getChunkKey(nx, ny);
                const current = newPollution.get(neighborKey) || 0;
                newPollution.set(neighborKey, current + spreadAmount / 4);
            }

            // Remove spread amount from source
            const sourceValue = newPollution.get(key) || 0;
            newPollution.set(key, sourceValue - spreadAmount);
        }

        this.chunkPollution = newPollution;
    }

    absorbPollution(deltaTime) {
        const world = this.game.world;

        for (const [key, value] of this.chunkPollution) {
            if (value <= 0) continue;

            const [cx, cy] = key.split(',').map(Number);

            // Count trees and water tiles in chunk
            let treeCount = 0;
            let waterCount = 0;

            // Check if chunk is loaded
            const chunkKey = world.getChunkKey(cx, cy);
            if (world.chunks.has(chunkKey)) {
                const chunk = world.chunks.get(chunkKey);
                treeCount = chunk.trees.length;

                // Count water tiles
                for (let ly = 0; ly < CHUNK_SIZE; ly++) {
                    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
                        const tile = chunk.getTile(lx, ly);
                        if (tile.terrain === TerrainType.WATER) {
                            waterCount++;
                        }
                    }
                }
            }

            // Calculate absorption
            const treeAbsorption = treeCount * 0.01 * deltaTime;
            const waterAbsorption = waterCount * 0.005 * deltaTime;
            const baseAbsorption = value * this.absorptionRate * deltaTime;
            const totalAbsorption = treeAbsorption + waterAbsorption + baseAbsorption;

            this.setPollution(cx, cy, value - totalAbsorption);
        }

        // Clean up zero/negative entries
        for (const [key, value] of this.chunkPollution) {
            if (value <= 0) {
                this.chunkPollution.delete(key);
            }
        }
    }

    getTotalPollution() {
        let total = 0;
        for (const value of this.chunkPollution.values()) {
            total += value;
        }
        return total;
    }

    getPollutionAtPlayer() {
        const player = this.game.player;
        const chunk = tileToChunk(player.tileX, player.tileY);
        return this.getPollution(chunk.x, chunk.y);
    }
}
