/**
 * Animation Utilities
 * Effects and visual feedback
 */

/**
 * Create confetti celebration effect
 * @param {number} count - Number of confetti pieces
 */
export function createConfetti(count = 50) {
    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);

    const colors = [
        'hsl(250, 85%, 60%)',  // Primary
        'hsl(320, 80%, 55%)',  // Secondary
        'hsl(45, 95%, 55%)',   // Accent
        'hsl(145, 70%, 45%)',  // Success
        'hsl(180, 80%, 50%)',  // Cyan
        'hsl(30, 90%, 55%)'    // Orange
    ];

    for (let i = 0; i < count; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.width = `${Math.random() * 10 + 5}px`;
        confetti.style.height = `${Math.random() * 10 + 5}px`;
        confetti.style.animationDuration = `${Math.random() * 2 + 2}s`;
        confetti.style.animationDelay = `${Math.random() * 0.5}s`;

        // Random shapes
        const shapes = ['50%', '0', '50% 0 0 0'];
        confetti.style.borderRadius = shapes[Math.floor(Math.random() * shapes.length)];

        container.appendChild(confetti);
    }

    // Remove after animation
    setTimeout(() => {
        container.remove();
    }, 4000);
}

/**
 * Shake an element
 * @param {HTMLElement} element - Element to shake
 */
export function shakeElement(element) {
    element.classList.remove('animate-shake');
    // Trigger reflow to restart animation
    void element.offsetWidth;
    element.classList.add('animate-shake');

    setTimeout(() => {
        element.classList.remove('animate-shake');
    }, 500);
}

/**
 * Flash effect for correct/incorrect feedback
 * @param {HTMLElement} element - Element to flash
 * @param {string} type - 'success' or 'error'
 */
export function flashElement(element, type = 'success') {
    const color = type === 'success'
        ? 'hsla(145, 70%, 45%, 0.3)'
        : 'hsla(0, 75%, 55%, 0.3)';

    const originalBg = element.style.backgroundColor;
    element.style.transition = 'background-color 0.1s ease';
    element.style.backgroundColor = color;

    setTimeout(() => {
        element.style.backgroundColor = originalBg;
        setTimeout(() => {
            element.style.transition = '';
        }, 100);
    }, 200);
}

/**
 * Pulse animation on an element
 * @param {HTMLElement} element - Element to pulse
 */
export function pulseElement(element) {
    element.classList.add('animate-pulse');
    setTimeout(() => {
        element.classList.remove('animate-pulse');
    }, 2000);
}

/**
 * Create floating text animation
 * @param {HTMLElement} parent - Parent element to attach to
 * @param {string} text - Text to display
 * @param {Object} options - Options
 */
export function createFloatingText(parent, text, options = {}) {
    const {
        color = 'var(--success)',
        duration = 1000,
        offsetX = 0,
        offsetY = 0
    } = options;

    const floater = document.createElement('div');
    floater.textContent = text;
    floater.style.cssText = `
    position: absolute;
    top: ${50 + offsetY}%;
    left: ${50 + offsetX}%;
    transform: translate(-50%, -50%);
    color: ${color};
    font-weight: 700;
    font-size: 1.5rem;
    pointer-events: none;
    z-index: 100;
    animation: floatUp ${duration}ms ease-out forwards;
  `;

    // Add keyframes if not already present
    if (!document.querySelector('#floatUpKeyframes')) {
        const style = document.createElement('style');
        style.id = 'floatUpKeyframes';
        style.textContent = `
      @keyframes floatUp {
        0% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -150%) scale(1.5);
        }
      }
    `;
        document.head.appendChild(style);
    }

    parent.style.position = 'relative';
    parent.appendChild(floater);

    setTimeout(() => {
        floater.remove();
    }, duration);
}

/**
 * Typewriter effect for text
 * @param {HTMLElement} element - Element to type into
 * @param {string} text - Text to type
 * @param {number} speed - Characters per second
 * @returns {Promise} Resolves when typing is complete
 */
export function typeWriter(element, text, speed = 50) {
    return new Promise(resolve => {
        let i = 0;
        element.textContent = '';

        const timer = setInterval(() => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(timer);
                resolve();
            }
        }, 1000 / speed);
    });
}

/**
 * Countdown animation
 * @param {HTMLElement} element - Element to show countdown in
 * @param {number} from - Start number
 * @param {Function} onComplete - Callback when done
 */
export function countdown(element, from = 3, onComplete = () => { }) {
    let count = from;

    const tick = () => {
        if (count > 0) {
            element.textContent = count;
            element.style.transform = 'scale(1.5)';
            element.style.opacity = '1';

            setTimeout(() => {
                element.style.transform = 'scale(0.8)';
                element.style.opacity = '0.5';
            }, 500);

            count--;
            setTimeout(tick, 1000);
        } else {
            element.textContent = 'GO!';
            element.style.transform = 'scale(2)';
            element.style.opacity = '1';
            element.style.color = 'var(--success)';

            setTimeout(() => {
                element.style.opacity = '0';
                onComplete();
            }, 500);
        }
    };

    element.style.transition = 'all 0.3s ease';
    tick();
}

/**
 * Progress bar animation
 * @param {HTMLElement} fillElement - Progress bar fill element
 * @param {number} percent - Target percentage (0-100)
 * @param {number} duration - Animation duration in ms
 */
export function animateProgress(fillElement, percent, duration = 300) {
    fillElement.style.transition = `width ${duration}ms ease-out`;
    fillElement.style.width = `${Math.max(0, Math.min(100, percent))}%`;
}
