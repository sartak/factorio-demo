// Power system - handles electricity generation and distribution
import { euclideanDistance, TILE_SIZE } from '../utils.js';
import { Buildings } from '../../data/buildings.js';
import {
    ElectricPoleEntity, SteamEngineEntity, BoilerEntity,
    MinerEntity, InserterEntity, AssemblerEntity, LabEntity,
    TurretEntity, RadarEntity
} from '../entities.js';

export class PowerSystem {
    constructor(game) {
        this.game = game;
        this.networks = new Map(); // networkId -> { poles, production, consumption }
        this.nextNetworkId = 1;
    }

    update(deltaTime) {
        // Update pole connections and networks
        this.updateConnections();

        // Calculate power for each network
        this.calculatePower(deltaTime);

        // Distribute power to entities
        this.distributePower();
    }

    updateConnections() {
        const poles = this.game.entityManager.poles;

        // Reset all connections
        for (const pole of poles) {
            pole.connections.clear();
            pole.networkId = null;
        }

        // Connect nearby poles
        for (let i = 0; i < poles.length; i++) {
            const pole1 = poles[i];
            for (let j = i + 1; j < poles.length; j++) {
                const pole2 = poles[j];

                const dist = euclideanDistance(
                    pole1.tileX, pole1.tileY,
                    pole2.tileX, pole2.tileY
                );

                // Connect if within wire range of either pole
                const maxRange = Math.max(pole1.wireRange, pole2.wireRange);
                if (dist <= maxRange) {
                    pole1.connections.add(pole2.id);
                    pole2.connections.add(pole1.id);
                }
            }
        }

        // Build networks using flood fill
        this.networks.clear();

        for (const pole of poles) {
            if (pole.networkId !== null) continue;

            const networkId = this.nextNetworkId++;
            const network = {
                id: networkId,
                poles: new Set(),
                generators: new Set(),
                consumers: new Set(),
                production: 0,
                consumption: 0,
                satisfaction: 1
            };

            // Flood fill to find all connected poles
            const queue = [pole];
            while (queue.length > 0) {
                const current = queue.pop();
                if (current.networkId === networkId) continue;

                current.networkId = networkId;
                network.poles.add(current);

                for (const connectedId of current.connections) {
                    const connected = this.game.entityManager.getById(connectedId);
                    if (connected && connected.networkId !== networkId) {
                        queue.push(connected);
                    }
                }
            }

            this.networks.set(networkId, network);
        }
    }

    calculatePower(deltaTime) {
        const entities = this.game.entityManager;

        // Reset network power values
        for (const network of this.networks.values()) {
            network.production = 0;
            network.consumption = 0;
            network.generators.clear();
            network.consumers.clear();
        }

        // Find generators and consumers in each network's supply area
        for (const network of this.networks.values()) {
            for (const pole of network.poles) {
                const area = pole.getSupplyArea();

                // Find entities in supply area
                for (let ty = area.y; ty < area.y + area.height; ty++) {
                    for (let tx = area.x; tx < area.x + area.width; tx++) {
                        const entity = entities.getAtTile(tx, ty);
                        if (!entity) continue;

                        // Check if this entity is already in another network
                        // (take first network that covers it)
                        if (entity.networkId && entity.networkId !== network.id) continue;
                        entity.networkId = network.id;

                        // Steam engines produce power
                        if (entity instanceof SteamEngineEntity) {
                            network.generators.add(entity);
                        }

                        // Various entities consume power
                        const def = entity.getDefinition();
                        if (def?.powerConsumption) {
                            network.consumers.add(entity);
                        }
                    }
                }
            }
        }

        // Calculate production and consumption for each network
        for (const network of this.networks.values()) {
            // Steam engines production
            for (const engine of network.generators) {
                if (engine.steamBuffer > 0) {
                    const steamConsumed = Math.min(engine.steamBuffer, deltaTime * 30);
                    engine.steamBuffer -= steamConsumed;
                    engine.currentProduction = engine.powerProduction * (steamConsumed / (deltaTime * 30));
                    network.production += engine.currentProduction;
                } else {
                    engine.currentProduction = 0;
                }
            }

            // Sum consumption
            for (const consumer of network.consumers) {
                const def = consumer.getDefinition();
                if (def?.powerConsumption) {
                    network.consumption += def.powerConsumption;
                }
            }

            // Calculate satisfaction ratio
            if (network.consumption > 0) {
                network.satisfaction = Math.min(1, network.production / network.consumption);
            } else {
                network.satisfaction = 1;
            }
        }
    }

    distributePower() {
        // Set power satisfaction for all consumers
        for (const network of this.networks.values()) {
            for (const consumer of network.consumers) {
                consumer.powered = network.satisfaction > 0;
                consumer.powerSatisfaction = network.satisfaction;
            }
        }

        // Entities not in any network are unpowered
        for (const entity of this.game.entityManager.getAll()) {
            if (!entity.networkId) {
                const def = entity.getDefinition();
                if (def?.powerConsumption) {
                    entity.powered = false;
                    entity.powerSatisfaction = 0;
                }
            }
        }
    }

    getTotalPower() {
        let totalProduction = 0;
        let totalConsumption = 0;

        for (const network of this.networks.values()) {
            totalProduction += network.production;
            totalConsumption += network.consumption;
        }

        return { production: totalProduction, consumption: totalConsumption };
    }

    getNetworkForEntity(entity) {
        if (!entity.networkId) return null;
        return this.networks.get(entity.networkId);
    }
}
