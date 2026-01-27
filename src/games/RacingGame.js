/**
 * Math Racing Game
 * Race against AI bots by answering math questions
 */

import { getState, setState, subscribe, recordCorrect, recordIncorrect, endGame, pauseGame, resumeGame, GameStatus } from '../utils/gameState.js';
import { generateProblem, checkAnswer, timesTableHints } from '../utils/mathGenerator.js';
import { createConfetti, shakeElement, flashElement, createFloatingText, countdown } from '../utils/animations.js';

// Game constants
const TRACK_LENGTH = 100; // Percentage to finish
const QUESTION_TIME_LIMIT = 10; // Seconds per question
const BOT_NAMES = ['Minecraft22', 'Swifty13', 'BeastMode', 'MathWiz99', 'RoboRacer', 'SpeedyPixel', 'NoobSlayer', 'ProGamer'];

// Game state
let gameLoop = null;
let players = [];
let currentProblem = null;
let questionTimer = 0;
let raceStarted = false;
let hintVisible = false;
let lastTime = 0;
let unsubscribe = null;

/**
 * Initialize and render the racing game
 * @param {HTMLElement} container - Container element
 */
export function renderRacingGame(container) {
  container.innerHTML = `
    <div class="animated-bg"></div>
    
    <div class="game-container racing-game">
      <header class="game-header">
        <button class="btn btn-ghost btn-icon back-btn" id="back-to-menu">
          ← Back
        </button>
        
        <div class="game-hud">
          <div class="score-display">
            <span class="score-label">Score</span>
            <span class="score-value" id="score-value">0</span>
          </div>
          
          <div class="streak-badge hidden" id="streak-badge">
            🔥 <span id="streak-value">0</span>
          </div>
        </div>
        
        <button class="btn btn-ghost btn-icon" id="pause-btn">
          ⏸️
        </button>
      </header>
      
      <main class="race-area">
        <div class="track-container">
          <div class="finish-line">🏁</div>
          <div class="track" id="track">
            <!-- Player lanes will be inserted here -->
          </div>
        </div>
        
        <div class="question-panel glass-card" id="question-panel">
          <div class="countdown-overlay" id="countdown-overlay">
            <span class="countdown-number" id="countdown-number">3</span>
          </div>
          
          <div class="question-content" id="question-content">
            <div class="timer-bar">
              <div class="timer-fill" id="timer-fill"></div>
            </div>
            
            <div class="question-display">
              <span class="question-text" id="question-text">3 × 7</span>
              <span class="question-equals">=</span>
              <span class="question-answer" id="question-answer">?</span>
            </div>
            
            <div class="answer-input-container">
              <input 
                type="number" 
                class="input answer-input" 
                id="answer-input" 
                placeholder="?"
                autocomplete="off"
                inputmode="numeric"
              />
              <button class="btn btn-success submit-btn" id="submit-btn">
                ✓
              </button>
            </div>
            
            <div class="hint-box" id="hint-box">
              <div class="hint-toggle" id="hint-toggle">
                <span>💡 Need a hint?</span>
                <span class="hint-toggle-icon">▼</span>
              </div>
              <div class="hint-content" id="hint-content">
                <!-- Hints will be inserted here -->
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <footer class="race-footer">
        <div class="leaderboard glass-card" id="leaderboard">
          <h3>🏆 Leaderboard</h3>
          <ol id="leaderboard-list"></ol>
        </div>
      </footer>
    </div>
    
    <div class="pause-overlay hidden" id="pause-overlay">
      <div class="glass-card pause-modal">
        <h2>⏸️ Paused</h2>
        <button class="btn btn-primary btn-lg" id="resume-btn">Resume Race</button>
        <button class="btn btn-ghost" id="quit-btn">Quit to Menu</button>
      </div>
    </div>
    
    <div class="game-over-overlay hidden" id="game-over-overlay">
      <div class="glass-card game-over-modal">
        <h2 id="game-over-title">Race Complete!</h2>
        <div class="final-position" id="final-position">
          <span class="position-medal">🥇</span>
          <span class="position-text">1st Place!</span>
        </div>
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
        <button class="btn btn-primary btn-lg" id="play-again-btn">Race Again</button>
        <button class="btn btn-ghost" id="menu-btn">Back to Menu</button>
      </div>
    </div>
  `;

  // Initialize the race
  initRace();

  // Set up event listeners
  setupEventListeners();

  // Subscribe to state changes
  unsubscribe = subscribe((state, oldState) => {
    updateHUD(state);
  });

  // Start with countdown
  startCountdown();
}

