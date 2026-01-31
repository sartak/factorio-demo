// Recipe definitions
import { ItemType } from '../data/items.js';

export const RecipeCategory = {
    HAND: 'hand',
    SMELTING: 'smelting',
    CRAFTING: 'crafting',
    ADVANCED_CRAFTING: 'advanced-crafting',
    CHEMISTRY: 'chemistry',
    OIL_PROCESSING: 'oil-processing'
};

export const Recipes = {
    // Smelting recipes
    'iron-plate': {
        name: 'Iron Plate',
        category: RecipeCategory.SMELTING,
        inputs: [{ item: ItemType.IRON_ORE, count: 1 }],
        outputs: [{ item: ItemType.IRON_PLATE, count: 1 }],
        time: 3.2,
        handCraftable: false
    },
    'copper-plate': {
        name: 'Copper Plate',
        category: RecipeCategory.SMELTING,
        inputs: [{ item: ItemType.COPPER_ORE, count: 1 }],
        outputs: [{ item: ItemType.COPPER_PLATE, count: 1 }],
        time: 3.2,
        handCraftable: false
    },
    'steel-plate': {
        name: 'Steel Plate',
        category: RecipeCategory.SMELTING,
        inputs: [{ item: ItemType.IRON_PLATE, count: 5 }],
        outputs: [{ item: ItemType.STEEL_PLATE, count: 1 }],
        time: 16,
        handCraftable: false
    },
    'stone-brick': {
        name: 'Stone Brick',
        category: RecipeCategory.SMELTING,
        inputs: [{ item: ItemType.STONE, count: 2 }],
        outputs: [{ item: ItemType.STONE_BRICK, count: 1 }],
        time: 3.2,
        handCraftable: false
    },

    // Basic intermediates (hand craftable)
    'iron-gear': {
        name: 'Iron Gear Wheel',
        category: RecipeCategory.CRAFTING,
        inputs: [{ item: ItemType.IRON_PLATE, count: 2 }],
        outputs: [{ item: ItemType.IRON_GEAR, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'copper-cable': {
        name: 'Copper Cable',
        category: RecipeCategory.CRAFTING,
        inputs: [{ item: ItemType.COPPER_PLATE, count: 1 }],
        outputs: [{ item: ItemType.COPPER_CABLE, count: 2 }],
        time: 0.5,
        handCraftable: true
    },
    'electronic-circuit': {
        name: 'Electronic Circuit',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_PLATE, count: 1 },
            { item: ItemType.COPPER_CABLE, count: 3 }
        ],
        outputs: [{ item: ItemType.ELECTRONIC_CIRCUIT, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'advanced-circuit': {
        name: 'Advanced Circuit',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 2 },
            { item: ItemType.COPPER_CABLE, count: 4 },
            { item: ItemType.IRON_PLATE, count: 2 }
        ],
        outputs: [{ item: ItemType.ADVANCED_CIRCUIT, count: 1 }],
        time: 6,
        handCraftable: true
    },
    'pipe': {
        name: 'Pipe',
        category: RecipeCategory.CRAFTING,
        inputs: [{ item: ItemType.IRON_PLATE, count: 1 }],
        outputs: [{ item: ItemType.PIPE, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'engine-unit': {
        name: 'Engine Unit',
        category: RecipeCategory.ADVANCED_CRAFTING,
        inputs: [
            { item: ItemType.STEEL_PLATE, count: 1 },
            { item: ItemType.IRON_GEAR, count: 1 },
            { item: ItemType.PIPE, count: 2 }
        ],
        outputs: [{ item: ItemType.ENGINE_UNIT, count: 1 }],
        time: 10,
        handCraftable: true
    },

    // Science packs
    'science-pack-1': {
        name: 'Automation Science Pack',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.COPPER_PLATE, count: 1 },
            { item: ItemType.IRON_GEAR, count: 1 }
        ],
        outputs: [{ item: ItemType.SCIENCE_PACK_1, count: 1 }],
        time: 5,
        handCraftable: true
    },
    'science-pack-2': {
        name: 'Logistic Science Pack',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.INSERTER, count: 1 },
            { item: ItemType.TRANSPORT_BELT, count: 1 }
        ],
        outputs: [{ item: ItemType.SCIENCE_PACK_2, count: 1 }],
        time: 6,
        handCraftable: true
    },

    // Ammo
    'firearm-magazine': {
        name: 'Firearm Magazine',
        category: RecipeCategory.CRAFTING,
        inputs: [{ item: ItemType.IRON_PLATE, count: 4 }],
        outputs: [{ item: ItemType.FIREARM_MAGAZINE, count: 1 }],
        time: 1,
        handCraftable: true
    },
    'piercing-magazine': {
        name: 'Piercing Rounds Magazine',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.FIREARM_MAGAZINE, count: 1 },
            { item: ItemType.STEEL_PLATE, count: 1 },
            { item: ItemType.COPPER_PLATE, count: 5 }
        ],
        outputs: [{ item: ItemType.PIERCING_MAGAZINE, count: 1 }],
        time: 3,
        handCraftable: true
    },

    // Buildings
    'wooden-chest': {
        name: 'Wooden Chest',
        category: RecipeCategory.CRAFTING,
        inputs: [{ item: ItemType.WOOD, count: 2 }],
        outputs: [{ item: ItemType.WOODEN_CHEST, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'iron-chest': {
        name: 'Iron Chest',
        category: RecipeCategory.CRAFTING,
        inputs: [{ item: ItemType.IRON_PLATE, count: 8 }],
        outputs: [{ item: ItemType.IRON_CHEST, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'stone-furnace': {
        name: 'Stone Furnace',
        category: RecipeCategory.CRAFTING,
        inputs: [{ item: ItemType.STONE, count: 5 }],
        outputs: [{ item: ItemType.STONE_FURNACE, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'steel-furnace': {
        name: 'Steel Furnace',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.STEEL_PLATE, count: 6 },
            { item: ItemType.STONE_BRICK, count: 10 }
        ],
        outputs: [{ item: ItemType.STEEL_FURNACE, count: 1 }],
        time: 3,
        handCraftable: true
    },
    'burner-mining-drill': {
        name: 'Burner Mining Drill',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_GEAR, count: 3 },
            { item: ItemType.IRON_PLATE, count: 3 },
            { item: ItemType.STONE_FURNACE, count: 1 }
        ],
        outputs: [{ item: ItemType.BURNER_MINING_DRILL, count: 1 }],
        time: 2,
        handCraftable: true
    },
    'electric-mining-drill': {
        name: 'Electric Mining Drill',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 3 },
            { item: ItemType.IRON_GEAR, count: 5 },
            { item: ItemType.IRON_PLATE, count: 10 }
        ],
        outputs: [{ item: ItemType.ELECTRIC_MINING_DRILL, count: 1 }],
        time: 2,
        handCraftable: true
    },
    'transport-belt': {
        name: 'Transport Belt',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_GEAR, count: 1 },
            { item: ItemType.IRON_PLATE, count: 1 }
        ],
        outputs: [{ item: ItemType.TRANSPORT_BELT, count: 2 }],
        time: 0.5,
        handCraftable: true
    },
    'fast-belt': {
        name: 'Fast Transport Belt',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_GEAR, count: 5 },
            { item: ItemType.TRANSPORT_BELT, count: 1 }
        ],
        outputs: [{ item: ItemType.FAST_BELT, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'underground-belt': {
        name: 'Underground Belt',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_PLATE, count: 10 },
            { item: ItemType.TRANSPORT_BELT, count: 5 }
        ],
        outputs: [{ item: ItemType.UNDERGROUND_BELT, count: 2 }],
        time: 1,
        handCraftable: true
    },
    'splitter': {
        name: 'Splitter',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 5 },
            { item: ItemType.IRON_PLATE, count: 5 },
            { item: ItemType.TRANSPORT_BELT, count: 4 }
        ],
        outputs: [{ item: ItemType.SPLITTER, count: 1 }],
        time: 1,
        handCraftable: true
    },
    'burner-inserter': {
        name: 'Burner Inserter',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_GEAR, count: 1 },
            { item: ItemType.IRON_PLATE, count: 1 }
        ],
        outputs: [{ item: ItemType.BURNER_INSERTER, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'inserter': {
        name: 'Inserter',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 1 },
            { item: ItemType.IRON_GEAR, count: 1 },
            { item: ItemType.IRON_PLATE, count: 1 }
        ],
        outputs: [{ item: ItemType.INSERTER, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'long-inserter': {
        name: 'Long Handed Inserter',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_GEAR, count: 1 },
            { item: ItemType.IRON_PLATE, count: 1 },
            { item: ItemType.INSERTER, count: 1 }
        ],
        outputs: [{ item: ItemType.LONG_INSERTER, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'fast-inserter': {
        name: 'Fast Inserter',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 2 },
            { item: ItemType.IRON_PLATE, count: 2 },
            { item: ItemType.INSERTER, count: 1 }
        ],
        outputs: [{ item: ItemType.FAST_INSERTER, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'assembling-machine-1': {
        name: 'Assembling Machine 1',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 3 },
            { item: ItemType.IRON_GEAR, count: 5 },
            { item: ItemType.IRON_PLATE, count: 9 }
        ],
        outputs: [{ item: ItemType.ASSEMBLING_MACHINE_1, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'assembling-machine-2': {
        name: 'Assembling Machine 2',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ASSEMBLING_MACHINE_1, count: 1 },
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 3 },
            { item: ItemType.IRON_GEAR, count: 5 },
            { item: ItemType.STEEL_PLATE, count: 2 }
        ],
        outputs: [{ item: ItemType.ASSEMBLING_MACHINE_2, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'lab': {
        name: 'Lab',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 10 },
            { item: ItemType.IRON_GEAR, count: 10 },
            { item: ItemType.TRANSPORT_BELT, count: 4 }
        ],
        outputs: [{ item: ItemType.LAB, count: 1 }],
        time: 2,
        handCraftable: true
    },
    'boiler': {
        name: 'Boiler',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.STONE_FURNACE, count: 1 },
            { item: ItemType.PIPE, count: 4 }
        ],
        outputs: [{ item: ItemType.BOILER, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'steam-engine': {
        name: 'Steam Engine',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_GEAR, count: 8 },
            { item: ItemType.IRON_PLATE, count: 10 },
            { item: ItemType.PIPE, count: 5 }
        ],
        outputs: [{ item: ItemType.STEAM_ENGINE, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'small-electric-pole': {
        name: 'Small Electric Pole',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.WOOD, count: 1 },
            { item: ItemType.COPPER_CABLE, count: 2 }
        ],
        outputs: [{ item: ItemType.SMALL_ELECTRIC_POLE, count: 2 }],
        time: 0.5,
        handCraftable: true
    },
    'medium-electric-pole': {
        name: 'Medium Electric Pole',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.STEEL_PLATE, count: 2 },
            { item: ItemType.COPPER_PLATE, count: 2 }
        ],
        outputs: [{ item: ItemType.MEDIUM_ELECTRIC_POLE, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'pipe-item': {
        name: 'Pipe',
        category: RecipeCategory.CRAFTING,
        inputs: [{ item: ItemType.IRON_PLATE, count: 1 }],
        outputs: [{ item: ItemType.PIPE_ITEM, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'pipe-to-ground': {
        name: 'Pipe to Ground',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_PLATE, count: 5 },
            { item: ItemType.PIPE_ITEM, count: 10 }
        ],
        outputs: [{ item: ItemType.PIPE_TO_GROUND, count: 2 }],
        time: 0.5,
        handCraftable: true
    },
    'storage-tank': {
        name: 'Storage Tank',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_PLATE, count: 20 },
            { item: ItemType.STEEL_PLATE, count: 5 }
        ],
        outputs: [{ item: ItemType.STORAGE_TANK, count: 1 }],
        time: 3,
        handCraftable: true
    },
    'pumpjack': {
        name: 'Pumpjack',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.STEEL_PLATE, count: 5 },
            { item: ItemType.IRON_GEAR, count: 10 },
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 5 },
            { item: ItemType.PIPE, count: 10 }
        ],
        outputs: [{ item: ItemType.PUMPJACK, count: 1 }],
        time: 5,
        handCraftable: true
    },
    'oil-refinery': {
        name: 'Oil Refinery',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.STEEL_PLATE, count: 15 },
            { item: ItemType.IRON_GEAR, count: 10 },
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 10 },
            { item: ItemType.PIPE, count: 10 },
            { item: ItemType.STONE_BRICK, count: 10 }
        ],
        outputs: [{ item: ItemType.OIL_REFINERY, count: 1 }],
        time: 8,
        handCraftable: true
    },
    'chemical-plant': {
        name: 'Chemical Plant',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.STEEL_PLATE, count: 5 },
            { item: ItemType.IRON_GEAR, count: 5 },
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 5 },
            { item: ItemType.PIPE, count: 5 }
        ],
        outputs: [{ item: ItemType.CHEMICAL_PLANT, count: 1 }],
        time: 5,
        handCraftable: true
    },
    'gun-turret': {
        name: 'Gun Turret',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_GEAR, count: 10 },
            { item: ItemType.COPPER_PLATE, count: 10 },
            { item: ItemType.IRON_PLATE, count: 20 }
        ],
        outputs: [{ item: ItemType.GUN_TURRET, count: 1 }],
        time: 8,
        handCraftable: true
    },
    'laser-turret': {
        name: 'Laser Turret',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.STEEL_PLATE, count: 20 },
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 20 },
            { item: ItemType.ADVANCED_CIRCUIT, count: 12 }
        ],
        outputs: [{ item: ItemType.LASER_TURRET, count: 1 }],
        time: 20,
        handCraftable: true
    },
    'wall': {
        name: 'Wall',
        category: RecipeCategory.CRAFTING,
        inputs: [{ item: ItemType.STONE_BRICK, count: 5 }],
        outputs: [{ item: ItemType.WALL, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'rail': {
        name: 'Rail',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.STONE, count: 1 },
            { item: ItemType.IRON_PLATE, count: 1 },
            { item: ItemType.STEEL_PLATE, count: 1 }
        ],
        outputs: [{ item: ItemType.RAIL, count: 2 }],
        time: 0.5,
        handCraftable: true
    },
    'train-stop': {
        name: 'Train Stop',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 5 },
            { item: ItemType.IRON_PLATE, count: 6 },
            { item: ItemType.STEEL_PLATE, count: 3 }
        ],
        outputs: [{ item: ItemType.TRAIN_STOP, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'locomotive': {
        name: 'Locomotive',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ENGINE_UNIT, count: 20 },
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 10 },
            { item: ItemType.STEEL_PLATE, count: 30 }
        ],
        outputs: [{ item: ItemType.LOCOMOTIVE, count: 1 }],
        time: 4,
        handCraftable: true
    },
    'cargo-wagon': {
        name: 'Cargo Wagon',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.IRON_GEAR, count: 10 },
            { item: ItemType.IRON_PLATE, count: 20 },
            { item: ItemType.STEEL_PLATE, count: 20 }
        ],
        outputs: [{ item: ItemType.CARGO_WAGON, count: 1 }],
        time: 1,
        handCraftable: true
    },
    'offshore-pump': {
        name: 'Offshore Pump',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 2 },
            { item: ItemType.PIPE, count: 1 },
            { item: ItemType.IRON_GEAR, count: 1 }
        ],
        outputs: [{ item: ItemType.OFFSHORE_PUMP, count: 1 }],
        time: 0.5,
        handCraftable: true
    },
    'radar': {
        name: 'Radar',
        category: RecipeCategory.CRAFTING,
        inputs: [
            { item: ItemType.ELECTRONIC_CIRCUIT, count: 5 },
            { item: ItemType.IRON_GEAR, count: 5 },
            { item: ItemType.IRON_PLATE, count: 10 }
        ],
        outputs: [{ item: ItemType.RADAR, count: 1 }],
        time: 0.5,
        handCraftable: true
    }
};

// Get recipe by output item type
export function getRecipeForItem(itemType) {
    for (const [id, recipe] of Object.entries(Recipes)) {
        if (recipe.outputs.some(o => o.item === itemType)) {
            return { id, ...recipe };
        }
    }
    return null;
}

// Get all hand-craftable recipes
export function getHandCraftableRecipes() {
    return Object.entries(Recipes)
        .filter(([_, recipe]) => recipe.handCraftable)
        .map(([id, recipe]) => ({ id, ...recipe }));
}

// Get recipes by category
export function getRecipesByCategory(category) {
    return Object.entries(Recipes)
        .filter(([_, recipe]) => recipe.category === category)
        .map(([id, recipe]) => ({ id, ...recipe }));
}

// Check if player can craft recipe with given inventory
export function canCraft(recipeId, inventory) {
    const recipe = Recipes[recipeId];
    if (!recipe) return false;

    for (const input of recipe.inputs) {
        if (!inventory.hasItem(input.item, input.count)) {
            return false;
        }
    }
    return true;
}
