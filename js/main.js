// Main entry point
import { Game } from './game.js';

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');

    // Create and start game
    const game = new Game(canvas);
    window.game = game; // For debugging

    game.start();

    console.log('Factorio Clone started!');
    console.log('Controls:');
    console.log('  WASD / Arrow keys - Move');
    console.log('  1-0 - Select hotbar slot');
    console.log('  R - Rotate building');
    console.log('  Q - Clear selection');
    console.log('  E - Toggle inventory');
    console.log('  Left click - Place building / Mine resource / Select entity');
    console.log('  Right click - Remove building / Cancel placement');
    console.log('  Mouse wheel - Zoom');
    console.log('  Middle mouse / Space+drag - Pan camera');
});