/**
 * Initialize race with players
 */
function initRace() {
  // Create player (index 0)
  players = [{
    name: 'You',
    isPlayer: true,
    progress: 0,
    speed: 0,
    color: 'hsl(250, 85%, 60%)',
    image: '/assets/racing/player_car.png',
    correctAnswers: 0,
    wrongAnswers: 0
  }];

  // Create 3 AI bots with distinct cars
  const botImages = [
    '/assets/racing/enemy_car_1.png',
    '/assets/racing/enemy_car_2.png',
    '/assets/racing/enemy_car_3.png'
  ];

  // Shuffle bot images
  const shuffledImages = [...botImages].sort(() => Math.random() - 0.5);

  const usedNames = new Set();
  for (let i = 0; i < 3; i++) {
    let name;
    do {
      name = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
    } while (usedNames.has(name));
    usedNames.add(name);

    players.push({
      name,
      isPlayer: false,
      progress: 0,
      speed: 0.8 + Math.random() * 0.4, // Base speed variation
      difficulty: 0.5 + Math.random() * 0.4, // Accuracy 50-90%
      color: `hsl(${(i + 1) * 60 + 100}, 70%, 50%)`,
      image: shuffledImages[i],
      nextAnswerTime: 0,
      answerInterval: 2000 + Math.random() * 3000 // 2-5 seconds per answer
    });
  }

  // Render track
  renderTrack();

  // Reset state
  currentProblem = null;
  questionTimer = 0;
  raceStarted = false;
  hintVisible = false;
}

/**
 * Render race track with player lanes
 */
function renderTrack() {
  const track = document.getElementById('track');

  track.innerHTML = players.map((player, index) => `
    <div class="lane" style="--lane-color: ${player.color}">
      <div class="lane-label">
        <img src="${player.image}" class="car-icon-small" alt="car" />
        <span class="player-name ${player.isPlayer ? 'is-you' : ''}">${player.name}</span>
      </div>
      <div class="lane-track">
        <img 
            src="${player.image}" 
            class="car" 
            id="car-${index}" 
            style="left: 0%"
            alt="${player.name}'s car"
        />
        <!-- Progress bar removed, using car position -->
      </div>
    </div>
  `).join('');

  updateLeaderboard();
}

/**
 * Update positions on track
 */
function updateTrackPositions() {
  for (let i = 0; i < players.length; i++) {
    const car = document.getElementById(`car-${i}`);

    if (car) {
      // Visual clamping to keep car on track (0% to 95%)
      const visualProgress = Math.min(players[i].progress, 95);
      car.style.left = `${visualProgress}%`;
    }
  }

  updateLeaderboard();
}

/**
 * Update leaderboard
 */
function updateLeaderboard() {
  const sorted = [...players].sort((a, b) => b.progress - a.progress);
  const list = document.getElementById('leaderboard-list');

  list.innerHTML = sorted.map((player, index) => `
    <li class="${player.isPlayer ? 'is-you' : ''}">
      <span class="position">${index + 1}.</span>
      <img src="${player.image}" class="car-icon-small" style="width: 20px;" />
      <span class="name">${player.name}</span>
      <span class="percent">${Math.floor(player.progress)}%</span>
    </li>
  `).join('');
}

/**
 * Start countdown before race
 */
function startCountdown() {
  const overlay = document.getElementById('countdown-overlay');
  const number = document.getElementById('countdown-number');
  const content = document.getElementById('question-content');

  overlay.classList.remove('hidden');
  content.style.visibility = 'hidden';

  countdown(number, 3, () => {
    overlay.classList.add('hidden');
    content.style.visibility = 'visible';
    startRace();
  });
}

/**
 * Start the race
 */
