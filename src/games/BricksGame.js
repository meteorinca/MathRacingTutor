/**
 * Break the Bricks Game
 * Classic breakout gameplay with math questions
 */

import { getState, setState, subscribe, recordCorrect, recordIncorrect, loseLife, pauseGame, resumeGame, endGame, GameStatus } from '../utils/gameState.js';
import { showMathModal } from '../components/MathModal.js';
import { createConfetti, shakeElement, flashElement } from '../utils/animations.js';

// Game constants
const PADDLE_WIDTH = 120;
const PADDLE_HEIGHT = 16;
const BALL_RADIUS = 10;
const BRICK_ROWS = 5;
const BRICK_COLS = 8;
const BRICK_PADDING = 8;
const BRICK_TOP_OFFSET = 80;

// Game state
let canvas, ctx;
let gameLoop = null;
let paddle, ball, bricks;
let powerUps = [];
let activePowerUps = { multiball: false, longPaddle: false, slowMotion: false };
let extraBalls = [];
let mathTriggerTimer = 0;
let mathTriggerInterval = 15000; // Show math question every 15 seconds
let lastTime = 0;
let isPaused = false;
let unsubscribe = null;

// Colors for bricks by row
const BRICK_COLORS = [
    { fill: 'hsl(0, 75%, 55%)', stroke: 'hsl(0, 75%, 40%)' },
    { fill: 'hsl(30, 90%, 55%)', stroke: 'hsl(30, 90%, 40%)' },
    { fill: 'hsl(50, 90%, 55%)', stroke: 'hsl(50, 90%, 40%)' },
    { fill: 'hsl(145, 70%, 45%)', stroke: 'hsl(145, 70%, 30%)' },
    { fill: 'hsl(250, 85%, 60%)', stroke: 'hsl(250, 85%, 45%)' }
];

/**
 * Initialize and render the game
 * @param {HTMLElement} container - Container element
 */
export function renderBricksGame(container) {
    container.innerHTML = `
    <div class="animated-bg"></div>
    
    <div class="game-container bricks-game">
      <header class="game-header">
        <button class="btn btn-ghost btn-icon back-btn" id="back-to-menu">
          ← Back
        </button>
        
        <div class="game-hud">
          <div class="score-display">
            <span class="score-label">Score</span>
            <span class="score-value" id="score-value">0</span>
          </div>
          
          <div class="streak-badge" id="streak-badge">
            🔥 <span id="streak-value">0</span>
          </div>
          
          <div class="lives-display" id="lives-display">
            ❤️❤️❤️
          </div>
        </div>
        
        <button class="btn btn-ghost btn-icon" id="pause-btn">
          ⏸️
        </button>
      </header>
      
      <div class="canvas-wrapper">
        <canvas id="game-canvas"></canvas>
        
        <div class="power-up-indicators" id="power-ups">
          <div class="power-up-indicator hidden" id="pu-long" title="Long Paddle">📏</div>
          <div class="power-up-indicator hidden" id="pu-multi" title="Multi-Ball">⚪⚪</div>
          <div class="power-up-indicator hidden" id="pu-slow" title="Slow Motion">🐢</div>
        </div>
      </div>
      
      <div class="game-controls">
        <p class="control-hint">Move: Mouse or ← → Arrow Keys</p>
      </div>
    </div>
    
    <div class="pause-overlay hidden" id="pause-overlay">
      <div class="glass-card pause-modal">
        <h2>⏸️ Paused</h2>
        <button class="btn btn-primary btn-lg" id="resume-btn">Resume Game</button>
        <button class="btn btn-ghost" id="quit-btn">Quit to Menu</button>
      </div>
    </div>
    
    <div class="game-over-overlay hidden" id="game-over-overlay">
      <div class="glass-card game-over-modal">
        <h2 id="game-over-title">Game Over</h2>
        <div class="final-score">
          <span class="final-score-label">Final Score</span>
          <span class="final-score-value" id="final-score">0</span>
        </div>
        <div class="game-stats">
          <div class="stat">
            <span class="stat-label">Best Streak</span>
            <span class="stat-value" id="final-streak">0</span>
          </div>
          <div class="stat">
            <span class="stat-label">Accuracy</span>
            <span class="stat-value" id="final-accuracy">0%</span>
          </div>
        </div>
        <button class="btn btn-primary btn-lg" id="play-again-btn">Play Again</button>
        <button class="btn btn-ghost" id="menu-btn">Back to Menu</button>
      </div>
    </div>
  `;

    // Initialize canvas
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');

    // Set canvas size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize game objects
    initGame();

    // Event listeners
    setupEventListeners();

    // Subscribe to state changes
    unsubscribe = subscribe((state, oldState) => {
        updateHUD(state);

        if (state.status === GameStatus.GAME_OVER || state.status === GameStatus.WIN) {
            showGameOver(state);
        }
    });

    // Start game loop
    lastTime = performance.now();
    gameLoop = requestAnimationFrame(update);
}

