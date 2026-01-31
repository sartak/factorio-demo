// Inserter system - handles item transfer between entities
import { Direction } from '../utils.js';
import { Items, isFuel } from '../../data/items.js';
import {
    InserterEntity, BeltEntity, ContainerEntity, MinerEntity,
    FurnaceEntity, AssemblerEntity
} from '../entities.js';

export class InserterSystem {
    constructor(game) {
        this.game = game;
    }

    update(deltaTime) {
        for (const inserter of this.game.entityManager.inserters) {
            this.updateInserter(inserter, deltaTime);
        }
    }

    updateInserter(inserter, deltaTime) {
        // Check fuel for burner inserters
        if (inserter.needsFuel) {
            if (inserter.fuelEnergy <= 0) {
                // Try to consume fuel
                for (const [itemType, count] of inserter.fuelBuffer) {
                    if (count > 0 && isFuel(itemType)) {
                        inserter.fuelBuffer.set(itemType, count - 1);
                        inserter.fuelEnergy = Items[itemType].fuelValue;
                        break;
                    }
                }
            }
            if (inserter.fuelEnergy <= 0) {
                inserter.active = false;
                return;
            }
            inserter.fuelEnergy -= deltaTime * 50; // Consume fuel while operating
        }

        // Check power for electric inserters
        if (!inserter.needsFuel && !inserter.powered) {
            inserter.active = false;
            return;
        }

        const speed = inserter.inserterSpeed * inserter.powerSatisfaction;

        // Arm movement
        if (inserter.heldItem) {
            // Moving to drop position
            inserter.armProgress += deltaTime * speed;

            if (inserter.armProgress >= 1) {
                // Try to drop item
                const dropped = this.dropItem(inserter);
                if (dropped) {
                    inserter.heldItem = null;
                    inserter.heldCount = 0;
                    inserter.armDirection = -1;
                } else {
                    inserter.armProgress = 1; // Wait at drop position
                }
            }
        } else {
            // Moving to pickup position
            inserter.armProgress -= deltaTime * speed;

            if (inserter.armProgress <= 0) {
                // Try to pick up item
                const picked = this.pickupItem(inserter);
                if (picked) {
                    inserter.heldItem = picked;
                    inserter.heldCount = 1;
                    inserter.armDirection = 1;
                }
                inserter.armProgress = 0;
            }
        }

        inserter.active = inserter.heldItem !== null || inserter.armProgress > 0;
    }

    pickupItem(inserter) {
        const pickupPos = inserter.getPickupPosition();
        const source = this.game.entityManager.getAtTile(pickupPos.x, pickupPos.y);

        if (!source) {
            // Check if there's a resource to mine by hand? No, inserters don't mine
            return null;
        }

        // Pick from belt
        if (source instanceof BeltEntity) {
            return this.game.beltSystem.removeItemFromBelt(source);
        }

        // Pick from container/chest
        if (source instanceof ContainerEntity) {
            const item = source.getFirstItem();
            if (item) {
                source.removeItem(item, 1);
                return item;
            }
        }

        // Pick from miner output
        if (source instanceof MinerEntity) {
            for (const [itemType, count] of source.outputBuffer) {
                if (count > 0) {
                    source.outputBuffer.set(itemType, count - 1);
                    if (count - 1 <= 0) source.outputBuffer.delete(itemType);
                    return itemType;
                }
            }
        }

        // Pick from furnace output
        if (source instanceof FurnaceEntity) {
            for (const [itemType, count] of source.outputBuffer) {
                if (count > 0) {
                    source.outputBuffer.set(itemType, count - 1);
                    if (count - 1 <= 0) source.outputBuffer.delete(itemType);
                    return itemType;
                }
            }
        }

        // Pick from assembler output
        if (source instanceof AssemblerEntity) {
            for (const [itemType, count] of source.outputBuffer) {
                if (count > 0) {
                    source.outputBuffer.set(itemType, count - 1);
                    if (count - 1 <= 0) source.outputBuffer.delete(itemType);
                    return itemType;
                }
            }
        }

        return null;
    }

    dropItem(inserter) {
        const dropPos = inserter.getDropPosition();
        const target = this.game.entityManager.getAtTile(dropPos.x, dropPos.y);
        const itemType = inserter.heldItem;

        if (!target) return false;

        // Drop onto belt
        if (target instanceof BeltEntity) {
            return this.game.beltSystem.addItemToBelt(target, itemType);
        }

        // Drop into container
        if (target instanceof ContainerEntity) {
            if (!target.isFull()) {
                target.addItem(itemType, 1);
                return true;
            }
        }

        // Drop into furnace
        if (target instanceof FurnaceEntity) {
            // Check if it's fuel or smeltable
            if (isFuel(itemType)) {
                const current = target.fuelBuffer.get(itemType) || 0;
                if (current < 5) { // Limit fuel buffer
                    target.fuelBuffer.set(itemType, current + 1);
                    return true;
                }
            } else if (target.canAcceptInput(itemType)) {
                const current = target.inputBuffer.get(itemType) || 0;
                if (current < 5) { // Limit input buffer
                    target.inputBuffer.set(itemType, current + 1);
                    return true;
                }
            }
        }

        // Drop into assembler
        if (target instanceof AssemblerEntity) {
            if (target.recipe) {
                const recipe = this.game.getRecipe(target.recipe);
                if (recipe) {
                    const needed = recipe.inputs.find(i => i.item === itemType);
                    if (needed) {
                        const current = target.inputBuffer.get(itemType) || 0;
                        if (current < needed.count * 2) { // Buffer up to 2x recipe needs
                            target.inputBuffer.set(itemType, current + 1);
                            return true;
                        }
                    }
                }
            }
        }

        // Drop into miner (fuel)
        if (target instanceof MinerEntity && target.needsFuel) {
            if (isFuel(itemType)) {
                const current = target.fuelBuffer.get(itemType) || 0;
                if (current < 5) {
                    target.fuelBuffer.set(itemType, current + 1);
                    return true;
                }
            }
        }

        // Drop into burner inserter (fuel)
        if (target instanceof InserterEntity && target.needsFuel) {
            if (isFuel(itemType)) {
                const current = target.fuelBuffer.get(itemType) || 0;
                if (current < 2) {
                    target.fuelBuffer.set(itemType, current + 1);
                    return true;
                }
            }
        }

        return false;
    }
}
