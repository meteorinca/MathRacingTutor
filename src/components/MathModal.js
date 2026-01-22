/**
 * Math Question Modal Component
 * Shows math problems with hints
 */

import { generateProblem, checkAnswer, timesTableHints } from '../utils/mathGenerator.js';
import { createConfetti, shakeElement, flashElement, createFloatingText } from '../utils/animations.js';

let currentProblem = null;
let onAnswerCallback = null;
let hintVisible = false;

/**
 * Create and show the math modal
 * @param {Object} options - Modal options
 * @param {Function} options.onCorrect - Callback when answer is correct
 * @param {Function} options.onIncorrect - Callback when answer is incorrect
 * @param {boolean} options.showHints - Whether to show hint toggle
 */
export function showMathModal(options = {}) {
    const { onCorrect = () => { }, onIncorrect = () => { }, showHints = true } = options;

    // Generate new problem
    currentProblem = generateProblem();
    hintVisible = false;

    onAnswerCallback = { onCorrect, onIncorrect };

    // Remove existing modal if present
    const existingModal = document.querySelector('.math-modal-overlay');
    if (existingModal) existingModal.remove();

    // Create modal HTML
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay math-modal-overlay';

    // Build hints HTML
    let hintsHTML = '';
    if (showHints && currentProblem.hints.length > 0) {
        const allTricks = currentProblem.hints.flatMap(h =>
            h.tricks.map(t => `<li>${t}</li>`)
        ).join('');

        hintsHTML = `
      <div class="hint-box" id="hint-box">
        <div class="hint-toggle" id="hint-toggle">
          <span>💡 Need a hint?</span>
          <span class="hint-toggle-icon">▼</span>
        </div>
        <div class="hint-content">
          <p class="hint-title">${currentProblem.hints.map(h => h.title).join(' & ')}</p>
          <ul class="hint-list">
            ${allTricks}
          </ul>
        </div>
      </div>
    `;
    }

    overlay.innerHTML = `
    <div class="modal glass-card math-modal" id="math-modal">
      <div class="modal-header">
        <span class="modal-emoji">🧮</span>
        <h2 class="modal-title">Solve This!</h2>
      </div>
      
      <div class="problem-display" id="problem-display">
        <span class="problem-text">${currentProblem.questionText}</span>
        <span class="problem-equals">=</span>
        <span class="problem-answer" id="problem-answer">?</span>
      </div>
      
      <div class="input-container">
        <input 
          type="number" 
          class="input math-input" 
          id="answer-input" 
          placeholder="Your answer"
          autocomplete="off"
          inputmode="numeric"
        />
      </div>
      
      <div class="modal-buttons">
        <button class="btn btn-success btn-lg submit-btn" id="submit-answer">
          Check Answer ✓
        </button>
      </div>
      
      ${hintsHTML}
      
      <div class="feedback-message hidden" id="feedback-message"></div>
    </div>
  `;

    document.body.appendChild(overlay);

    // Focus input
    const input = document.getElementById('answer-input');
    setTimeout(() => input.focus(), 100);

    // Event listeners
    document.getElementById('submit-answer').addEventListener('click', handleSubmit);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSubmit();
    });

    // Hint toggle
    const hintToggle = document.getElementById('hint-toggle');
    if (hintToggle) {
        hintToggle.addEventListener('click', () => {
            const hintBox = document.getElementById('hint-box');
            hintVisible = !hintVisible;
            hintBox.classList.toggle('open', hintVisible);
        });
    }

    // Click outside to close (optional - disabled for now)
    // overlay.addEventListener('click', (e) => {
    //   if (e.target === overlay) closeMathModal();
    // });
}

/**
 * Handle answer submission
 */