/**
 * Resize canvas to fit container
 */
function resizeCanvas() {
    const wrapper = canvas.parentElement;
    const maxWidth = Math.min(wrapper.clientWidth - 32, 900);
    const maxHeight = Math.min(window.innerHeight - 200, 600);

    canvas.width = maxWidth;
    canvas.height = maxHeight;

    // Reinitialize bricks on resize
    if (bricks) {
        initBricks();
    }
}

/**
 * Initialize game objects
 */
function initGame() {
    const state = getState();

    // Paddle
    paddle = {
        x: canvas.width / 2 - PADDLE_WIDTH / 2,
        y: canvas.height - 40,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
        dx: 0,
        baseWidth: PADDLE_WIDTH
    };

    // Ball
    ball = {
        x: canvas.width / 2,
        y: paddle.y - BALL_RADIUS - 5,
        radius: BALL_RADIUS,
        dx: 4 * (Math.random() > 0.5 ? 1 : -1),
        dy: -4,
        baseSpeed: 4,
        attached: true
    };

    // Extra balls for multiball
    extraBalls = [];

    // Power-ups
    powerUps = [];
    activePowerUps = { multiball: false, longPaddle: false, slowMotion: false };

    // Bricks
    initBricks();

    // Reset timer
    mathTriggerTimer = 0;
    isPaused = false;
}

/**
 * Initialize brick layout
 */
function initBricks() {
    bricks = [];

    const brickWidth = (canvas.width - BRICK_PADDING * (BRICK_COLS + 1)) / BRICK_COLS;
    const brickHeight = 25;

    for (let row = 0; row < BRICK_ROWS; row++) {
        for (let col = 0; col < BRICK_COLS; col++) {
            const isMathBrick = Math.random() < 0.15; // 15% chance of math brick

            bricks.push({
                x: col * (brickWidth + BRICK_PADDING) + BRICK_PADDING,
                y: row * (brickHeight + BRICK_PADDING) + BRICK_TOP_OFFSET,
                width: brickWidth,
                height: brickHeight,
                alive: true,
                color: BRICK_COLORS[row],
                points: (BRICK_ROWS - row) * 10,
                isMathBrick: isMathBrick
            });
        }
    }
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // Mouse movement
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, mouseX - paddle.width / 2));
    });

    // Click to launch ball
    canvas.addEventListener('click', () => {
        if (ball.attached) {
            ball.attached = false;
        }
    });

    // Keyboard controls
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    // Buttons
    document.getElementById('back-to-menu').addEventListener('click', () => {
        cleanup();
        setState({ status: GameStatus.MENU });
        window.dispatchEvent(new CustomEvent('navigateTo', { detail: 'menu' }));
    });

    document.getElementById('pause-btn').addEventListener('click', togglePause);
    document.getElementById('resume-btn').addEventListener('click', togglePause);
    document.getElementById('quit-btn').addEventListener('click', () => {
        cleanup();
        setState({ status: GameStatus.MENU });
        window.dispatchEvent(new CustomEvent('navigateTo', { detail: 'menu' }));
    });

    document.getElementById('play-again-btn').addEventListener('click', () => {
        document.getElementById('game-over-overlay').classList.add('hidden');
        initGame();
        setState({
            status: GameStatus.PLAYING,
            score: 0,
            streak: 0,
            lives: 3,
            questionsAnswered: 0,
            correctAnswers: 0
        });
        lastTime = performance.now();
        gameLoop = requestAnimationFrame(update);
    });

    document.getElementById('menu-btn').addEventListener('click', () => {
        cleanup();
        setState({ status: GameStatus.MENU });
        window.dispatchEvent(new CustomEvent('navigateTo', { detail: 'menu' }));
    });
}

