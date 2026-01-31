// Assembler and Furnace system - handles crafting
import { Items, isFuel, ItemType } from '../../data/items.js';
import { Recipes } from '../recipes.js';
import { FurnaceEntity, AssemblerEntity } from '../entities.js';

// Smelting recipes (hardcoded for furnaces)
const SmeltingRecipes = {
    [ItemType.IRON_ORE]: {
        input: ItemType.IRON_ORE,
        output: ItemType.IRON_PLATE,
        time: 3.2
    },
    [ItemType.COPPER_ORE]: {
        input: ItemType.COPPER_ORE,
        output: ItemType.COPPER_PLATE,
        time: 3.2
    },
    [ItemType.IRON_PLATE]: {
        input: ItemType.IRON_PLATE,
        output: ItemType.STEEL_PLATE,
        inputCount: 5,
        time: 16
    },
    [ItemType.STONE]: {
        input: ItemType.STONE,
        output: ItemType.STONE_BRICK,
        inputCount: 2,
        time: 3.2
    }
};

export class AssemblerSystem {
    constructor(game) {
        this.game = game;
    }

    update(deltaTime) {
        // Update furnaces
        for (const furnace of this.game.entityManager.furnaces) {
            this.updateFurnace(furnace, deltaTime);
        }

        // Update assemblers
        for (const assembler of this.game.entityManager.assemblers) {
            this.updateAssembler(assembler, deltaTime);
        }
    }

    updateFurnace(furnace, deltaTime) {
        // Check fuel
        if (furnace.fuelEnergy <= 0) {
            // Try to consume fuel
            for (const [itemType, count] of furnace.fuelBuffer) {
                if (count > 0 && isFuel(itemType)) {
                    furnace.fuelBuffer.set(itemType, count - 1);
                    if (count - 1 <= 0) furnace.fuelBuffer.delete(itemType);
                    furnace.fuelEnergy = Items[itemType].fuelValue;
                    break;
                }
            }
        }

        if (furnace.fuelEnergy <= 0) {
            furnace.active = false;
            return;
        }

        // Check output buffer - don't craft if full
        let totalOutput = 0;
        for (const [_, count] of furnace.outputBuffer) {
            totalOutput += count;
        }
        if (totalOutput >= 10) {
            furnace.active = false;
            return;
        }

        // Find what to smelt
        if (!furnace.currentRecipe) {
            // Look for smeltable item in input
            for (const [inputItem, count] of furnace.inputBuffer) {
                const recipe = SmeltingRecipes[inputItem];
                if (recipe && count >= (recipe.inputCount || 1)) {
                    furnace.currentRecipe = recipe;
                    furnace.craftingProgress = 0;
                    // Consume input
                    const needed = recipe.inputCount || 1;
                    furnace.inputBuffer.set(inputItem, count - needed);
                    if (count - needed <= 0) furnace.inputBuffer.delete(inputItem);
                    break;
                }
            }
        }

        if (!furnace.currentRecipe) {
            furnace.active = false;
            return;
        }

        // Smelting in progress
        furnace.active = true;
        const craftingSpeed = furnace.craftingSpeed;
        furnace.craftingProgress += deltaTime * craftingSpeed;
        furnace.fuelEnergy -= deltaTime * 180; // Consume fuel

        // Complete smelting
        if (furnace.craftingProgress >= furnace.currentRecipe.time) {
            // Output result
            const outputItem = furnace.currentRecipe.output;
            const current = furnace.outputBuffer.get(outputItem) || 0;
            furnace.outputBuffer.set(outputItem, current + 1);

            furnace.currentRecipe = null;
            furnace.craftingProgress = 0;
        }
    }

    updateAssembler(assembler, deltaTime) {
        // Check power
        if (!assembler.powered) {
            assembler.active = false;
            return;
        }

        // Check if recipe is set
        if (!assembler.recipe) {
            assembler.active = false;
            return;
        }

        const recipe = Recipes[assembler.recipe];
        if (!recipe) {
            assembler.active = false;
            return;
        }

        // Check output buffer - don't craft if full
        let totalOutput = 0;
        for (const [_, count] of assembler.outputBuffer) {
            totalOutput += count;
        }
        if (totalOutput >= 10) {
            assembler.active = false;
            return;
        }

        // Start crafting if we have inputs
        if (!assembler.currentRecipe) {
            // Check if we have all inputs
            let hasAll = true;
            for (const input of recipe.inputs) {
                const have = assembler.inputBuffer.get(input.item) || 0;
                if (have < input.count) {
                    hasAll = false;
                    break;
                }
            }

            if (hasAll) {
                assembler.currentRecipe = recipe;
                assembler.craftingProgress = 0;
                // Consume inputs
                for (const input of recipe.inputs) {
                    const have = assembler.inputBuffer.get(input.item) || 0;
                    assembler.inputBuffer.set(input.item, have - input.count);
                    if (have - input.count <= 0) assembler.inputBuffer.delete(input.item);
                }
            }
        }

        if (!assembler.currentRecipe) {
            assembler.active = false;
            return;
        }

        // Crafting in progress
        assembler.active = true;
        const craftingSpeed = assembler.craftingSpeed * assembler.powerSatisfaction;
        assembler.craftingProgress += deltaTime * craftingSpeed;

        // Complete crafting
        if (assembler.craftingProgress >= assembler.currentRecipe.time) {
            // Output results
            for (const output of assembler.currentRecipe.outputs) {
                const current = assembler.outputBuffer.get(output.item) || 0;
                assembler.outputBuffer.set(output.item, current + output.count);
            }

            assembler.currentRecipe = null;
            assembler.craftingProgress = 0;
        }
    }
}
