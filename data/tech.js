// Technology definitions
import { ItemType } from './items.js';

export const Technologies = {
    'automation': {
        name: 'Automation',
        description: 'Unlocks assembling machines for automated production',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 10
        },
        researchTime: 10,
        prerequisites: [],
        unlocks: ['assembling-machine-1'],
        tier: 1
    },
    'logistics': {
        name: 'Logistics',
        description: 'Unlocks basic logistics for item transport',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 20
        },
        researchTime: 15,
        prerequisites: [],
        unlocks: ['inserter', 'long-inserter', 'underground-belt', 'splitter'],
        tier: 1
    },
    'electronics': {
        name: 'Electronics',
        description: 'Enables production of electronic circuits',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 30
        },
        researchTime: 15,
        prerequisites: ['automation'],
        unlocks: ['electronic-circuit'],
        tier: 1
    },
    'fast-inserter': {
        name: 'Fast Inserter',
        description: 'High-speed inserters for faster item movement',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 30,
            [ItemType.SCIENCE_PACK_2]: 30
        },
        researchTime: 30,
        prerequisites: ['logistics'],
        unlocks: ['fast-inserter'],
        tier: 2
    },
    'logistics-2': {
        name: 'Logistics 2',
        description: 'Faster transport belts',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 50,
            [ItemType.SCIENCE_PACK_2]: 50
        },
        researchTime: 30,
        prerequisites: ['logistics'],
        unlocks: ['fast-belt'],
        tier: 2
    },
    'automation-2': {
        name: 'Automation 2',
        description: 'Faster assembling machines',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 40,
            [ItemType.SCIENCE_PACK_2]: 40
        },
        researchTime: 30,
        prerequisites: ['automation', 'electronics'],
        unlocks: ['assembling-machine-2'],
        tier: 2
    },
    'steel-processing': {
        name: 'Steel Processing',
        description: 'Enables smelting of steel plates',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 50
        },
        researchTime: 25,
        prerequisites: [],
        unlocks: ['steel-plate', 'steel-furnace'],
        tier: 1
    },
    'military': {
        name: 'Military',
        description: 'Basic military technology',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 20
        },
        researchTime: 20,
        prerequisites: [],
        unlocks: ['gun-turret', 'wall', 'firearm-magazine'],
        tier: 1
    },
    'military-2': {
        name: 'Military 2',
        description: 'Improved ammunition',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 40,
            [ItemType.SCIENCE_PACK_2]: 40
        },
        researchTime: 30,
        prerequisites: ['military', 'steel-processing'],
        unlocks: ['piercing-magazine'],
        tier: 2
    },
    'laser-turrets': {
        name: 'Laser Turrets',
        description: 'Energy-based defense',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 100,
            [ItemType.SCIENCE_PACK_2]: 100,
            [ItemType.SCIENCE_PACK_3]: 50
        },
        researchTime: 60,
        prerequisites: ['military-2', 'advanced-electronics'],
        unlocks: ['laser-turret'],
        tier: 3
    },
    'electric-energy-distribution': {
        name: 'Electric Energy Distribution',
        description: 'Improved power poles',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 50,
            [ItemType.SCIENCE_PACK_2]: 50
        },
        researchTime: 30,
        prerequisites: ['electronics'],
        unlocks: ['medium-electric-pole'],
        tier: 2
    },
    'advanced-electronics': {
        name: 'Advanced Electronics',
        description: 'Advanced circuit production',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 50,
            [ItemType.SCIENCE_PACK_2]: 50
        },
        researchTime: 30,
        prerequisites: ['electronics'],
        unlocks: ['advanced-circuit'],
        tier: 2
    },
    'oil-processing': {
        name: 'Oil Processing',
        description: 'Extract and process crude oil',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 100,
            [ItemType.SCIENCE_PACK_2]: 100
        },
        researchTime: 45,
        prerequisites: ['steel-processing'],
        unlocks: ['pumpjack', 'oil-refinery', 'chemical-plant', 'storage-tank'],
        tier: 2
    },
    'fluid-handling': {
        name: 'Fluid Handling',
        description: 'Pipes and fluid containers',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 50
        },
        researchTime: 20,
        prerequisites: [],
        unlocks: ['pipe-item', 'pipe-to-ground', 'offshore-pump'],
        tier: 1
    },
    'railway': {
        name: 'Railway',
        description: 'Train transportation system',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 75,
            [ItemType.SCIENCE_PACK_2]: 75
        },
        researchTime: 45,
        prerequisites: ['logistics', 'steel-processing', 'automation-2'],
        unlocks: ['rail', 'train-stop', 'locomotive', 'cargo-wagon'],
        tier: 2
    },
    'engine': {
        name: 'Engine',
        description: 'Enables engine production',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 50,
            [ItemType.SCIENCE_PACK_2]: 50
        },
        researchTime: 30,
        prerequisites: ['steel-processing', 'fluid-handling'],
        unlocks: ['engine-unit'],
        tier: 2
    },
    'radar': {
        name: 'Radar',
        description: 'Map scanning technology',
        cost: {
            [ItemType.SCIENCE_PACK_1]: 30
        },
        researchTime: 15,
        prerequisites: ['electronics'],
        unlocks: ['radar'],
        tier: 1
    }
};

// Get technologies by tier
export function getTechnologiesByTier(tier) {
    return Object.entries(Technologies)
        .filter(([_, tech]) => tech.tier === tier)
        .map(([id, tech]) => ({ id, ...tech }));
}

// Check if technology can be researched
export function canResearch(techId, researchedTechs) {
    const tech = Technologies[techId];
    if (!tech) return false;
    if (researchedTechs.has(techId)) return false;

    return tech.prerequisites.every(prereq => researchedTechs.has(prereq));
}

// Get all available technologies to research
export function getAvailableTechnologies(researchedTechs) {
    return Object.entries(Technologies)
        .filter(([id, _]) => canResearch(id, researchedTechs))
        .map(([id, tech]) => ({ id, ...tech }));
}