/**
 * Handle keydown
 */
function handleKeyDown(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a') {
        paddle.dx = -8;
    } else if (e.key === 'ArrowRight' || e.key === 'd') {
        paddle.dx = 8;
    } else if (e.key === ' ' && ball.attached) {
        ball.attached = false;
    } else if (e.key === 'Escape') {
        togglePause();
    }
}

/**
 * Handle keyup
 */
function handleKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'ArrowRight' || e.key === 'd') {
        paddle.dx = 0;
    }
}

/**
 * Toggle pause state
 */
function togglePause() {
    const state = getState();

    if (state.status === GameStatus.PLAYING) {
        isPaused = true;
        pauseGame();
        document.getElementById('pause-overlay').classList.remove('hidden');
    } else if (state.status === GameStatus.PAUSED) {
        isPaused = false;
        resumeGame();
        document.getElementById('pause-overlay').classList.add('hidden');
        lastTime = performance.now();
        gameLoop = requestAnimationFrame(update);
    }
}

/**
 * Main game update loop
 */
function update(currentTime) {
    const state = getState();

    if (state.status !== GameStatus.PLAYING) {
        return;
    }

    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;

    // Update math trigger timer
    mathTriggerTimer += deltaTime;
    if (mathTriggerTimer >= mathTriggerInterval) {
        mathTriggerTimer = 0;
        triggerMathQuestion();
        return;
    }

    // Update game objects
    updatePaddle();
    updateBalls();
    updatePowerUps();

    // Check win condition
    if (bricks.every(b => !b.alive)) {
        createConfetti(100);
        endGame(true);
        return;
    }

    // Draw everything
    draw();

    gameLoop = requestAnimationFrame(update);
}

/**
 * Update paddle position
 */
function updatePaddle() {
    paddle.x += paddle.dx;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, paddle.x));

    // Update attached ball
    if (ball.attached) {
        ball.x = paddle.x + paddle.width / 2;
        ball.y = paddle.y - ball.radius - 2;
    }
}

/**
 * Update all balls
 */