function startRace() {
  raceStarted = true;

  // Generate first problem
  nextQuestion();

  // Focus input
  document.getElementById('answer-input').focus();

  // Start game loop
  lastTime = performance.now();
  gameLoop = requestAnimationFrame(update);
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
  // Answer submission
  const submitBtn = document.getElementById('submit-btn');
  const input = document.getElementById('answer-input');

  submitBtn.addEventListener('click', submitAnswer);

  // Focus management
  input.addEventListener('blur', () => {
    // Only re-focus if game is active and not paused
    const state = getState();
    if (state.status === GameStatus.PLAYING && raceStarted) {
      setTimeout(() => input.focus(), 10);
    }
  });

  // Global Key Listener for game input
  const handleGlobalKey = (e) => {
    const state = getState();
    if (state.status !== GameStatus.PLAYING || !raceStarted) return;

    // Determine if we should handle this key
    if (e.key === 'Enter') {
      submitAnswer();
      e.preventDefault();
    } else if (/^[0-9]$/.test(e.key)) {
      // Check if input is focused. If not, append to it and focus
      if (document.activeElement !== input) {
        input.focus();
        // value is handled by native input behavior now that it's focused
        // but we might've missed the key press if it wasn't focused
        input.value += e.key;
        e.preventDefault();
      }
    } else if (e.key === 'Backspace') {
      if (document.activeElement !== input) {
        input.focus();
      }
    }
  };

  window.addEventListener('keydown', handleGlobalKey);
  // Store reference to remove later
  window._racingGlobalKeyHandler = handleGlobalKey;


  // Hint toggle
  document.getElementById('hint-toggle').addEventListener('click', () => {
    hintVisible = !hintVisible;
    document.getElementById('hint-box').classList.toggle('open', hintVisible);
  });

  // Navigation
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
    initRace();
    setState({
      status: GameStatus.PLAYING,
      score: 0,
      streak: 0,
      questionsAnswered: 0,
      correctAnswers: 0
    });
    startCountdown();
  });

  document.getElementById('menu-btn').addEventListener('click', () => {
    cleanup();
    setState({ status: GameStatus.MENU });
    window.dispatchEvent(new CustomEvent('navigateTo', { detail: 'menu' }));
  });
}

/**
 * Toggle pause
 */
function togglePause() {
  const state = getState();

  if (state.status === GameStatus.PLAYING) {
    pauseGame();
    document.getElementById('pause-overlay').classList.remove('hidden');
  } else if (state.status === GameStatus.PAUSED) {
    resumeGame();
    document.getElementById('pause-overlay').classList.add('hidden');
    lastTime = performance.now();
    gameLoop = requestAnimationFrame(update);
  }
}

/**
 * Generate next question
 */
function nextQuestion() {
  currentProblem = generateProblem();
  questionTimer = QUESTION_TIME_LIMIT * 1000;
  hintVisible = false;

  // Update UI
  document.getElementById('question-text').textContent = currentProblem.questionText;
  document.getElementById('question-answer').textContent = '?';
  document.getElementById('question-answer').className = 'question-answer';
  document.getElementById('answer-input').value = '';
  document.getElementById('answer-input').disabled = false;
  document.getElementById('submit-btn').disabled = false;
  document.getElementById('hint-box').classList.remove('open');

  // Update hints
  const hintContent = document.getElementById('hint-content');
  if (currentProblem.hints.length > 0) {
    const allTricks = currentProblem.hints.flatMap(h =>
      h.tricks.map(t => `<li>${t}</li>`)
    ).join('');

    hintContent.innerHTML = `
      <p class="hint-title">${currentProblem.hints.map(h => h.title).join(' & ')}</p>
      <ul class="hint-list">${allTricks}</ul>
    `;
  }

  // Focus input
  document.getElementById('answer-input').focus();
}

/**
 * Submit answer
 */
function submitAnswer() {
  const input = document.getElementById('answer-input');
  const userAnswer = input.value.trim();

  if (!userAnswer || !currentProblem) {
    shakeElement(input);
    return;
  }

  const isCorrect = checkAnswer(userAnswer, currentProblem.answer);
  const answerDisplay = document.getElementById('question-answer');
  const panel = document.getElementById('question-panel');

  answerDisplay.textContent = currentProblem.answer;
  input.disabled = true;
  document.getElementById('submit-btn').disabled = true;

  if (isCorrect) {
    // Correct!
    flashElement(panel, 'success');
    answerDisplay.classList.add('answer-correct');
    createFloatingText(panel, '+15', { color: 'var(--success)' });

    recordCorrect(15);
    players[0].progress += 8 + getState().streak * 0.5; // Streak bonus
    players[0].correctAnswers++;

    createConfetti(20);
  } else {
    // Wrong
    shakeElement(panel);
    flashElement(panel, 'error');
    answerDisplay.classList.add('answer-incorrect');

    recordIncorrect();
    players[0].progress -= 2; // Small penalty
    players[0].progress = Math.max(0, players[0].progress);
    players[0].wrongAnswers++;
  }

  updateTrackPositions();

  // Check for race end
  if (players[0].progress >= TRACK_LENGTH) {
    finishRace();
    return;
  }

  // Next question after short delay
  setTimeout(() => {
    if (getState().status === GameStatus.PLAYING) {
      nextQuestion();
    }
  }, 800);
}

/**
 * Main update loop
 */
