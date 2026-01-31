// Entity definitions and management
import { generateId, Direction, DirectionVectors, TILE_SIZE } from './utils.js';
import { Buildings, BuildingType } from '../data/buildings.js';
import { Items, ItemType, isFuel } from '../data/items.js';

export class Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        this.id = generateId();
        this.type = type;
        this.tileX = tileX;
        this.tileY = tileY;
        this.direction = direction;
        this.health = this.getDefinition()?.maxHealth || 100;
        this.maxHealth = this.health;

        // Common state
        this.active = false;
        this.powered = false;
        this.powerSatisfaction = 1;
    }

    getDefinition() {
        return Buildings[this.type];
    }

    get width() {
        return this.getDefinition()?.width || 1;
    }

    get height() {
        return this.getDefinition()?.height || 1;
    }

    get worldX() {
        return this.tileX * TILE_SIZE;
    }

    get worldY() {
        return this.tileY * TILE_SIZE;
    }

    get centerX() {
        return this.worldX + (this.width * TILE_SIZE) / 2;
    }

    get centerY() {
        return this.worldY + (this.height * TILE_SIZE) / 2;
    }

    occupiesTile(tx, ty) {
        return tx >= this.tileX && tx < this.tileX + this.width &&
               ty >= this.tileY && ty < this.tileY + this.height;
    }

    takeDamage(amount) {
        this.health -= amount;
        return this.health <= 0;
    }

    rotate() {
        if (this.getDefinition()?.rotatable) {
            this.direction = (this.direction + 1) % 4;
        }
    }
}

// Container for items (chests, etc.)
export class ContainerEntity extends Entity {
    constructor(type, tileX, tileY) {
        super(type, tileX, tileY);
        const def = this.getDefinition();
        this.inventory = new Map();
        this.inventorySize = def?.inventorySize || 16;
    }

    getItemCount(itemType) {
        return this.inventory.get(itemType) || 0;
    }

    addItem(itemType, count = 1) {
        const current = this.getItemCount(itemType);
        const stackSize = Items[itemType]?.stackSize || 50;
        const totalSlots = this.getTotalSlots();

        if (totalSlots >= this.inventorySize && !this.inventory.has(itemType)) {
            return 0; // No room for new item type
        }

        const maxCanAdd = stackSize * this.inventorySize - current;
        const toAdd = Math.min(count, maxCanAdd);
        this.inventory.set(itemType, current + toAdd);
        return toAdd;
    }

    removeItem(itemType, count = 1) {
        const current = this.getItemCount(itemType);
        const toRemove = Math.min(count, current);
        if (toRemove > 0) {
            const newCount = current - toRemove;
            if (newCount <= 0) {
                this.inventory.delete(itemType);
            } else {
                this.inventory.set(itemType, newCount);
            }
        }
        return toRemove;
    }

    hasItem(itemType, count = 1) {
        return this.getItemCount(itemType) >= count;
    }

    getTotalSlots() {
        let slots = 0;
        for (const [itemType, count] of this.inventory) {
            const stackSize = Items[itemType]?.stackSize || 50;
            slots += Math.ceil(count / stackSize);
        }
        return slots;
    }

    isFull() {
        return this.getTotalSlots() >= this.inventorySize;
    }

    isEmpty() {
        return this.inventory.size === 0;
    }

    getFirstItem() {
        for (const [itemType, count] of this.inventory) {
            if (count > 0) return itemType;
        }
        return null;
    }
}

// Mining drill
export class MinerEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.miningSpeed = def?.miningSpeed || 0.5;
        this.miningProgress = 0;
        this.outputBuffer = new Map();
        this.fuelBuffer = new Map();
        this.fuelEnergy = 0;
        this.needsFuel = type === BuildingType.BURNER_MINING_DRILL;
    }

    getOutputPosition() {
        const vec = DirectionVectors[this.direction];
        // Output is one tile in front of the miner's center edge
        let x, y;
        if (vec.x > 0) { // EAST
            x = this.tileX + this.width;
            y = this.tileY + Math.floor(this.height / 2);
        } else if (vec.x < 0) { // WEST
            x = this.tileX - 1;
            y = this.tileY + Math.floor(this.height / 2);
        } else if (vec.y > 0) { // SOUTH
            x = this.tileX + Math.floor(this.width / 2);
            y = this.tileY + this.height;
        } else { // NORTH
            x = this.tileX + Math.floor(this.width / 2);
            y = this.tileY - 1;
        }
        return { x, y };
    }

    getMiningArea() {
        const def = this.getDefinition();
        const area = def?.miningArea || { width: 2, height: 2 };
        return {
            x: this.tileX,
            y: this.tileY,
            width: area.width,
            height: area.height
        };
    }
}