function updateBalls() {
    const allBalls = [ball, ...extraBalls];
    const speedMultiplier = activePowerUps.slowMotion ? 0.5 : 1;

    for (const b of allBalls) {
        if (b.attached) continue;

        // Move ball
        b.x += b.dx * speedMultiplier;
        b.y += b.dy * speedMultiplier;

        // Wall collisions
        if (b.x <= b.radius || b.x >= canvas.width - b.radius) {
            b.dx = -b.dx;
            b.x = Math.max(b.radius, Math.min(canvas.width - b.radius, b.x));
        }
        if (b.y <= b.radius) {
            b.dy = -b.dy;
            b.y = b.radius;
        }

        // Bottom - lose ball
        if (b.y >= canvas.height + b.radius) {
            if (b === ball) {
                if (extraBalls.length > 0) {
                    // Switch to an extra ball
                    const newMain = extraBalls.pop();
                    ball.x = newMain.x;
                    ball.y = newMain.y;
                    ball.dx = newMain.dx;
                    ball.dy = newMain.dy;
                } else {
                    // Lose a life
                    const gameOver = loseLife();
                    if (!gameOver) {
                        // Reset ball
                        ball.attached = true;
                        ball.x = paddle.x + paddle.width / 2;
                        ball.y = paddle.y - ball.radius - 2;
                        ball.dx = 4 * (Math.random() > 0.5 ? 1 : -1);
                        ball.dy = -4;
                    }
                }
            } else {
                // Remove extra ball
                const idx = extraBalls.indexOf(b);
                if (idx > -1) extraBalls.splice(idx, 1);
            }
            continue;
        }

        // Paddle collision
        if (
            b.y + b.radius >= paddle.y &&
            b.y - b.radius <= paddle.y + paddle.height &&
            b.x >= paddle.x &&
            b.x <= paddle.x + paddle.width
        ) {
            // Calculate bounce angle based on where ball hit paddle
            const hitPos = (b.x - paddle.x) / paddle.width; // 0 to 1
            const angle = (hitPos - 0.5) * Math.PI * 0.7; // -63° to 63°
            const speed = Math.sqrt(b.dx * b.dx + b.dy * b.dy);

            b.dx = Math.sin(angle) * speed;
            b.dy = -Math.abs(Math.cos(angle) * speed);
            b.y = paddle.y - b.radius - 1;
        }

        // Brick collisions
        for (const brick of bricks) {
            if (!brick.alive) continue;

            if (
                b.x + b.radius > brick.x &&
                b.x - b.radius < brick.x + brick.width &&
                b.y + b.radius > brick.y &&
                b.y - b.radius < brick.y + brick.height
            ) {
                brick.alive = false;

                // Add score
                const state = getState();
                setState({ score: state.score + brick.points });

                // Bounce ball
                const overlapLeft = b.x + b.radius - brick.x;
                const overlapRight = brick.x + brick.width - (b.x - b.radius);
                const overlapTop = b.y + b.radius - brick.y;
                const overlapBottom = brick.y + brick.height - (b.y - b.radius);

                const minOverlapX = Math.min(overlapLeft, overlapRight);
                const minOverlapY = Math.min(overlapTop, overlapBottom);

                if (minOverlapX < minOverlapY) {
                    b.dx = -b.dx;
                } else {
                    b.dy = -b.dy;
                }

                // Math brick triggers question
                if (brick.isMathBrick) {
                    triggerMathQuestion();
                    return;
                }

                // Chance to spawn power-up
                if (Math.random() < 0.2) {
                    spawnPowerUp(brick.x + brick.width / 2, brick.y);
                }

                break;
            }
        }
    }
}

/**
 * Update power-ups
 */
function updatePowerUps() {
    for (let i = powerUps.length - 1; i >= 0; i--) {
        const pu = powerUps[i];
        pu.y += 2;

        // Collect power-up
        if (
            pu.y + pu.radius >= paddle.y &&
            pu.x >= paddle.x &&
            pu.x <= paddle.x + paddle.width
        ) {
            activatePowerUp(pu.type);
            powerUps.splice(i, 1);
            continue;
        }

        // Remove if off screen
        if (pu.y > canvas.height) {
            powerUps.splice(i, 1);
        }
    }
}

/**
 * Spawn a power-up
 */
function spawnPowerUp(x, y) {
    const types = ['longPaddle', 'multiball', 'slowMotion'];
    const type = types[Math.floor(Math.random() * types.length)];

    const colors = {
        longPaddle: 'hsl(45, 95%, 55%)',
        multiball: 'hsl(180, 80%, 50%)',
        slowMotion: 'hsl(280, 80%, 60%)'
    };

    powerUps.push({
        x,
        y,
        radius: 12,
        type,
        color: colors[type]
    });
}

/**
 * Activate a power-up
 */
