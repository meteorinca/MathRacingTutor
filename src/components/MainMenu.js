/**
 * Main Menu Component
 * Beautiful landing page with game selection
 */

import { startGame } from '../utils/gameState.js';

export function renderMainMenu(container) {
    container.innerHTML = `
    <div class="animated-bg"></div>
    
    <main class="menu-container">
      <header class="menu-header">
        <h1 class="heading-1 text-gradient menu-title">Math Racing Tutor</h1>
        <p class="menu-subtitle">Master Your Times Tables the Fun Way!</p>
        <div class="menu-badge">
          <span class="badge-icon">🎯</span>
          <span>3×2 to 12×12</span>
        </div>
      </header>

      <section class="game-cards">
        <article class="game-card glass-card glass-card-hover" id="card-bricks">
          <div class="card-glow card-glow-primary"></div>
          <div class="card-icon">🧱</div>
          <h2 class="card-title">Break the Bricks</h2>
          <p class="card-description">
            Smash bricks with your paddle! Answer math questions to unlock powerful upgrades.
          </p>
          <ul class="card-features">
            <li><span class="feature-icon">🎮</span> Classic Breakout Gameplay</li>
            <li><span class="feature-icon">⚡</span> Power-up System</li>
            <li><span class="feature-icon">🏆</span> Score Challenge</li>
          </ul>
          <button class="btn btn-primary btn-lg card-btn" id="btn-play-bricks">
            <span>Play Now</span>
            <span class="btn-arrow">→</span>
          </button>
        </article>

        <article class="game-card glass-card glass-card-hover" id="card-racing">
          <div class="card-glow card-glow-secondary"></div>
          <div class="card-icon">🏎️</div>
          <h2 class="card-title">Math Racing</h2>
          <p class="card-description">
            Race against AI opponents! Quick math = faster speed. Beat them to the finish!
          </p>
          <ul class="card-features">
            <li><span class="feature-icon">🤖</span> 3 AI Competitors</li>
            <li><span class="feature-icon">⏱️</span> Speed Challenges</li>
            <li><span class="feature-icon">🔥</span> Streak Bonuses</li>
          </ul>
          <button class="btn btn-secondary btn-lg card-btn" id="btn-play-racing">
            <span>Play Now</span>
            <span class="btn-arrow">→</span>
          </button>
        </article>
      </section>

      <footer class="menu-footer">
        <p class="footer-text">Built with ❤️ for students everywhere</p>
        <div class="footer-tips">
          <span class="tip-icon">💡</span>
          <span>Tip: Each times table has special tricks to help you remember!</span>
        </div>
      </footer>
    </main>
  `;

    // Add event listeners
    document.getElementById('btn-play-bricks').addEventListener('click', () => {
        startGame('bricks');
        window.dispatchEvent(new CustomEvent('navigateTo', { detail: 'bricks' }));
    });

    document.getElementById('btn-play-racing').addEventListener('click', () => {
        startGame('racing');
        window.dispatchEvent(new CustomEvent('navigateTo', { detail: 'racing' }));
    });

    // Add entrance animations
    const cards = container.querySelectorAll('.game-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(40px)';

        setTimeout(() => {
            card.style.transition = 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 200 + index * 150);
    });
}

// Menu-specific styles
const menuStyles = document.createElement('style');
menuStyles.textContent = `
  .menu-container {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: var(--space-2xl) var(--space-lg);
    position: relative;
    z-index: 1;
  }

  .menu-header {
    text-align: center;
    margin-bottom: var(--space-3xl);
  }

  .menu-title {
    margin-bottom: var(--space-md);
    text-shadow: 0 0 60px hsla(var(--primary-hue), 80%, 50%, 0.5);
  }

  .menu-subtitle {
    font-size: var(--font-size-xl);
    color: var(--text-secondary);
    margin-bottom: var(--space-lg);
  }

  .menu-badge {
    display: inline-flex;
    align-items: center;
    gap: var(--space-sm);
    padding: var(--space-sm) var(--space-lg);
    background: var(--glass-bg);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-full);
    font-weight: 600;
    color: var(--accent);
  }

  .badge-icon {
    font-size: var(--font-size-lg);
  }

  .game-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: var(--space-xl);
    width: 100%;
    max-width: 900px;
  }

  .game-card {
    position: relative;
    padding: var(--space-2xl);
    text-align: center;
    overflow: hidden;
  }

  .card-glow {
    position: absolute;
    width: 200px;
    height: 200px;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.3;
    transition: opacity var(--transition-normal);
    pointer-events: none;
  }

  .card-glow-primary {
    background: var(--primary);
    top: -50px;
    right: -50px;
  }

  .card-glow-secondary {
    background: var(--secondary);
    top: -50px;
    right: -50px;
  }

  .game-card:hover .card-glow {
    opacity: 0.5;
  }

  .card-icon {
    font-size: 4rem;
    margin-bottom: var(--space-lg);
    display: block;
  }

  .card-title {
    font-size: var(--font-size-2xl);
    font-weight: 700;
    margin-bottom: var(--space-md);
    color: var(--text-primary);
  }

  .card-description {
    color: var(--text-secondary);
    margin-bottom: var(--space-lg);
    line-height: 1.6;
  }

  .card-features {
    list-style: none;
    text-align: left;
    margin-bottom: var(--space-xl);
  }

  .card-features li {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    padding: var(--space-sm) 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }

  .feature-icon {
    font-size: var(--font-size-md);
  }

  .card-btn {
    width: 100%;
    position: relative;
    z-index: 1;
  }

  .btn-arrow {
    transition: transform var(--transition-normal);
  }

  .card-btn:hover .btn-arrow {
    transform: translateX(5px);
  }

  .menu-footer {
    margin-top: var(--space-3xl);
    text-align: center;
  }

  .footer-text {
    color: var(--text-muted);
    margin-bottom: var(--space-md);
  }

  .footer-tips {
    display: inline-flex;
    align-items: center;
    gap: var(--space-sm);
    padding: var(--space-sm) var(--space-lg);
    background: hsla(var(--accent-hue), 80%, 50%, 0.1);
    border: 1px solid hsla(var(--accent-hue), 80%, 50%, 0.2);
    border-radius: var(--radius-full);
    font-size: var(--font-size-sm);
    color: var(--accent);
  }

  @media (max-width: 768px) {
    .game-cards {
      grid-template-columns: 1fr;
    }
    
    .menu-header {
      margin-bottom: var(--space-xl);
    }
    
    .card-icon {
      font-size: 3rem;
    }
  }
`;
document.head.appendChild(menuStyles);
