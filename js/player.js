// Player state and inventory
import { TILE_SIZE, Direction } from './utils.js';
import { Items, ItemType, getStackSize } from '../data/items.js';

export class Inventory {
    constructor(size = 40) {
        this.size = size;
        this.items = new Map(); // itemType -> count
    }

    getItemCount(itemType) {
        return this.items.get(itemType) || 0;
    }

    hasItem(itemType, count = 1) {
        return this.getItemCount(itemType) >= count;
    }

    addItem(itemType, count = 1) {
        const current = this.getItemCount(itemType);
        this.items.set(itemType, current + count);
        return count;
    }

    removeItem(itemType, count = 1) {
        const current = this.getItemCount(itemType);
        const toRemove = Math.min(count, current);
        if (toRemove > 0) {
            const newCount = current - toRemove;
            if (newCount <= 0) {
                this.items.delete(itemType);
            } else {
                this.items.set(itemType, newCount);
            }
        }
        return toRemove;
    }

    getSlots() {
        const slots = [];
        for (const [itemType, count] of this.items) {
            const stackSize = getStackSize(itemType);
            let remaining = count;
            while (remaining > 0) {
                const slotCount = Math.min(remaining, stackSize);
                slots.push({ itemType, count: slotCount });
                remaining -= slotCount;
            }
        }
        // Fill remaining slots with empty
        while (slots.length < this.size) {
            slots.push(null);
        }
        return slots;
    }

    getTotalSlots() {
        let slots = 0;
        for (const [itemType, count] of this.items) {
            const stackSize = getStackSize(itemType);
            slots += Math.ceil(count / stackSize);
        }
        return slots;
    }

    isFull() {
        return this.getTotalSlots() >= this.size;
    }

    isEmpty() {
        return this.items.size === 0;
    }

    getAllItems() {
        return Array.from(this.items.entries());
    }

    clear() {
        this.items.clear();
    }
}

export class Player {
    constructor(x = 0, y = 0) {
        // Position in world coordinates
        this.x = x;
        this.y = y;
        this.width = 24;
        this.height = 24;

        // Movement
        this.speed = 200; // pixels per second
        this.moving = { up: false, down: false, left: false, right: false };
        this.direction = Direction.SOUTH;

        // Inventory
        this.inventory = new Inventory(80);
        this.hotbar = new Array(10).fill(null); // Quick access slots
        this.selectedSlot = -1; // Start with nothing selected

        // Mining
        this.miningProgress = 0;
        this.miningTarget = null;
        this.miningSpeed = 0.5; // seconds per mine action

        // Crafting
        this.craftingQueue = [];
        this.craftingProgress = 0;

        // Building
        this.placementItem = null;
        this.placementRotation = Direction.NORTH;
        this.ghostPosition = null;

        // Research
        this.researchedTechs = new Set();
        this.currentResearch = null;
        this.researchProgress = 0;

        // Give starting items
        this.giveStartingItems();
    }

    giveStartingItems() {
        // Debug: lots of starting resources
        this.inventory.addItem(ItemType.IRON_PLATE, 200);
        this.inventory.addItem(ItemType.COPPER_PLATE, 200);
        this.inventory.addItem(ItemType.STEEL_PLATE, 50);
        this.inventory.addItem(ItemType.IRON_ORE, 100);
        this.inventory.addItem(ItemType.COPPER_ORE, 100);
        this.inventory.addItem(ItemType.COAL, 100);
        this.inventory.addItem(ItemType.STONE, 100);
        this.inventory.addItem(ItemType.WOOD, 50);
        this.inventory.addItem(ItemType.IRON_GEAR, 50);
        this.inventory.addItem(ItemType.COPPER_WIRE, 50);
        this.inventory.addItem(ItemType.ELECTRONIC_CIRCUIT, 50);
        this.inventory.addItem(ItemType.STONE_FURNACE, 10);
        this.inventory.addItem(ItemType.BURNER_MINING_DRILL, 10);
        this.inventory.addItem(ItemType.TRANSPORT_BELT, 100);
        this.inventory.addItem(ItemType.BURNER_INSERTER, 20);
        this.inventory.addItem(ItemType.INSERTER, 20);
        this.inventory.addItem(ItemType.ASSEMBLING_MACHINE_1, 5);
        this.inventory.addItem(ItemType.WOODEN_CHEST, 10);

        // Set up hotbar
        this.hotbar[0] = ItemType.BURNER_MINING_DRILL;
        this.hotbar[1] = ItemType.STONE_FURNACE;
        this.hotbar[2] = ItemType.TRANSPORT_BELT;
        this.hotbar[3] = ItemType.BURNER_INSERTER;
    }

