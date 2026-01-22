/**
 * Game State Manager
 * Centralized state management for both games
 */

// Game status enum
export const GameStatus = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'game_over',
    WIN: 'win'
};

// Create initial state
function createInitialState() {
    return {
        status: GameStatus.MENU,
        score: 0,
        streak: 0,
        bestStreak: 0,
        lives: 3,
        level: 1,
        questionsAnswered: 0,
        correctAnswers: 0,
        timeElapsed: 0,
        currentGame: null, // 'bricks' or 'racing'
        highScores: {
            bricks: 0,
            racing: 0
        }
    };
}

// Current state
let state = createInitialState();

// State change listeners
const listeners = new Set();

/**
 * Get the current state (returns a copy)
 * @returns {Object} Current state
 */
export function getState() {
    return { ...state };
}

/**
 * Update state with new values
 * @param {Object} updates - Object with state updates
 */
export function setState(updates) {
    const oldState = { ...state };
    state = { ...state, ...updates };

    // Notify listeners
    listeners.forEach(listener => listener(state, oldState));
}

/**
 * Subscribe to state changes
 * @param {Function} listener - Callback function (newState, oldState) => void
 * @returns {Function} Unsubscribe function
 */
export function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/**
 * Reset state to initial values
 * @param {boolean} keepHighScores - Whether to preserve high scores
 */
export function resetState(keepHighScores = true) {
    const highScores = state.highScores;
    state = createInitialState();
    if (keepHighScores) {
        state.highScores = highScores;
    }
    listeners.forEach(listener => listener(state, null));
}

/**
 * Start a new game
 * @param {string} gameType - 'bricks' or 'racing'
 */
export function startGame(gameType) {
    resetState(true);
    setState({
        status: GameStatus.PLAYING,
        currentGame: gameType,
        lives: gameType === 'bricks' ? 3 : Infinity
    });
}

/**
 * Record a correct answer
 * @param {number} points - Points to add
 */
export function recordCorrect(points = 10) {
    const newStreak = state.streak + 1;
    const bonus = Math.floor(newStreak / 3) * 5; // Streak bonus every 3 correct

    setState({
        score: state.score + points + bonus,
        streak: newStreak,
        bestStreak: Math.max(newStreak, state.bestStreak),
        questionsAnswered: state.questionsAnswered + 1,
        correctAnswers: state.correctAnswers + 1
    });
}

/**
 * Record an incorrect answer
 */
export function recordIncorrect() {
    setState({
        streak: 0,
        questionsAnswered: state.questionsAnswered + 1
    });
}

/**
 * Lose a life
 * @returns {boolean} True if game over (no lives left)
 */
export function loseLife() {
    const newLives = state.lives - 1;
    setState({ lives: newLives });

    if (newLives <= 0) {
        endGame(false);
        return true;
    }
    return false;
}

/**
 * End the current game
 * @param {boolean} won - Whether the player won
 */
export function endGame(won = false) {
    // Update high score if applicable
    const currentGame = state.currentGame;
    if (currentGame && state.score > state.highScores[currentGame]) {
        setState({
            highScores: {
                ...state.highScores,
                [currentGame]: state.score
            }
        });
    }

    setState({
        status: won ? GameStatus.WIN : GameStatus.GAME_OVER
    });
}

/**
 * Pause the game
 */
export function pauseGame() {
    if (state.status === GameStatus.PLAYING) {
        setState({ status: GameStatus.PAUSED });
    }
}

/**
 * Resume the game
 */
export function resumeGame() {
    if (state.status === GameStatus.PAUSED) {
        setState({ status: GameStatus.PLAYING });
    }
}

/**
 * Update elapsed time
 * @param {number} seconds - Time in seconds
 */
export function updateTime(seconds) {
    setState({ timeElapsed: seconds });
}

/**
 * Get accuracy percentage
 * @returns {number} Accuracy (0-100)
 */
export function getAccuracy() {
    if (state.questionsAnswered === 0) return 0;
    return Math.round((state.correctAnswers / state.questionsAnswered) * 100);
}

/**
 * Load high scores from localStorage
 */
export function loadHighScores() {
    try {
        const saved = localStorage.getItem('mathRacingTutor_highScores');
        if (saved) {
            const highScores = JSON.parse(saved);
            setState({ highScores });
        }
    } catch (e) {
        console.warn('Could not load high scores:', e);
    }
}

/**
 * Save high scores to localStorage
 */
export function saveHighScores() {
    try {
        localStorage.setItem('mathRacingTutor_highScores', JSON.stringify(state.highScores));
    } catch (e) {
        console.warn('Could not save high scores:', e);
    }
}