// Furnace
export class FurnaceEntity extends Entity {
    constructor(type, tileX, tileY) {
        super(type, tileX, tileY);
        const def = this.getDefinition();
        this.craftingSpeed = def?.craftingSpeed || 1;
        this.inputBuffer = new Map();
        this.outputBuffer = new Map();
        this.fuelBuffer = new Map();
        this.fuelEnergy = 0;
        this.craftingProgress = 0;
        this.currentRecipe = null;
    }

    canAcceptInput(itemType) {
        // Check if this is a valid smelting input
        const smeltingInputs = [ItemType.IRON_ORE, ItemType.COPPER_ORE, ItemType.STONE, ItemType.IRON_PLATE];
        return smeltingInputs.includes(itemType);
    }

    canAcceptFuel(itemType) {
        return isFuel(itemType);
    }
}

// Assembler
export class AssemblerEntity extends Entity {
    constructor(type, tileX, tileY) {
        super(type, tileX, tileY);
        const def = this.getDefinition();
        this.craftingSpeed = def?.craftingSpeed || 0.5;
        this.inputBuffer = new Map();
        this.outputBuffer = new Map();
        this.craftingProgress = 0;
        this.currentRecipe = null;
        this.recipe = null; // Set by player
    }

    setRecipe(recipeId) {
        this.recipe = recipeId;
        this.currentRecipe = null;
        this.craftingProgress = 0;
        this.inputBuffer.clear();
    }
}

// Lab
export class LabEntity extends Entity {
    constructor(type, tileX, tileY) {
        super(type, tileX, tileY);
        const def = this.getDefinition();
        this.researchSpeed = def?.researchSpeed || 1;
        this.inputBuffer = new Map();
        this.researchProgress = 0;
    }
}

// Transport belt
export class BeltEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.beltSpeed = def?.beltSpeed || 1.875;
        // Two lanes, each can hold items
        this.leftLane = []; // { itemType, progress (0-1) }
        this.rightLane = [];
        this.nextBelt = null;
        this.prevBelt = null;
        this.isCurve = false;
        this.curveDirection = 0; // -1 left, 0 straight, 1 right
    }

    getInputPosition() {
        const vec = DirectionVectors[(this.direction + 2) % 4];
        return {
            x: this.tileX + vec.x,
            y: this.tileY + vec.y
        };
    }

    getOutputPosition() {
        const vec = DirectionVectors[this.direction];
        return {
            x: this.tileX + vec.x,
            y: this.tileY + vec.y
        };
    }

    addItem(itemType, lane = 'left', progress = 0) {
        const laneArray = lane === 'left' ? this.leftLane : this.rightLane;
        if (laneArray.length < 4) { // Max 4 items per lane per belt
            laneArray.push({ itemType, progress });
            return true;
        }
        return false;
    }

    getFirstItem(lane = 'left') {
        const laneArray = lane === 'left' ? this.leftLane : this.rightLane;
        return laneArray.length > 0 ? laneArray[laneArray.length - 1] : null;
    }

    removeFirstItem(lane = 'left') {
        const laneArray = lane === 'left' ? this.leftLane : this.rightLane;
        if (laneArray.length > 0) {
            return laneArray.pop();
        }
        return null;
    }
}

// Underground belt
export class UndergroundBeltEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH, isEntrance = true) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.beltSpeed = def?.beltSpeed || 1.875;
        this.maxDistance = def?.maxDistance || 4;
        this.isEntrance = isEntrance;
        this.partner = null;
        this.buffer = [];
    }
}

// Splitter
export class SplitterEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.beltSpeed = def?.beltSpeed || 1.875;
        this.outputSide = 0; // Alternates 0/1
        this.leftInput = [];
        this.rightInput = [];
        this.leftOutput = [];
        this.rightOutput = [];
    }
}

