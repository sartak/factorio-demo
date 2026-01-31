// Item definitions

export const ItemType = {
    // Raw resources
    IRON_ORE: 'iron-ore',
    COPPER_ORE: 'copper-ore',
    COAL: 'coal',
    STONE: 'stone',
    WOOD: 'wood',
    CRUDE_OIL: 'crude-oil',
    WATER: 'water',

    // Processed materials
    IRON_PLATE: 'iron-plate',
    COPPER_PLATE: 'copper-plate',
    STEEL_PLATE: 'steel-plate',
    STONE_BRICK: 'stone-brick',

    // Intermediates
    IRON_GEAR: 'iron-gear',
    COPPER_CABLE: 'copper-cable',
    ELECTRONIC_CIRCUIT: 'electronic-circuit',
    ADVANCED_CIRCUIT: 'advanced-circuit',
    PIPE: 'pipe',
    ENGINE_UNIT: 'engine-unit',

    // Science packs
    SCIENCE_PACK_1: 'science-pack-1',
    SCIENCE_PACK_2: 'science-pack-2',
    SCIENCE_PACK_3: 'science-pack-3',

    // Ammo
    FIREARM_MAGAZINE: 'firearm-magazine',
    PIERCING_MAGAZINE: 'piercing-magazine',

    // Fluids
    PETROLEUM_GAS: 'petroleum-gas',
    LIGHT_OIL: 'light-oil',
    HEAVY_OIL: 'heavy-oil',
    SULFURIC_ACID: 'sulfuric-acid',
    LUBRICANT: 'lubricant',

    // Buildings (placeable)
    WOODEN_CHEST: 'wooden-chest',
    IRON_CHEST: 'iron-chest',
    STONE_FURNACE: 'stone-furnace',
    STEEL_FURNACE: 'steel-furnace',
    BURNER_MINING_DRILL: 'burner-mining-drill',
    ELECTRIC_MINING_DRILL: 'electric-mining-drill',
    TRANSPORT_BELT: 'transport-belt',
    FAST_BELT: 'fast-belt',
    UNDERGROUND_BELT: 'underground-belt',
    SPLITTER: 'splitter',
    BURNER_INSERTER: 'burner-inserter',
    INSERTER: 'inserter',
    LONG_INSERTER: 'long-inserter',
    FAST_INSERTER: 'fast-inserter',
    ASSEMBLING_MACHINE_1: 'assembling-machine-1',
    ASSEMBLING_MACHINE_2: 'assembling-machine-2',
    LAB: 'lab',
    BOILER: 'boiler',
    STEAM_ENGINE: 'steam-engine',
    SMALL_ELECTRIC_POLE: 'small-electric-pole',
    MEDIUM_ELECTRIC_POLE: 'medium-electric-pole',
    PIPE_ITEM: 'pipe-item',
    PIPE_TO_GROUND: 'pipe-to-ground',
    STORAGE_TANK: 'storage-tank',
    PUMPJACK: 'pumpjack',
    OIL_REFINERY: 'oil-refinery',
    CHEMICAL_PLANT: 'chemical-plant',
    GUN_TURRET: 'gun-turret',
    LASER_TURRET: 'laser-turret',
    WALL: 'wall',
    RAIL: 'rail',
    TRAIN_STOP: 'train-stop',
    LOCOMOTIVE: 'locomotive',
    CARGO_WAGON: 'cargo-wagon',
    OFFSHORE_PUMP: 'offshore-pump',
    RADAR: 'radar'
};

