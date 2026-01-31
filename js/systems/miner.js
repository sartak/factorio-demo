// Miner system - handles resource extraction
import { Items, isFuel } from '../../data/items.js';
import { ResourceToItem } from '../world.js';
import { MinerEntity, BeltEntity, ContainerEntity } from '../entities.js';
import { BuildingType } from '../../data/buildings.js';

export class MinerSystem {
    constructor(game) {
        this.game = game;
    }

    update(deltaTime) {
        for (const miner of this.game.entityManager.miners) {
            this.updateMiner(miner, deltaTime);
        }
    }

    updateMiner(miner, deltaTime) {
        // Check fuel for burner miners
        if (miner.needsFuel) {
            if (miner.fuelEnergy <= 0) {
                // Try to consume fuel
                for (const [itemType, count] of miner.fuelBuffer) {
                    if (count > 0 && isFuel(itemType)) {
                        miner.fuelBuffer.set(itemType, count - 1);
                        if (count - 1 <= 0) miner.fuelBuffer.delete(itemType);
                        miner.fuelEnergy = Items[itemType].fuelValue;
                        break;
                    }
                }
            }
            if (miner.fuelEnergy <= 0) {
                miner.active = false;
                return;
            }
        }

        // Check power for electric miners
        if (!miner.needsFuel && !miner.powered) {
            miner.active = false;
            return;
        }

        // Check output buffer - don't mine if full
        let totalOutput = 0;
        for (const [_, count] of miner.outputBuffer) {
            totalOutput += count;
        }
        if (totalOutput >= 5) {
            miner.active = false;
            return;
        }

        // Find resource in mining area
        const area = miner.getMiningArea();
        let foundResource = null;
        let resourceTile = null;

        for (let dy = 0; dy < area.height; dy++) {
            for (let dx = 0; dx < area.width; dx++) {
                const tile = this.game.world.getTile(area.x + dx, area.y + dy);
                if (tile.hasResource()) {
                    foundResource = tile.resource;
                    resourceTile = tile;
                    break;
                }
            }
            if (foundResource) break;
        }

        if (!foundResource) {
            miner.active = false;
            return;
        }

        // Mining in progress
        miner.active = true;
        const miningSpeed = miner.miningSpeed * miner.powerSatisfaction;
        miner.miningProgress += deltaTime * miningSpeed;

        // Consume fuel while mining
        if (miner.needsFuel) {
            miner.fuelEnergy -= deltaTime * 100;
        }

        // Complete mining cycle
        if (miner.miningProgress >= 1) {
            miner.miningProgress = 0;

            // Extract resource
            const mined = resourceTile.mineResource(1);
            if (mined > 0) {
                const itemType = ResourceToItem[foundResource];
                if (itemType) {
                    // Try to output directly to belt or container
                    const outputPos = miner.getOutputPosition();
                    const target = this.game.entityManager.getAtTile(outputPos.x, outputPos.y);

                    let outputted = false;

                    if (target instanceof BeltEntity) {
                        outputted = this.game.beltSystem.addItemToBelt(target, itemType);
                    } else if (target instanceof ContainerEntity) {
                        if (!target.isFull()) {
                            target.addItem(itemType, 1);
                            outputted = true;
                        }
                    }

                    if (!outputted) {
                        // Store in output buffer for inserter pickup
                        const current = miner.outputBuffer.get(itemType) || 0;
                        miner.outputBuffer.set(itemType, current + 1);
                    }
                }
            }
        }
    }
}