// Inserter
export class InserterEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.inserterSpeed = def?.inserterSpeed || 0.83;
        this.armLength = def?.armLength || 1;
        this.needsFuel = type === BuildingType.BURNER_INSERTER;
        this.fuelBuffer = new Map();
        this.fuelEnergy = 0;

        // Arm state
        this.armProgress = 0; // 0 = at pickup, 1 = at drop
        this.armDirection = 1; // 1 = moving to drop, -1 = returning
        this.heldItem = null;
        this.heldCount = 0;
    }

    getPickupPosition() {
        const vec = DirectionVectors[(this.direction + 2) % 4];
        return {
            x: this.tileX + vec.x * this.armLength,
            y: this.tileY + vec.y * this.armLength
        };
    }

    getDropPosition() {
        const vec = DirectionVectors[this.direction];
        return {
            x: this.tileX + vec.x * this.armLength,
            y: this.tileY + vec.y * this.armLength
        };
    }
}

// Electric pole
export class ElectricPoleEntity extends Entity {
    constructor(type, tileX, tileY) {
        super(type, tileX, tileY);
        const def = this.getDefinition();
        this.wireRange = def?.wireRange || 7.5;
        this.supplyArea = def?.supplyArea || 5;
        this.connections = new Set(); // Connected pole IDs
        this.networkId = null;
    }

    getSupplyArea() {
        const halfArea = Math.floor(this.supplyArea / 2);
        return {
            x: this.tileX - halfArea,
            y: this.tileY - halfArea,
            width: this.supplyArea,
            height: this.supplyArea
        };
    }
}

// Boiler
export class BoilerEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.energyConsumption = def?.energyConsumption || 1800;
        this.fuelBuffer = new Map();
        this.fuelEnergy = 0;
        this.waterBuffer = 0;
        this.steamBuffer = 0;
        this.maxFluid = 200;
        this.temperature = 15; // Celsius
    }
}

// Steam engine
export class SteamEngineEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.powerProduction = def?.powerProduction || 900;
        this.steamBuffer = 0;
        this.maxSteam = 200;
        this.currentProduction = 0;
    }
}

// Turret
export class TurretEntity extends Entity {
    constructor(type, tileX, tileY) {
        super(type, tileX, tileY);
        const def = this.getDefinition();
        this.attackRange = def?.attackRange || 18;
        this.attackSpeed = def?.attackSpeed || 10;
        this.damage = def?.damage || 10;
        this.ammoBuffer = new Map();
        this.target = null;
        this.cooldown = 0;
        this.aimAngle = 0;
        this.isLaser = type === BuildingType.LASER_TURRET;
    }
}

// Pipe
export class PipeEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.fluidCapacity = def?.fluidCapacity || 100;
        this.fluidType = null;
        this.fluidAmount = 0;
        this.connections = []; // N, E, S, W connection status
    }
}

// Storage tank
export class StorageTankEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.fluidCapacity = def?.fluidCapacity || 25000;
        this.fluidType = null;
        this.fluidAmount = 0;
    }
}

// Pumpjack
export class PumpjackEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.miningSpeed = def?.miningSpeed || 1;
        this.oilOutput = 0;
        this.oilBuffer = 0;
        this.maxBuffer = 100;
    }
}

// Offshore pump
export class OffshorePumpEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.pumpRate = def?.pumpRate || 1200;
        this.waterBuffer = 0;
        this.maxBuffer = 100;
    }
}

// Oil refinery / Chemical plant
export class ProcessingEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        const def = this.getDefinition();
        this.craftingSpeed = def?.craftingSpeed || 1;
        this.inputFluids = new Map();
        this.outputFluids = new Map();
        this.inputItems = new Map();
        this.outputItems = new Map();
        this.craftingProgress = 0;
        this.currentRecipe = null;
        this.recipe = null;
    }
}

// Wall
export class WallEntity extends Entity {
    constructor(type, tileX, tileY) {
        super(type, tileX, tileY);
        this.connectedWalls = { north: false, east: false, south: false, west: false };
    }
}

// Rail
export class RailEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        this.railType = 'straight'; // straight, curve-left, curve-right
        this.signal = null;
    }
}

// Train stop
export class TrainStopEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        this.name = 'Train Stop';
        this.trainLimit = 0;
        this.currentTrains = [];
    }
}

