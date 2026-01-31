// UI management
import { Items, ItemType } from '../data/items.js';
import { Buildings, ItemToBuilding } from '../data/buildings.js';
import { Recipes, getHandCraftableRecipes } from './recipes.js';

export class UI {
    constructor(game) {
        this.game = game;
        this.panels = {
            inventory: document.getElementById('inventory-panel'),
            research: document.getElementById('research-panel'),
            entity: document.getElementById('entity-panel')
        };
        this.selectedEntity = null;
        this.heldItem = null; // { itemType, count }
        this.setupUI();
        this.setupHeldItemCursor();
    }

    setupHeldItemCursor() {
        // Create floating cursor element for held item
        const cursor = document.createElement('div');
        cursor.id = 'held-item-cursor';
        cursor.style.cssText = `
            position: fixed;
            pointer-events: none;
            z-index: 10000;
            display: none;
            width: 32px;
            height: 32px;
            border-radius: 4px;
            border: 2px solid #fff;
            box-shadow: 0 0 10px rgba(0,0,0,0.5);
        `;
        const countEl = document.createElement('span');
        countEl.style.cssText = `
            position: absolute;
            bottom: -2px;
            right: -2px;
            background: #333;
            color: #fff;
            font-size: 12px;
            padding: 0 4px;
            border-radius: 2px;
        `;
        cursor.appendChild(countEl);
        document.body.appendChild(cursor);

        document.addEventListener('mousemove', (e) => {
            if (this.heldItem) {
                cursor.style.left = (e.clientX + 10) + 'px';
                cursor.style.top = (e.clientY + 10) + 'px';
            }
        });
    }

    updateHeldItemCursor() {
        const cursor = document.getElementById('held-item-cursor');
        if (this.heldItem) {
            const itemDef = Items[this.heldItem.itemType];
            cursor.style.display = 'block';
            cursor.style.backgroundColor = itemDef?.color || '#888';
            cursor.querySelector('span').textContent = this.heldItem.count;
        } else {
            cursor.style.display = 'none';
        }
    }

    pickUpItem(itemType, count, source) {
        this.heldItem = { itemType, count, source };
        this.updateHeldItemCursor();
        this.game.showAlert(`Picked up ${count} ${itemType.replace(/-/g, ' ')}`, 'info');
    }

    dropHeldItem() {
        if (!this.heldItem) return;
        // Return to player inventory
        this.game.player.inventory.addItem(this.heldItem.itemType, this.heldItem.count);
        this.heldItem = null;
        this.updateHeldItemCursor();
    }

    onOutputSlotClick(entity) {
        if (this.heldItem) {
            this.game.showAlert('Put down what you are holding first', 'warning');
            return;
        }

        if (entity.outputBuffer && entity.outputBuffer.size > 0) {
            for (const [type, count] of entity.outputBuffer) {
                this.pickUpItem(type, count, 'entity');
                entity.outputBuffer.delete(type);
                break;
            }
            this.showEntityPanel(entity);
        } else {
            this.game.showAlert('No output to collect', 'warning');
        }
    }

    onFuelSlotClick(entity) {
        const fuelItems = [ItemType.COAL, ItemType.WOOD];

        if (this.heldItem && fuelItems.includes(this.heldItem.itemType)) {
            // Deposit fuel
            if (!entity.fuelBuffer) {
                entity.fuelBuffer = new Map();
            }
            const current = entity.fuelBuffer.get(this.heldItem.itemType) || 0;
            entity.fuelBuffer.set(this.heldItem.itemType, current + this.heldItem.count);
            this.game.showAlert(`Added ${this.heldItem.count} fuel to machine`, 'info');
            this.heldItem = null;
            this.updateHeldItemCursor();
            this.showEntityPanel(entity);
        } else if (this.heldItem) {
            this.game.showAlert('That item cannot be used as fuel', 'warning');
        } else {
            // Take fuel out
            if (entity.fuelBuffer && entity.fuelBuffer.size > 0) {
                for (const [type, count] of entity.fuelBuffer) {
                    this.pickUpItem(type, count, 'entity');
                    entity.fuelBuffer.delete(type);
                    break; // Just take first type
                }
                this.showEntityPanel(entity);
            } else {
                this.game.showAlert('No fuel to take', 'warning');
            }
        }
    }

