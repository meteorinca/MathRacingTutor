/**
 * Math Problem Generator
 * Generates multiplication problems from 3×2 to 12×12
 * Includes hints and tricks for each times table
 */

// Store last few problems to avoid immediate repeats
let recentProblems = [];
const RECENT_HISTORY_SIZE = 5;

/**
 * Times Table Tricks and Hints
 * These are helpful memorization tricks for each table
 */
export const timesTableHints = {
    2: {
        title: "The 2s - Double It!",
        tricks: [
            "Just double the number! 2 × 7 = 7 + 7 = 14",
            "Count by 2s: 2, 4, 6, 8, 10, 12...",
            "All answers are even numbers"
        ]
    },
    3: {
        title: "The 3s - Pattern Power",
        tricks: [
            "Add the digits of the answer - they always add up to 3, 6, or 9!",
            "Example: 3 × 7 = 21, and 2 + 1 = 3 ✓",
            "Pattern: 3, 6, 9, 12, 15, 18, 21, 24, 27, 30...",
            "Every third number (in ones place): 3, 6, 9, 2, 5, 8, 1, 4, 7, 0"
        ]
    },
    4: {
        title: "The 4s - Double Double!",
        tricks: [
            "Double the number, then double it again!",
            "Example: 4 × 6 = (6 × 2) × 2 = 12 × 2 = 24",
            "Or just double the 2× table answer"
        ]
    },
    5: {
        title: "The 5s - High Five!",
        tricks: [
            "All answers end in 0 or 5",
            "Odd numbers × 5 end in 5, even numbers × 5 end in 0",
            "Quick trick: Take half the number and add a 0 (or 5 if odd)",
            "Example: 5 × 8 = half of 8 is 4, add 0 = 40"
        ]
    },
    6: {
        title: "The 6s - Even Magic",
        tricks: [
            "When multiplying 6 by an even number, they both end in the same digit!",
            "6 × 2 = 12, 6 × 4 = 24, 6 × 6 = 36, 6 × 8 = 48",
            "Notice: 6 × 4 = 24 (both end in 4!)",
            "6 = 5 + 1, so (n × 5) + n = n × 6"
        ]
    },
    7: {
        title: "The 7s - Step by Step",
        tricks: [
            "7 is tricky but has patterns too!",
            "7 × 8 = 56 (5, 6, 7, 8 in order!)",
            "Use fingers: 7 × n = (10 × n) - (3 × n)",
            "Break it down: 7 × 6 = (5 × 6) + (2 × 6) = 30 + 12 = 42"
        ]
    },
    8: {
        title: "The 8s - Triple Double!",
        tricks: [
            "Double, double, double! (×2, ×2, ×2)",
            "Example: 8 × 7 = 7→14→28→56",
            "Or: 8 = 10 - 2, so (n × 10) - (n × 2)",
            "Example: 8 × 6 = 60 - 12 = 48"
        ]
    },
    9: {
        title: "The 9s - Finger Magic! 🖐️",
        tricks: [
            "THE FINGER TRICK: Hold up 10 fingers. For 9 × n, put down finger #n.",
            "Fingers on left = tens digit, fingers on right = ones digit!",
            "Example: 9 × 7 = put down 7th finger = 6 left, 3 right = 63",
            "The digits ALWAYS add up to 9! (18: 1+8=9, 27: 2+7=9, etc.)",
            "Tens digit is always one less than the multiplier (9×7: tens=6)"
        ]
    },
    10: {
        title: "The 10s - Easy Peasy!",
        tricks: [
            "Just add a zero to the end!",
            "10 × 7 = 70, 10 × 12 = 120",
            "The easiest table of all!"
        ]
    },
    11: {
        title: "The 11s - Double Digits",
        tricks: [
            "For 1-9: Just repeat the digit! 11 × 7 = 77",
            "For 11 × 11 = 121 (palindrome!)",
            "For 11 × 12: Add digits (1+2=3), put in middle = 132",
            "Pattern: 11, 22, 33, 44, 55, 66, 77, 88, 99, 110, 121, 132"
        ]
    },
    12: {
        title: "The 12s - Dozen Power",
        tricks: [
            "12 = 10 + 2, so use: (n × 10) + (n × 2)",
            "Example: 12 × 7 = 70 + 14 = 84",
            "Or think of a dozen: 12 × 4 = 4 dozen = 48",
            "12 × 12 = 144 (a gross!)"
        ]
    }
};