// Locomotive
export class LocomotiveEntity extends Entity {
    constructor(type, tileX, tileY, direction = Direction.NORTH) {
        super(type, tileX, tileY, direction);
        this.speed = 0;
        this.maxSpeed = 1.2;
        this.acceleration = 0.01;
        this.fuelBuffer = new Map();
        this.fuelEnergy = 0;
        this.schedule = [];
        this.currentStop = 0;
        this.wagons = [];
        this.onRail = false;
        this.pathProgress = 0;
    }
}

// Cargo wagon
export class CargoWagonEntity extends ContainerEntity {
    constructor(type, tileX, tileY) {
        super(type, tileX, tileY);
        this.locomotive = null;
        this.inventorySize = 40;
    }
}

// Radar
export class RadarEntity extends Entity {
    constructor(type, tileX, tileY) {
        super(type, tileX, tileY);
        const def = this.getDefinition();
        this.scanRange = def?.scanRange || 100;
        this.scanProgress = 0;
        this.revealedChunks = new Set();
    }
}

// Entity manager
export class EntityManager {
    constructor() {
        this.entities = new Map();
        this.entitiesByType = new Map();
        this.entitiesByTile = new Map();
        this.belts = [];
        this.inserters = [];
        this.miners = [];
        this.furnaces = [];
        this.assemblers = [];
        this.poles = [];
        this.turrets = [];
    }

    getTileKey(x, y) {
        return `${x},${y}`;
    }

    add(entity) {
        this.entities.set(entity.id, entity);

        // Track by type
        if (!this.entitiesByType.has(entity.type)) {
            this.entitiesByType.set(entity.type, new Set());
        }
        this.entitiesByType.get(entity.type).add(entity);

        // Track by tile
        for (let dy = 0; dy < entity.height; dy++) {
            for (let dx = 0; dx < entity.width; dx++) {
                const key = this.getTileKey(entity.tileX + dx, entity.tileY + dy);
                this.entitiesByTile.set(key, entity);
            }
        }

        // Track in specialized arrays
        if (entity instanceof BeltEntity) this.belts.push(entity);
        if (entity instanceof InserterEntity) this.inserters.push(entity);
        if (entity instanceof MinerEntity) this.miners.push(entity);
        if (entity instanceof FurnaceEntity) this.furnaces.push(entity);
        if (entity instanceof AssemblerEntity) this.assemblers.push(entity);
        if (entity instanceof ElectricPoleEntity) this.poles.push(entity);
        if (entity instanceof TurretEntity) this.turrets.push(entity);

        return entity;
    }

    remove(entity) {
        this.entities.delete(entity.id);

        // Remove from type tracking
        const typeSet = this.entitiesByType.get(entity.type);
        if (typeSet) typeSet.delete(entity);

        // Remove from tile tracking
        for (let dy = 0; dy < entity.height; dy++) {
            for (let dx = 0; dx < entity.width; dx++) {
                const key = this.getTileKey(entity.tileX + dx, entity.tileY + dy);
                if (this.entitiesByTile.get(key) === entity) {
                    this.entitiesByTile.delete(key);
                }
            }
        }

        // Remove from specialized arrays
        const removeFromArray = (arr, e) => {
            const idx = arr.indexOf(e);
            if (idx !== -1) arr.splice(idx, 1);
        };

        if (entity instanceof BeltEntity) removeFromArray(this.belts, entity);
        if (entity instanceof InserterEntity) removeFromArray(this.inserters, entity);
        if (entity instanceof MinerEntity) removeFromArray(this.miners, entity);
        if (entity instanceof FurnaceEntity) removeFromArray(this.furnaces, entity);
        if (entity instanceof AssemblerEntity) removeFromArray(this.assemblers, entity);
        if (entity instanceof ElectricPoleEntity) removeFromArray(this.poles, entity);
        if (entity instanceof TurretEntity) removeFromArray(this.turrets, entity);
    }

    getById(id) {
        return this.entities.get(id);
    }

    getAtTile(tileX, tileY) {
        return this.entitiesByTile.get(this.getTileKey(tileX, tileY));
    }

    getByType(type) {
        return this.entitiesByType.get(type) || new Set();
    }