function activatePowerUp(type) {
    const indicators = {
        longPaddle: document.getElementById('pu-long'),
        multiball: document.getElementById('pu-multi'),
        slowMotion: document.getElementById('pu-slow')
    };

    switch (type) {
        case 'longPaddle':
            paddle.width = paddle.baseWidth * 1.5;
            activePowerUps.longPaddle = true;
            indicators.longPaddle.classList.remove('hidden');

            setTimeout(() => {
                paddle.width = paddle.baseWidth;
                activePowerUps.longPaddle = false;
                indicators.longPaddle.classList.add('hidden');
            }, 10000);
            break;

        case 'multiball':
            // Spawn 2 extra balls
            for (let i = 0; i < 2; i++) {
                extraBalls.push({
                    x: ball.x,
                    y: ball.y,
                    radius: BALL_RADIUS,
                    dx: ball.dx * (i === 0 ? -1 : 1) + (Math.random() - 0.5) * 2,
                    dy: ball.dy,
                    attached: false
                });
            }
            activePowerUps.multiball = true;
            indicators.multiball.classList.remove('hidden');

            setTimeout(() => {
                activePowerUps.multiball = false;
                indicators.multiball.classList.add('hidden');
            }, 15000);
            break;

        case 'slowMotion':
            activePowerUps.slowMotion = true;
            indicators.slowMotion.classList.remove('hidden');

            setTimeout(() => {
                activePowerUps.slowMotion = false;
                indicators.slowMotion.classList.add('hidden');
            }, 8000);
            break;
    }

    createConfetti(15);
}

/**
 * Trigger a math question
 */
function triggerMathQuestion() {
    isPaused = true;

    showMathModal({
        showHints: true,
        onCorrect: () => {
            recordCorrect(20);
            // Random power-up reward
            if (Math.random() < 0.5) {
                const types = ['longPaddle', 'multiball', 'slowMotion'];
                activatePowerUp(types[Math.floor(Math.random() * types.length)]);
            }
            isPaused = false;
            lastTime = performance.now();
            gameLoop = requestAnimationFrame(update);
        },
        onIncorrect: () => {
            recordIncorrect();
            shakeElement(document.querySelector('.canvas-wrapper'));
            isPaused = false;
            lastTime = performance.now();
            gameLoop = requestAnimationFrame(update);
        }
    });
}

/**
 * Draw everything
 */
function draw() {
    // Clear canvas
    ctx.fillStyle = 'rgba(15, 15, 30, 0.95)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw bricks
    for (const brick of bricks) {
        if (!brick.alive) continue;

        ctx.fillStyle = brick.color.fill;
        ctx.strokeStyle = brick.color.stroke;
        ctx.lineWidth = 2;

        // Rounded rectangle
        const r = 4;
        ctx.beginPath();
        ctx.roundRect(brick.x, brick.y, brick.width, brick.height, r);
        ctx.fill();
        ctx.stroke();

        // Math brick indicator
        if (brick.isMathBrick) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.font = 'bold 14px Outfit';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('?', brick.x + brick.width / 2, brick.y + brick.height / 2);
        }
    }

    // Draw power-ups
    for (const pu of powerUps) {
        ctx.beginPath();
        ctx.arc(pu.x, pu.y, pu.radius, 0, Math.PI * 2);
        ctx.fillStyle = pu.color;
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Icon
        ctx.fillStyle = 'white';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const icons = { longPaddle: '📏', multiball: '⚪', slowMotion: '🐢' };
        ctx.fillText(icons[pu.type] || '?', pu.x, pu.y);
    }

    // Draw paddle
    const paddleGradient = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x, paddle.y + paddle.height);
    paddleGradient.addColorStop(0, 'hsl(250, 85%, 65%)');
    paddleGradient.addColorStop(1, 'hsl(250, 85%, 45%)');

    ctx.fillStyle = paddleGradient;
    ctx.beginPath();
    ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 8);
    ctx.fill();

    // Paddle glow
    ctx.shadowColor = 'hsl(250, 85%, 60%)';
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw balls
    const allBalls = [ball, ...extraBalls];
    for (const b of allBalls) {
        const ballGradient = ctx.createRadialGradient(b.x - 3, b.y - 3, 0, b.x, b.y, b.radius);
        ballGradient.addColorStop(0, 'white');
        ballGradient.addColorStop(1, 'hsl(180, 80%, 60%)');

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = ballGradient;
        ctx.fill();

        // Ball glow
        ctx.shadowColor = 'hsl(180, 80%, 60%)';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

/**
 * Update HUD elements
 */
function updateHUD(state) {
    document.getElementById('score-value').textContent = state.score;

    const streakBadge = document.getElementById('streak-badge');
    const streakValue = document.getElementById('streak-value');
    if (state.streak > 0) {
        streakBadge.classList.remove('hidden');
        streakValue.textContent = state.streak;
    } else {
        streakBadge.classList.add('hidden');
    }

    const livesDisplay = document.getElementById('lives-display');
    livesDisplay.textContent = '❤️'.repeat(Math.max(0, state.lives));
}

/**
 * Show game over screen
 */
function showGameOver(state) {
    const overlay = document.getElementById('game-over-overlay');
    const title = document.getElementById('game-over-title');

    if (state.status === GameStatus.WIN) {
        title.textContent = '🎉 You Win!';
        createConfetti(100);
    } else {
        title.textContent = '💔 Game Over';
    }

    document.getElementById('final-score').textContent = state.score;
    document.getElementById('final-streak').textContent = state.bestStreak;

    const accuracy = state.questionsAnswered > 0
        ? Math.round((state.correctAnswers / state.questionsAnswered) * 100)
        : 0;
    document.getElementById('final-accuracy').textContent = accuracy + '%';

    overlay.classList.remove('hidden');
}

/**
 * Cleanup function
 */
function cleanup() {
    if (gameLoop) {
        cancelAnimationFrame(gameLoop);
        gameLoop = null;
    }
    if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
    }
    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('keyup', handleKeyUp);
    window.removeEventListener('resize', resizeCanvas);
}