export const Items = {
    // Raw resources
    [ItemType.IRON_ORE]: {
        name: 'Iron Ore',
        stackSize: 50,
        fuelValue: 0,
        color: '#8B9DC3'
    },
    [ItemType.COPPER_ORE]: {
        name: 'Copper Ore',
        stackSize: 50,
        fuelValue: 0,
        color: '#E87D3E'
    },
    [ItemType.COAL]: {
        name: 'Coal',
        stackSize: 50,
        fuelValue: 4000, // 4MJ
        color: '#2C2C2C'
    },
    [ItemType.STONE]: {
        name: 'Stone',
        stackSize: 50,
        fuelValue: 0,
        color: '#B5A087'
    },
    [ItemType.WOOD]: {
        name: 'Wood',
        stackSize: 100,
        fuelValue: 2000, // 2MJ
        color: '#8B4513'
    },

    // Processed materials
    [ItemType.IRON_PLATE]: {
        name: 'Iron Plate',
        stackSize: 100,
        fuelValue: 0,
        color: '#9AA5B4'
    },
    [ItemType.COPPER_PLATE]: {
        name: 'Copper Plate',
        stackSize: 100,
        fuelValue: 0,
        color: '#E8A54B'
    },
    [ItemType.STEEL_PLATE]: {
        name: 'Steel Plate',
        stackSize: 100,
        fuelValue: 0,
        color: '#C0C0C0'
    },
    [ItemType.STONE_BRICK]: {
        name: 'Stone Brick',
        stackSize: 100,
        fuelValue: 0,
        color: '#A09080'
    },

    // Intermediates
    [ItemType.IRON_GEAR]: {
        name: 'Iron Gear Wheel',
        stackSize: 100,
        fuelValue: 0,
        color: '#7A8A7A'
    },
    [ItemType.COPPER_CABLE]: {
        name: 'Copper Cable',
        stackSize: 200,
        fuelValue: 0,
        color: '#E8934B'
    },
    [ItemType.ELECTRONIC_CIRCUIT]: {
        name: 'Electronic Circuit',
        stackSize: 200,
        fuelValue: 0,
        color: '#2E8B57'
    },
    [ItemType.ADVANCED_CIRCUIT]: {
        name: 'Advanced Circuit',
        stackSize: 200,
        fuelValue: 0,
        color: '#DC143C'
    },
    [ItemType.PIPE]: {
        name: 'Pipe',
        stackSize: 100,
        fuelValue: 0,
        color: '#708090'
    },
    [ItemType.ENGINE_UNIT]: {
        name: 'Engine Unit',
        stackSize: 50,
        fuelValue: 0,
        color: '#708090'
    },

    // Science packs
    [ItemType.SCIENCE_PACK_1]: {
        name: 'Automation Science Pack',
        stackSize: 200,
        fuelValue: 0,
        color: '#FF4444'
    },
    [ItemType.SCIENCE_PACK_2]: {
        name: 'Logistic Science Pack',
        stackSize: 200,
        fuelValue: 0,
        color: '#44FF44'
    },
    [ItemType.SCIENCE_PACK_3]: {
        name: 'Chemical Science Pack',
        stackSize: 200,
        fuelValue: 0,
        color: '#4444FF'
    },

    // Ammo
    [ItemType.FIREARM_MAGAZINE]: {
        name: 'Firearm Magazine',
        stackSize: 200,
        fuelValue: 0,
        color: '#FFD700',
        damage: 5
    },
    [ItemType.PIERCING_MAGAZINE]: {
        name: 'Piercing Rounds Magazine',
        stackSize: 200,
        fuelValue: 0,
        color: '#FF6600',
        damage: 8
    },

    // Buildings
    [ItemType.WOODEN_CHEST]: {
        name: 'Wooden Chest',
        stackSize: 50,
        placeable: true,
        color: '#8B4513'
    },
    [ItemType.IRON_CHEST]: {
        name: 'Iron Chest',
        stackSize: 50,
        placeable: true,
        color: '#708090'
    },
    [ItemType.STONE_FURNACE]: {
        name: 'Stone Furnace',
        stackSize: 50,
        placeable: true,
        color: '#A09080'
    },
    [ItemType.STEEL_FURNACE]: {
        name: 'Steel Furnace',
        stackSize: 50,
        placeable: true,
        color: '#C0C0C0'
    },
    [ItemType.BURNER_MINING_DRILL]: {
        name: 'Burner Mining Drill',
        stackSize: 50,
        placeable: true,
        color: '#8B4513'
    },
    [ItemType.ELECTRIC_MINING_DRILL]: {
        name: 'Electric Mining Drill',
        stackSize: 50,
        placeable: true,
        color: '#4682B4'
    },
    [ItemType.TRANSPORT_BELT]: {
        name: 'Transport Belt',
        stackSize: 100,
        placeable: true,
        color: '#FFD700'
    },
    [ItemType.FAST_BELT]: {
        name: 'Fast Transport Belt',
        stackSize: 100,
        placeable: true,
        color: '#FF4444'
    },
    [ItemType.UNDERGROUND_BELT]: {
        name: 'Underground Belt',
        stackSize: 50,
        placeable: true,
        color: '#FFD700'
    },
    [ItemType.SPLITTER]: {
        name: 'Splitter',
        stackSize: 50,
        placeable: true,
        color: '#FFD700'
    },
    [ItemType.BURNER_INSERTER]: {
        name: 'Burner Inserter',
        stackSize: 50,
        placeable: true,
        color: '#8B4513'
    },
    [ItemType.INSERTER]: {
        name: 'Inserter',
        stackSize: 50,
        placeable: true,
        color: '#FFD700'
    },
    [ItemType.LONG_INSERTER]: {
        name: 'Long Handed Inserter',
        stackSize: 50,
        placeable: true,
        color: '#FF4444'
    },
    [ItemType.FAST_INSERTER]: {
        name: 'Fast Inserter',
        stackSize: 50,
        placeable: true,
        color: '#4444FF'
    },
    [ItemType.ASSEMBLING_MACHINE_1]: {
        name: 'Assembling Machine 1',
        stackSize: 50,
        placeable: true,
        color: '#4682B4'
    },
    [ItemType.ASSEMBLING_MACHINE_2]: {
        name: 'Assembling Machine 2',
        stackSize: 50,
        placeable: true,
        color: '#4682B4'
    },
    [ItemType.LAB]: {
        name: 'Lab',
        stackSize: 10,
        placeable: true,
        color: '#F0E68C'
    },
    [ItemType.BOILER]: {
        name: 'Boiler',
        stackSize: 50,
        placeable: true,
        color: '#708090'
    },
    [ItemType.STEAM_ENGINE]: {
        name: 'Steam Engine',
        stackSize: 10,
        placeable: true,
        color: '#708090'
    },
    [ItemType.SMALL_ELECTRIC_POLE]: {
        name: 'Small Electric Pole',
        stackSize: 50,
        placeable: true,
        color: '#8B4513'
    },
    [ItemType.MEDIUM_ELECTRIC_POLE]: {
        name: 'Medium Electric Pole',
        stackSize: 50,
        placeable: true,
        color: '#708090'
    },
    [ItemType.PIPE_ITEM]: {
        name: 'Pipe',
        stackSize: 100,
        placeable: true,
        color: '#708090'
    },
    [ItemType.PIPE_TO_GROUND]: {
        name: 'Pipe to Ground',
        stackSize: 50,
        placeable: true,
        color: '#708090'
    },
    [ItemType.STORAGE_TANK]: {
        name: 'Storage Tank',
        stackSize: 50,
        placeable: true,
        color: '#708090'
    },
    [ItemType.PUMPJACK]: {
        name: 'Pumpjack',
        stackSize: 20,
        placeable: true,
        color: '#2F4F4F'
    },
    [ItemType.OIL_REFINERY]: {
        name: 'Oil Refinery',
        stackSize: 10,
        placeable: true,
        color: '#CD853F'
    },
    [ItemType.CHEMICAL_PLANT]: {
        name: 'Chemical Plant',
        stackSize: 10,
        placeable: true,
        color: '#20B2AA'
    },
    [ItemType.GUN_TURRET]: {
        name: 'Gun Turret',
        stackSize: 50,
        placeable: true,
        color: '#708090'
    },
    [ItemType.LASER_TURRET]: {
        name: 'Laser Turret',
        stackSize: 50,
        placeable: true,
        color: '#DC143C'
    },
    [ItemType.WALL]: {
        name: 'Wall',
        stackSize: 100,
        placeable: true,
        color: '#A09080'
    },
    [ItemType.RAIL]: {
        name: 'Rail',
        stackSize: 100,
        placeable: true,
        color: '#708090'
    },
    [ItemType.TRAIN_STOP]: {
        name: 'Train Stop',
        stackSize: 10,
        placeable: true,
        color: '#FFD700'
    },
    [ItemType.LOCOMOTIVE]: {
        name: 'Locomotive',
        stackSize: 5,
        placeable: true,
        color: '#228B22'
    },
    [ItemType.CARGO_WAGON]: {
        name: 'Cargo Wagon',
        stackSize: 5,
        placeable: true,
        color: '#8B4513'
    },
    [ItemType.OFFSHORE_PUMP]: {
        name: 'Offshore Pump',
        stackSize: 20,
        placeable: true,
        color: '#4169E1'
    },
    [ItemType.RADAR]: {
        name: 'Radar',
        stackSize: 50,
        placeable: true,
        color: '#32CD32'
    }
};

// Fuel items
export const FuelItems = [
    ItemType.COAL,
    ItemType.WOOD
];

export function isFuel(itemType) {
    return Items[itemType]?.fuelValue > 0;
}

export function getStackSize(itemType) {
    return Items[itemType]?.stackSize || 50;
}

export function isPlaceable(itemType) {
    return Items[itemType]?.placeable || false;
}
