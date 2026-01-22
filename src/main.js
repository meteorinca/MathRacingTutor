/**
 * Math Racing Tutor
 * Main Entry Point
 */

import { renderMainMenu } from './components/MainMenu.js';
import { renderBricksGame } from './games/BricksGame.js';
import { renderRacingGame } from './games/RacingGame.js';
import { getState, subscribe, loadHighScores, saveHighScores, GameStatus } from './utils/gameState.js';

// Main app container
const app = document.getElementById('app');

// Current view
let currentView = 'menu';

/**
 * Navigate to a view
 * @param {string} view - 'menu', 'bricks', or 'racing'
 */
function navigateTo(view) {
    currentView = view;

    // Clear container with fade out
    app.style.opacity = '0';

    setTimeout(() => {
        // Render appropriate view
        switch (view) {
            case 'bricks':
                renderBricksGame(app);
                break;
            case 'racing':
                renderRacingGame(app);
                break;
            default:
                renderMainMenu(app);
        }

        // Fade in
        app.style.opacity = '1';
    }, 200);
}

// Listen for navigation events
window.addEventListener('navigateTo', (e) => {
    navigateTo(e.detail);
});

// Subscribe to state changes for auto-navigation
subscribe((state, oldState) => {
    // Save high scores when they change
    if (oldState && state.highScores !== oldState.highScores) {
        saveHighScores();
    }

    // Navigate to menu when game ends and user confirms
    if (state.status === GameStatus.MENU && currentView !== 'menu') {
        navigateTo('menu');
    }
});

// Initialize
function init() {
    // Add transition style
    app.style.transition = 'opacity 0.2s ease';

    // Load saved high scores
    loadHighScores();

    // Render initial view
    navigateTo('menu');

    console.log('🎮 Math Racing Tutor initialized!');
    console.log('Learn your times tables from 3×2 to 12×12 the fun way!');
}

// Start app
init();