function update(currentTime) {
  const state = getState();

  if (state.status !== GameStatus.PLAYING || !raceStarted) {
    return;
  }

  const deltaTime = currentTime - lastTime;
  lastTime = currentTime;

  // Update question timer
  questionTimer -= deltaTime;
  const timerPercent = Math.max(0, (questionTimer / (QUESTION_TIME_LIMIT * 1000)) * 100);
  document.getElementById('timer-fill').style.width = `${timerPercent}%`;

  // Timer color warning
  const timerFill = document.getElementById('timer-fill');
  if (timerPercent < 30) {
    timerFill.style.background = 'var(--error)';
  } else if (timerPercent < 60) {
    timerFill.style.background = 'var(--accent)';
  } else {
    timerFill.style.background = 'linear-gradient(90deg, var(--primary), var(--secondary))';
  }

  // Time's up!
  if (questionTimer <= 0 && currentProblem) {
    const answerDisplay = document.getElementById('question-answer');
    answerDisplay.textContent = currentProblem.answer;
    answerDisplay.classList.add('answer-incorrect');

    recordIncorrect();
    players[0].wrongAnswers++;

    shakeElement(document.getElementById('question-panel'));

    setTimeout(() => {
      if (getState().status === GameStatus.PLAYING) {
        nextQuestion();
      }
    }, 1000);

    currentProblem = null;
  }

  // Update bot positions
  updateBots(deltaTime);

  // Update visual positions
  updateTrackPositions();

  // Check for race end (any player finishes)
  const finished = players.find(p => p.progress >= TRACK_LENGTH);
  if (finished) {
    finishRace();
    return;
  }

  gameLoop = requestAnimationFrame(update);
}

/**
 * Update bot behavior
 */
function updateBots(deltaTime) {
  for (let i = 1; i < players.length; i++) {
    const bot = players[i];

    // Bots "answer" at intervals
    bot.nextAnswerTime -= deltaTime;

    if (bot.nextAnswerTime <= 0) {
      // Bot attempts to answer
      const isCorrect = Math.random() < bot.difficulty;

      if (isCorrect) {
        bot.progress += 5 + Math.random() * 3;
      } else {
        bot.progress -= 1;
        bot.progress = Math.max(0, bot.progress);
      }

      // Reset timer with some randomness
      bot.nextAnswerTime = bot.answerInterval * (0.8 + Math.random() * 0.4);
    }

    // Slight continuous movement to make it feel alive
    bot.progress += bot.speed * deltaTime * 0.001;
  }
}

/**
 * Finish the race
 */
function finishRace() {
  raceStarted = false;

  if (gameLoop) {
    cancelAnimationFrame(gameLoop);
    gameLoop = null;
  }

  // Determine final positions
  const sorted = [...players].sort((a, b) => b.progress - a.progress);
  const playerPosition = sorted.findIndex(p => p.isPlayer) + 1;

  const state = getState();
  endGame(playerPosition === 1);

  // Update game over screen
  const medals = ['🥇', '🥈', '🥉', '4️⃣'];
  const positionTexts = ['1st Place!', '2nd Place!', '3rd Place!', '4th Place'];

  const positionMedal = document.querySelector('.position-medal');
  const positionText = document.querySelector('.position-text');
  const title = document.getElementById('game-over-title');

  positionMedal.textContent = medals[playerPosition - 1];
  positionText.textContent = positionTexts[playerPosition - 1];

  if (playerPosition === 1) {
    title.textContent = '🎉 Victory!';
    title.style.color = 'var(--accent)';

    // Massive celebration (fireworks)
    let duration = 3000;
    let end = Date.now() + duration;

    (function frame() {
      createConfetti(50);
      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  } else if (playerPosition === 2) {
    title.textContent = 'So Close!';
    title.style.color = '#fff';
    createConfetti(30);
  } else {
    title.textContent = 'Race Complete!';
    title.style.color = '#fff';
  }

  document.getElementById('final-score').textContent = state.score;
  document.getElementById('final-streak').textContent = state.bestStreak;

  const accuracy = state.questionsAnswered > 0
    ? Math.round((state.correctAnswers / state.questionsAnswered) * 100)
    : 0;
  document.getElementById('final-accuracy').textContent = accuracy + '%';

  document.getElementById('game-over-overlay').classList.remove('hidden');
}

/**
 * Update HUD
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
}

/**
 * Cleanup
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
  if (window._racingGlobalKeyHandler) {
    window.removeEventListener('keydown', window._racingGlobalKeyHandler);
    window._racingGlobalKeyHandler = null;
  }
}