function handleSubmit() {
    const input = document.getElementById('answer-input');
    const userAnswer = input.value.trim();

    if (!userAnswer) {
        shakeElement(input);
        return;
    }

    const isCorrect = checkAnswer(userAnswer, currentProblem.answer);
    const modal = document.getElementById('math-modal');
    const answerDisplay = document.getElementById('problem-answer');
    const feedback = document.getElementById('feedback-message');

    answerDisplay.textContent = currentProblem.answer;

    if (isCorrect) {
        // Correct answer!
        flashElement(modal, 'success');
        createFloatingText(modal, '+10', { color: 'var(--success)' });
        feedback.innerHTML = `<span class="feedback-correct">🎉 Correct!</span>`;
        feedback.classList.remove('hidden');
        answerDisplay.classList.add('answer-correct');

        createConfetti(30);

        setTimeout(() => {
            closeMathModal();
            if (onAnswerCallback) onAnswerCallback.onCorrect();
        }, 800);
    } else {
        // Wrong answer
        shakeElement(modal);
        flashElement(modal, 'error');
        feedback.innerHTML = `<span class="feedback-incorrect">❌ The answer was ${currentProblem.answer}</span>`;
        feedback.classList.remove('hidden');
        answerDisplay.classList.add('answer-incorrect');

        setTimeout(() => {
            closeMathModal();
            if (onAnswerCallback) onAnswerCallback.onIncorrect();
        }, 1500);
    }

    // Disable input after submission
    input.disabled = true;
    document.getElementById('submit-answer').disabled = true;
}

/**
 * Close the math modal
 */
export function closeMathModal() {
    const overlay = document.querySelector('.math-modal-overlay');
    if (overlay) {
        overlay.style.animation = 'fadeOut 0.2s ease forwards';
        setTimeout(() => overlay.remove(), 200);
    }
}

// Add math modal styles
const mathModalStyles = document.createElement('style');
mathModalStyles.textContent = `
  @keyframes fadeOut {
    to { opacity: 0; }
  }

  .math-modal {
    padding: var(--space-2xl);
    text-align: center;
    max-width: 450px;
  }

  .modal-header {
    margin-bottom: var(--space-xl);
  }

  .modal-emoji {
    font-size: 3rem;
    display: block;
    margin-bottom: var(--space-sm);
  }

  .modal-title {
    font-size: var(--font-size-2xl);
    font-weight: 700;
    color: var(--text-primary);
  }

  .problem-display {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-md);
    margin-bottom: var(--space-xl);
    font-size: var(--font-size-4xl);
    font-weight: 800;
  }

  .problem-text {
    color: var(--primary-light);
  }

  .problem-equals {
    color: var(--text-muted);
  }

  .problem-answer {
    color: var(--text-secondary);
    min-width: 80px;
    padding: var(--space-sm) var(--space-md);
    background: var(--glass-bg);
    border-radius: var(--radius-md);
    transition: all var(--transition-normal);
  }

  .problem-answer.answer-correct {
    color: var(--success);
    background: hsla(145, 70%, 45%, 0.2);
  }

  .problem-answer.answer-incorrect {
    color: var(--error);
    background: hsla(0, 75%, 55%, 0.2);
  }

  .math-input {
    font-size: var(--font-size-2xl) !important;
    padding: var(--space-lg) !important;
  }

  .modal-buttons {
    margin-top: var(--space-lg);
  }

  .submit-btn {
    width: 100%;
  }

  .feedback-message {
    margin-top: var(--space-lg);
    padding: var(--space-md);
    border-radius: var(--radius-md);
    font-weight: 600;
    font-size: var(--font-size-lg);
  }

  .feedback-correct {
    color: var(--success);
  }

  .feedback-incorrect {
    color: var(--error);
  }

  /* Hint box styles */
  .hint-box {
    margin-top: var(--space-xl);
    text-align: left;
  }

  .hint-title {
    font-weight: 600;
    color: var(--accent);
    margin-bottom: var(--space-sm);
  }

  .hint-list {
    list-style: none;
    padding: 0;
  }

  .hint-list li {
    padding: var(--space-xs) 0;
    padding-left: var(--space-md);
    position: relative;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }

  .hint-list li::before {
    content: '→';
    position: absolute;
    left: 0;
    color: var(--accent);
  }

  @media (max-width: 480px) {
    .problem-display {
      font-size: var(--font-size-3xl);
      flex-wrap: wrap;
    }
  }
`;
document.head.appendChild(mathModalStyles);