// Add game-specific styles
const bricksStyles = document.createElement('style');
bricksStyles.textContent = `
  .bricks-game {
    height: 100vh;
    display: flex;
    flex-direction: column;
    position: relative;
    z-index: 1;
  }

  .game-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-md) var(--space-lg);
    background: var(--glass-bg);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--glass-border);
  }

  .game-hud {
    display: flex;
    align-items: center;
    gap: var(--space-lg);
  }

  .score-label {
    font-size: var(--font-size-sm);
    color: var(--text-muted);
    margin-right: var(--space-xs);
  }

  .lives-display {
    font-size: var(--font-size-lg);
    letter-spacing: 2px;
  }

  .canvas-wrapper {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-md);
    position: relative;
  }

  #game-canvas {
    border-radius: var(--radius-lg);
    box-shadow: 
      0 0 0 2px var(--glass-border),
      0 20px 50px rgba(0, 0, 0, 0.5);
  }

  .power-up-indicators {
    position: absolute;
    top: var(--space-lg);
    right: var(--space-lg);
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
  }

  .power-up-indicator {
    padding: var(--space-sm) var(--space-md);
    background: var(--glass-bg);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-md);
    font-size: var(--font-size-lg);
    animation: pulse 1s ease-in-out infinite;
  }

  .game-controls {
    padding: var(--space-md);
    text-align: center;
  }

  .control-hint {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }

  .pause-overlay, .game-over-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.8);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: var(--z-modal);
  }

  .pause-modal, .game-over-modal {
    padding: var(--space-2xl);
    text-align: center;
    max-width: 400px;
    width: 90%;
  }

  .pause-modal h2, .game-over-modal h2 {
    font-size: var(--font-size-3xl);
    margin-bottom: var(--space-xl);
  }

  .pause-modal .btn, .game-over-modal .btn {
    display: block;
    width: 100%;
    margin-bottom: var(--space-md);
  }

  .final-score {
    margin-bottom: var(--space-xl);
  }

  .final-score-label {
    display: block;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
    margin-bottom: var(--space-sm);
  }

  .final-score-value {
    font-size: var(--font-size-4xl);
    font-weight: 800;
    color: var(--accent);
  }

  .game-stats {
    display: flex;
    justify-content: center;
    gap: var(--space-xl);
    margin-bottom: var(--space-xl);
  }

  .stat {
    text-align: center;
  }

  .stat-label {
    display: block;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    margin-bottom: var(--space-xs);
  }

  .stat-value {
    font-size: var(--font-size-xl);
    font-weight: 700;
    color: var(--primary-light);
  }

  .back-btn {
    font-size: var(--font-size-sm) !important;
  }
`;
document.head.appendChild(bricksStyles);