    get tileX() {
        return Math.floor(this.x / TILE_SIZE);
    }

    get tileY() {
        return Math.floor(this.y / TILE_SIZE);
    }

    get centerX() {
        return this.x + this.width / 2;
    }

    get centerY() {
        return this.y + this.height / 2;
    }

    update(deltaTime, world) {
        // Movement
        let dx = 0, dy = 0;
        if (this.moving.up) dy -= 1;
        if (this.moving.down) dy += 1;
        if (this.moving.left) dx -= 1;
        if (this.moving.right) dx += 1;

        if (dx !== 0 || dy !== 0) {
            // Normalize diagonal movement
            const length = Math.sqrt(dx * dx + dy * dy);
            dx /= length;
            dy /= length;

            const newX = this.x + dx * this.speed * deltaTime;
            const newY = this.y + dy * this.speed * deltaTime;

            // Check collision with water
            const testTileX = Math.floor(newX / TILE_SIZE);
            const testTileY = Math.floor(newY / TILE_SIZE);

            if (!world.isWater(testTileX, testTileY)) {
                this.x = newX;
                this.y = newY;
            }

            // Update facing direction
            if (Math.abs(dx) > Math.abs(dy)) {
                this.direction = dx > 0 ? Direction.EAST : Direction.WEST;
            } else {
                this.direction = dy > 0 ? Direction.SOUTH : Direction.NORTH;
            }
        }

        // Hand crafting
        if (this.craftingQueue.length > 0) {
            this.craftingProgress += deltaTime;
            const currentRecipe = this.craftingQueue[0];
            if (this.craftingProgress >= currentRecipe.time) {
                // Complete crafting
                for (const output of currentRecipe.outputs) {
                    this.inventory.addItem(output.item, output.count);
                }
                this.craftingQueue.shift();
                this.craftingProgress = 0;
            }
        }
    }

    selectHotbarSlot(slot) {
        if (slot >= 0 && slot < 10) {
            this.selectedSlot = slot;
            const itemType = this.hotbar[slot];
            if (itemType && Items[itemType]?.placeable) {
                this.placementItem = itemType;
            } else {
                this.placementItem = null;
            }
        }
    }

    rotateBuilding() {
        this.placementRotation = (this.placementRotation + 1) % 4;
    }

    canCraft(recipe) {
        for (const input of recipe.inputs) {
            if (!this.inventory.hasItem(input.item, input.count)) {
                return false;
            }
        }
        return true;
    }

    startCrafting(recipe) {
        if (!this.canCraft(recipe)) return false;

        // Consume inputs
        for (const input of recipe.inputs) {
            this.inventory.removeItem(input.item, input.count);
        }

        // Add to queue
        this.craftingQueue.push(recipe);
        return true;
    }

    cancelCrafting(index) {
        if (index >= 0 && index < this.craftingQueue.length) {
            const recipe = this.craftingQueue[index];
            // Refund inputs
            for (const input of recipe.inputs) {
                this.inventory.addItem(input.item, input.count);
            }
            this.craftingQueue.splice(index, 1);
            if (index === 0) {
                this.craftingProgress = 0;
            }
        }
    }

    setHotbarItem(slot, itemType) {
        if (slot >= 0 && slot < 10) {
            this.hotbar[slot] = itemType;
        }
    }

    getReach() {
        return 6; // tiles
    }

    canReach(tileX, tileY) {
        const dx = tileX - this.tileX;
        const dy = tileY - this.tileY;
        return Math.abs(dx) <= this.getReach() && Math.abs(dy) <= this.getReach();
    }

    hasResearched(techId) {
        return this.researchedTechs.has(techId);
    }

    startResearch(techId) {
        this.currentResearch = techId;
        this.researchProgress = 0;
    }

    completeResearch() {
        if (this.currentResearch) {
            this.researchedTechs.add(this.currentResearch);
            this.currentResearch = null;
            this.researchProgress = 0;
        }
    }
}