/**
 * Generate a random multiplication problem
 * @param {Object} options - Configuration options
 * @param {number} options.minFactor1 - Minimum for first factor (default: 3)
 * @param {number} options.maxFactor1 - Maximum for first factor (default: 12)
 * @param {number} options.minFactor2 - Minimum for second factor (default: 2)
 * @param {number} options.maxFactor2 - Maximum for second factor (default: 12)
 * @returns {Object} Problem object with factors, answer, and hints
 */
export function generateProblem(options = {}) {
    const {
        minFactor1 = 3,
        maxFactor1 = 12,
        minFactor2 = 2,
        maxFactor2 = 12
    } = options;

    let factor1, factor2;
    let attempts = 0;
    const maxAttempts = 50;

    // Generate a problem that wasn't recently used
    do {
        factor1 = Math.floor(Math.random() * (maxFactor1 - minFactor1 + 1)) + minFactor1;
        factor2 = Math.floor(Math.random() * (maxFactor2 - minFactor2 + 1)) + minFactor2;
        attempts++;
    } while (
        attempts < maxAttempts &&
        recentProblems.some(p =>
            (p.factor1 === factor1 && p.factor2 === factor2) ||
            (p.factor1 === factor2 && p.factor2 === factor1)
        )
    );

    const answer = factor1 * factor2;

    // Get hints for both factors
    const hints = [];
    if (timesTableHints[factor1]) {
        hints.push(timesTableHints[factor1]);
    }
    if (timesTableHints[factor2] && factor2 !== factor1) {
        hints.push(timesTableHints[factor2]);
    }

    const problem = {
        factor1,
        factor2,
        answer,
        questionText: `${factor1} × ${factor2}`,
        hints
    };

    // Update recent problems history
    recentProblems.push(problem);
    if (recentProblems.length > RECENT_HISTORY_SIZE) {
        recentProblems.shift();
    }

    return problem;
}

/**
 * Generate multiple wrong answers for multiple choice
 * @param {number} correctAnswer - The correct answer
 * @param {number} count - Number of wrong answers to generate
 * @returns {number[]} Array of wrong answers
 */
export function generateWrongAnswers(correctAnswer, count = 3) {
    const wrongAnswers = new Set();

    // Generate wrong answers close to the correct answer
    while (wrongAnswers.size < count) {
        // Different strategies for generating plausible wrong answers
        const strategy = Math.floor(Math.random() * 4);
        let wrong;

        switch (strategy) {
            case 0: // Off by small amount
                wrong = correctAnswer + (Math.random() < 0.5 ? -1 : 1) * (Math.floor(Math.random() * 10) + 1);
                break;
            case 1: // Common mistake (off by factor)
                wrong = correctAnswer + (Math.random() < 0.5 ? -1 : 1) * Math.floor(correctAnswer / (Math.floor(Math.random() * 3) + 2));
                break;
            case 2: // Digit swap approximation
                wrong = correctAnswer + (Math.random() < 0.5 ? 9 : -9);
                break;
            case 3: // Random nearby
                wrong = correctAnswer + Math.floor(Math.random() * 21) - 10;
                break;
        }

        // Ensure wrong answer is positive, different from correct, and not already in set
        if (wrong > 0 && wrong !== correctAnswer && !wrongAnswers.has(wrong)) {
            wrongAnswers.add(wrong);
        }
    }

    return Array.from(wrongAnswers);
}

/**
 * Generate a complete multiple choice question
 * @param {Object} options - Problem generation options
 * @returns {Object} Question with problem, choices, and correct index
 */
export function generateMultipleChoice(options = {}) {
    const problem = generateProblem(options);
    const wrongAnswers = generateWrongAnswers(problem.answer);

    // Combine correct and wrong answers, then shuffle
    const choices = [problem.answer, ...wrongAnswers];
    shuffleArray(choices);

    return {
        ...problem,
        choices,
        correctIndex: choices.indexOf(problem.answer)
    };
}

/**
 * Shuffle an array in place (Fisher-Yates)
 * @param {Array} array - Array to shuffle
 */
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

/**
 * Check if an answer is correct
 * @param {number} userAnswer - User's answer
 * @param {number} correctAnswer - Correct answer
 * @returns {boolean}
 */
export function checkAnswer(userAnswer, correctAnswer) {
    return parseInt(userAnswer, 10) === correctAnswer;
}

/**
 * Get a random hint for a specific times table
 * @param {number} factor - The times table (2-12)
 * @returns {string|null} A random hint or null if not found
 */
export function getRandomHint(factor) {
    const hints = timesTableHints[factor];
    if (!hints) return null;
    return hints.tricks[Math.floor(Math.random() * hints.tricks.length)];
}

/**
 * Format time in MM:SS
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time
 */
export function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Reset the recent problems history
 */
export function resetHistory() {
    recentProblems = [];
}