    setupUI() {
        // Close buttons
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.panel').classList.add('hidden');
            });
        });

        // Setup toolbar
        this.updateToolbar();

        // Setup inventory
        this.setupInventory();
    }

    setupInventory() {
        const grid = document.getElementById('inventory-grid');
        grid.innerHTML = '';

        // Match player inventory size
        const slotCount = this.game.player.inventory.size;
        for (let i = 0; i < slotCount; i++) {
            const slot = document.createElement('div');
            slot.className = 'inventory-slot';
            slot.dataset.index = i;
            slot.addEventListener('click', (e) => {
                e.stopPropagation();
                this.onInventoryClick(i);
            });
            grid.appendChild(slot);
        }

        // Setup crafting grid
        this.updateCraftingGrid();
    }

    updateToolbar() {
        const container = document.getElementById('toolbar-items');
        container.innerHTML = '';
        const player = this.game.player;

        for (let i = 0; i < 10; i++) {
            const slot = document.createElement('div');
            slot.className = 'toolbar-slot';
            if (i === player.selectedSlot) slot.classList.add('selected');

            const hotkey = document.createElement('span');
            hotkey.className = 'hotkey';
            hotkey.textContent = (i + 1) % 10;
            slot.appendChild(hotkey);

            const itemType = player.hotbar[i];
            if (itemType) {
                const item = Items[itemType];
                if (item) {
                    const icon = document.createElement('div');
                    icon.style.width = '32px';
                    icon.style.height = '32px';
                    icon.style.backgroundColor = item.color;
                    icon.style.borderRadius = '4px';
                    slot.appendChild(icon);

                    const count = player.inventory.getItemCount(itemType);
                    if (count > 0) {
                        const countEl = document.createElement('span');
                        countEl.className = 'count';
                        countEl.textContent = count;
                        slot.appendChild(countEl);
                    }
                }
            }

            slot.addEventListener('click', () => player.selectHotbarSlot(i));
            container.appendChild(slot);
        }
    }

    updateInventory() {
        const grid = document.getElementById('inventory-grid');
        const slots = grid.querySelectorAll('.inventory-slot');
        const player = this.game.player;
        const items = player.inventory.getSlots();

        slots.forEach((slot, i) => {
            slot.innerHTML = '';
            slot.classList.remove('has-item');
            const item = items[i];
            if (item) {
                slot.classList.add('has-item');
                const itemDef = Items[item.itemType];
                if (itemDef) {
                    const icon = document.createElement('div');
                    icon.className = 'item-icon';
                    icon.style.backgroundColor = itemDef.color;
                    icon.style.borderRadius = '4px';
                    icon.style.pointerEvents = 'none'; // Ensure clicks go to slot
                    slot.appendChild(icon);

                    const count = document.createElement('span');
                    count.className = 'count';
                    count.style.pointerEvents = 'none'; // Ensure clicks go to slot
                    count.textContent = item.count;
                    slot.appendChild(count);

                    slot.title = `${itemDef.name || item.itemType} x${item.count} - Click to pick up`;
                }
            } else {
                slot.title = '';
            }
        });
    }

    updateCraftingGrid() {
        const grid = document.getElementById('crafting-grid');
        grid.innerHTML = '';

        const recipes = getHandCraftableRecipes();
        const player = this.game.player;

        for (const recipe of recipes.slice(0, 24)) {
            const slot = document.createElement('div');
            slot.className = 'recipe-slot';

            const canCraft = player.canCraft(recipe);
            slot.classList.add(canCraft ? 'can-craft' : 'cannot-craft');

            const output = recipe.outputs[0];
            const itemDef = Items[output.item];
            if (itemDef) {
                const icon = document.createElement('div');
                icon.className = 'item-icon';
                icon.style.backgroundColor = itemDef.color;
                icon.style.borderRadius = '4px';
                slot.appendChild(icon);
            }

            slot.addEventListener('click', () => {
                if (canCraft) {
                    player.startCrafting(recipe);
                    this.updateInventory();
                    this.updateCraftingGrid();
                    this.updateToolbar();
                } else {
                    // Show what's missing
                    const missing = recipe.inputs
                        .filter(i => !player.inventory.hasItem(i.item, i.count))
                        .map(i => {
                            const have = player.inventory.getItemCount(i.item);
                            const name = Items[i.item]?.name || i.item.replace(/-/g, ' ');
                            return `${name}: ${have}/${i.count}`;
                        });
                    this.game.showAlert(`Need: ${missing.join(', ')}`, 'warning');
                }
            });

            // Build detailed tooltip
            const inputLines = recipe.inputs.map(i => {
                const have = player.inventory.getItemCount(i.item);
                const need = i.count;
                const name = Items[i.item]?.name || i.item.replace(/-/g, ' ');
                const status = have >= need ? '✓' : '✗';
                return `${status} ${name}: ${have}/${need}`;
            });
            slot.title = `${recipe.name}\n\nRequires:\n${inputLines.join('\n')}`;

            grid.appendChild(slot);
        }
    }

    onInventoryClick(index) {
        console.log('Inventory click on slot', index);
        const player = this.game.player;
        const items = player.inventory.getSlots();
        const item = items[index];
        console.log('Item at slot:', item);
        console.log('Currently held:', this.heldItem);

        if (this.heldItem) {
            // Put down held item back to inventory
            player.inventory.addItem(this.heldItem.itemType, this.heldItem.count);
            this.game.showAlert(`Returned ${this.heldItem.count} ${this.heldItem.itemType.replace(/-/g, ' ')}`, 'info');
            this.heldItem = null;
            this.updateHeldItemCursor();
            this.updateInventory();
        } else if (item) {
            // Pick up item from this slot
            console.log('Picking up', item.itemType, item.count);
            player.inventory.removeItem(item.itemType, item.count);
            this.pickUpItem(item.itemType, item.count, 'inventory');
            this.updateInventory();

            // Also allow placing if it's placeable
            if (Items[item.itemType]?.placeable) {
                player.placementItem = item.itemType;
                const emptySlot = player.hotbar.indexOf(null);
                if (!player.hotbar.includes(item.itemType) && emptySlot !== -1) {
                    player.hotbar[emptySlot] = item.itemType;
                }
                this.updateToolbar();
            }
        } else {
            console.log('No item at this slot');
        }
    }

    togglePanel(name) {
        const panel = this.panels[name];
        if (panel) {
            panel.classList.toggle('hidden');
            if (!panel.classList.contains('hidden')) {
                if (name === 'inventory') {
                    this.updateInventory();
                    this.updateCraftingGrid();
                }
            }
        }
    }

    closeAllPanels() {
        for (const panel of Object.values(this.panels)) {
            panel.classList.add('hidden');
        }
    }

    showEntityPanel(entity) {
        this.selectedEntity = entity;
        const panel = this.panels.entity;
        const title = document.getElementById('entity-title');
        const content = document.getElementById('entity-content');

        const def = entity.getDefinition();
        title.textContent = def?.name || 'Entity';

        content.innerHTML = '';

        // Health
        const healthDiv = document.createElement('div');
        healthDiv.className = 'entity-info';
        healthDiv.innerHTML = `<strong>Health:</strong> ${entity.health}/${entity.maxHealth}`;
        content.appendChild(healthDiv);

        // Entity-specific info
        if (entity.inventory) {
            const invDiv = document.createElement('div');
            invDiv.className = 'entity-info';
            invDiv.innerHTML = `<strong>Storage:</strong> ${entity.getTotalSlots()}/${entity.inventorySize}`;
            content.appendChild(invDiv);
        }

        if (entity.fuelBuffer !== undefined) {
            let fuelTotal = 0;
            let fuelType = null;
            if (entity.fuelBuffer) {
                for (const [type, count] of entity.fuelBuffer) {
                    fuelTotal += count;
                    fuelType = type;
                }
            }
            const fuelDiv = document.createElement('div');
            fuelDiv.className = 'entity-info fuel-slot';
            fuelDiv.innerHTML = `<strong>Fuel:</strong> <span class="fuel-slot-box">${fuelTotal > 0 ? fuelTotal : 'empty'}</span>`;
            fuelDiv.style.cursor = 'pointer';
            fuelDiv.title = 'Click with fuel to add, click to take fuel';

            const fuelBox = fuelDiv.querySelector('.fuel-slot-box');
            fuelBox.style.cssText = `
                display: inline-block;
                background: #333;
                padding: 4px 12px;
                border: 2px solid #666;
                border-radius: 4px;
                margin-left: 8px;
                min-width: 60px;
                text-align: center;
            `;
            if (fuelTotal > 0) {
                fuelBox.style.borderColor = '#f90';
            }

            fuelDiv.addEventListener('click', () => this.onFuelSlotClick(entity));
            content.appendChild(fuelDiv);
        }

        if (entity.outputBuffer) {
            let outputTotal = 0;
            let outputType = null;
            for (const [type, count] of entity.outputBuffer) {
                outputTotal += count;
                outputType = type;
            }
            const outputDiv = document.createElement('div');
            outputDiv.className = 'entity-info output-slot';

            const outputName = outputType ? outputType.replace(/-/g, ' ') : '';
            outputDiv.innerHTML = `<strong>Output:</strong> <span class="output-slot-box">${outputTotal > 0 ? `${outputTotal} ${outputName}` : 'empty'}</span>`;
            outputDiv.style.cursor = 'pointer';
            outputDiv.title = 'Click to collect output';

            const outputBox = outputDiv.querySelector('.output-slot-box');
            outputBox.style.cssText = `
                display: inline-block;
                background: #333;
                padding: 4px 12px;
                border: 2px solid #666;
                border-radius: 4px;
                margin-left: 8px;
                min-width: 60px;
                text-align: center;
            `;
            if (outputTotal > 0) {
                outputBox.style.borderColor = '#4CAF50';
            }

            outputDiv.addEventListener('click', () => this.onOutputSlotClick(entity));
            content.appendChild(outputDiv);
        }

        panel.classList.remove('hidden');
    }

    updateStatusBar() {
        const player = this.game.player;

        document.getElementById('position-display').textContent =
            `${player.tileX}, ${player.tileY}`;

        const power = this.game.powerSystem.getTotalPower();
        document.getElementById('power-display').textContent =
            `Power: ${Math.round(power.production / 1000)}/${Math.round(power.consumption / 1000)} MW`;

        const pollution = this.game.pollutionSystem.getTotalPollution();
        document.getElementById('pollution-display').textContent =
            `Pollution: ${Math.round(pollution)}`;
    }

    update() {
        this.updateToolbar();
        this.updateStatusBar();

        if (!this.panels.inventory.classList.contains('hidden')) {
            this.updateInventory();
            this.updateCraftingGrid();
        }
    }
}
