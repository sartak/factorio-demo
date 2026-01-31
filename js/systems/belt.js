// Belt system - handles item movement on transport belts
import { Direction, DirectionVectors } from '../utils.js';
import { BeltEntity, UndergroundBeltEntity, SplitterEntity } from '../entities.js';

export class BeltSystem {
    constructor(game) {
        this.game = game;
    }

    update(deltaTime) {
        const entities = this.game.entityManager;

        // Update belt connections
        this.updateConnections();

        // Move items on belts
        for (const belt of entities.belts) {
            this.updateBelt(belt, deltaTime);
        }
    }

    updateConnections() {
        const entities = this.game.entityManager;

        for (const belt of entities.belts) {
            // Find next belt
            const outputPos = belt.getOutputPosition();
            const nextEntity = entities.getAtTile(outputPos.x, outputPos.y);

            if (nextEntity instanceof BeltEntity) {
                belt.nextBelt = nextEntity;
                // Check if it's a curve
                const inputDir = (belt.direction + 2) % 4;
                if (nextEntity.direction !== belt.direction) {
                    belt.isCurve = false;
                    nextEntity.isCurve = true;
                    if ((inputDir + 1) % 4 === nextEntity.direction) {
                        nextEntity.curveDirection = 1; // Right turn
                    } else {
                        nextEntity.curveDirection = -1; // Left turn
                    }
                } else {
                    nextEntity.isCurve = false;
                    nextEntity.curveDirection = 0;
                }
            } else {
                belt.nextBelt = null;
            }

            // Find previous belt
            const inputPos = belt.getInputPosition();
            const prevEntity = entities.getAtTile(inputPos.x, inputPos.y);

            if (prevEntity instanceof BeltEntity) {
                belt.prevBelt = prevEntity;
            } else {
                belt.prevBelt = null;
            }
        }
    }

    updateBelt(belt, deltaTime) {
        const moveSpeed = belt.beltSpeed * deltaTime;

        // Update both lanes
        this.updateLane(belt, belt.leftLane, 'left', moveSpeed);
        this.updateLane(belt, belt.rightLane, 'right', moveSpeed);
    }

    updateLane(belt, lane, laneName, moveSpeed) {
        // Sort by progress (furthest along first)
        lane.sort((a, b) => b.progress - a.progress);

        for (let i = 0; i < lane.length; i++) {
            const item = lane[i];
            let newProgress = item.progress + moveSpeed;

            // Check collision with item ahead
            if (i > 0) {
                const ahead = lane[i - 1];
                const minGap = 0.25; // Minimum gap between items
                if (newProgress > ahead.progress - minGap) {
                    newProgress = ahead.progress - minGap;
                }
            }

            // Check if item should transfer to next belt
            if (newProgress >= 1) {
                if (belt.nextBelt) {
                    // Check if next belt can accept item
                    const nextLane = laneName === 'left' ? belt.nextBelt.leftLane : belt.nextBelt.rightLane;
                    const canTransfer = nextLane.length === 0 ||
                        nextLane[nextLane.length - 1].progress > 0.25;

                    if (canTransfer && nextLane.length < 4) {
                        // Transfer to next belt
                        lane.splice(i, 1);
                        i--;
                        belt.nextBelt.addItem(item.itemType, laneName, 0);
                    } else {
                        // Blocked - stay at end
                        item.progress = 1;
                    }
                } else {
                    // No next belt - item waits at end
                    item.progress = 1;
                }
            } else {
                item.progress = Math.max(0, newProgress);
            }
        }
    }

    // Add item to belt from an inserter or other source
    addItemToBelt(belt, itemType, preferredLane = null) {
        // Choose lane with fewer items, or preferred lane
        let lane = preferredLane;
        if (!lane) {
            lane = belt.leftLane.length <= belt.rightLane.length ? 'left' : 'right';
        }

        return belt.addItem(itemType, lane, 0);
    }

    // Remove item from belt (for inserter pickup)
    removeItemFromBelt(belt, lane = null) {
        // Get item from the end of the belt (progress closest to 1)
        if (lane) {
            const laneArray = lane === 'left' ? belt.leftLane : belt.rightLane;
            const item = laneArray.find(i => i.progress >= 0.9);
            if (item) {
                const idx = laneArray.indexOf(item);
                laneArray.splice(idx, 1);
                return item.itemType;
            }
        } else {
            // Check both lanes
            for (const laneName of ['left', 'right']) {
                const result = this.removeItemFromBelt(belt, laneName);
                if (result) return result;
            }
        }
        return null;
    }

    // Get item at end of belt without removing
    peekItemOnBelt(belt) {
        for (const lane of [belt.leftLane, belt.rightLane]) {
            const item = lane.find(i => i.progress >= 0.9);
            if (item) return item.itemType;
        }
        return null;
    }
}