    getAll() {
        return this.entities.values();
    }

    getInArea(x, y, width, height) {
        const entities = [];
        for (let ty = y; ty < y + height; ty++) {
            for (let tx = x; tx < x + width; tx++) {
                const entity = this.getAtTile(tx, ty);
                if (entity && !entities.includes(entity)) {
                    entities.push(entity);
                }
            }
        }
        return entities;
    }

    canPlace(tileX, tileY, width, height, world) {
        for (let dy = 0; dy < height; dy++) {
            for (let dx = 0; dx < width; dx++) {
                const tx = tileX + dx;
                const ty = tileY + dy;

                // Check existing entities
                if (this.getAtTile(tx, ty)) return false;

                // Check terrain
                if (!world.canBuild(tx, ty, 1, 1)) return false;
            }
        }
        return true;
    }

    createEntity(buildingType, tileX, tileY, direction = Direction.NORTH) {
        switch (buildingType) {
            case BuildingType.WOODEN_CHEST:
            case BuildingType.IRON_CHEST:
                return new ContainerEntity(buildingType, tileX, tileY);

            case BuildingType.STONE_FURNACE:
            case BuildingType.STEEL_FURNACE:
                return new FurnaceEntity(buildingType, tileX, tileY);

            case BuildingType.BURNER_MINING_DRILL:
            case BuildingType.ELECTRIC_MINING_DRILL:
                return new MinerEntity(buildingType, tileX, tileY, direction);

            case BuildingType.TRANSPORT_BELT:
            case BuildingType.FAST_BELT:
                return new BeltEntity(buildingType, tileX, tileY, direction);

            case BuildingType.UNDERGROUND_BELT:
                return new UndergroundBeltEntity(buildingType, tileX, tileY, direction);

            case BuildingType.SPLITTER:
                return new SplitterEntity(buildingType, tileX, tileY, direction);

            case BuildingType.BURNER_INSERTER:
            case BuildingType.INSERTER:
            case BuildingType.LONG_INSERTER:
            case BuildingType.FAST_INSERTER:
                return new InserterEntity(buildingType, tileX, tileY, direction);

            case BuildingType.ASSEMBLING_MACHINE_1:
            case BuildingType.ASSEMBLING_MACHINE_2:
                return new AssemblerEntity(buildingType, tileX, tileY);

            case BuildingType.LAB:
                return new LabEntity(buildingType, tileX, tileY);

            case BuildingType.BOILER:
                return new BoilerEntity(buildingType, tileX, tileY, direction);

            case BuildingType.STEAM_ENGINE:
                return new SteamEngineEntity(buildingType, tileX, tileY, direction);

            case BuildingType.SMALL_ELECTRIC_POLE:
            case BuildingType.MEDIUM_ELECTRIC_POLE:
                return new ElectricPoleEntity(buildingType, tileX, tileY);

            case BuildingType.PIPE:
                return new PipeEntity(buildingType, tileX, tileY, direction);

            case BuildingType.PIPE_TO_GROUND:
                return new PipeEntity(buildingType, tileX, tileY, direction);

            case BuildingType.STORAGE_TANK:
                return new StorageTankEntity(buildingType, tileX, tileY, direction);

            case BuildingType.PUMPJACK:
                return new PumpjackEntity(buildingType, tileX, tileY, direction);

            case BuildingType.OFFSHORE_PUMP:
                return new OffshorePumpEntity(buildingType, tileX, tileY, direction);

            case BuildingType.OIL_REFINERY:
            case BuildingType.CHEMICAL_PLANT:
                return new ProcessingEntity(buildingType, tileX, tileY, direction);

            case BuildingType.GUN_TURRET:
            case BuildingType.LASER_TURRET:
                return new TurretEntity(buildingType, tileX, tileY);

            case BuildingType.WALL:
                return new WallEntity(buildingType, tileX, tileY);

            case BuildingType.RAIL:
                return new RailEntity(buildingType, tileX, tileY, direction);

            case BuildingType.TRAIN_STOP:
                return new TrainStopEntity(buildingType, tileX, tileY, direction);

            case BuildingType.RADAR:
                return new RadarEntity(buildingType, tileX, tileY);

            default:
                return new Entity(buildingType, tileX, tileY, direction);
        }
    }
}
