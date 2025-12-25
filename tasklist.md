# Project Task List

This document outlines the development phases for the Math Racing Tutor web application.

## Phase 1: Project Initialization
- [ ] **Setup Vite Project**: Initialize a new Vite project with Vanilla JS.
- [ ] **Directory Structure**: Create folders for `components`, `styles`, `assets`, `utils`, and `games`.
- [ ] **Global Styles**:
    - [ ] Define CSS variables for colors (premium palette), fonts, and spacing.
    - [ ] Set up `index.css` with a modern reset and base styles.
    - [ ] Implement utility classes for glassmorphism and layout.

## Phase 2: Core Logic (The "Brain")
- [ ] **Math Problem Generator**:
    - [ ] Create a function to generate problems from 3x2 to 12x12.
    - [ ] Implement difficulty scaling (optional).
    - [ ] Ensure "randomness" avoids immediate repeats.
- [ ] **Game State Manager**:
    - [ ] Track current score.
    - [ ] Track current streak (correct answers in a row).
    - [ ] Manage game status (Menu, Playing, Paused, GameOver).

## Phase 3: Game 1 - Break the Bricks
- [ ] **Canvas Setup**: Initialize HTML5 Canvas for the game board.
- [ ] **Game Entities**:
    - [ ] **Paddle**: Movement logic (mouse/keyboard).
    - [ ] **Ball**: Physics (bouncing off walls/paddle/bricks).
    - [ ] **Bricks**: Layout generation and collision detection.
- [ ] **Math Integration**:
    - [ ] Trigger a math modal/overlay when special bricks are hit or on a timer.
    - [ ] **Power-ups**:
        - [ ] Implement "Longer Platform" logic.
        - [ ] Implement "Multi-ball" logic.
- [ ] **Game Loop**: Handle start, win, and loss conditions.

## Phase 4: Game 2 - Math Racing
- [ ] **Track Rendering**: Create a visual representation of a race track (top-down or side-scrolling).
- [ ] **Player Car**:
    - [ ] Visual asset (CSS or Canvas).
    - [ ] Movement logic based on "Speed" variable.
- [ ] **Bot AI**:
    - [ ] Generate 3 bot players with random names.
    - [ ] Implement AI logic: Bots answer "virtually" at varying speeds/accuracy.
- [ ] **Math Integration**:
    - [ ] Continuous stream of questions.
    - [ ] Correct answer = Speed boost / Move forward.
    - [ ] Wrong answer = Stumble / Slow down.
- [ ] **Race Logic**: Detect finish line crossing and rank players.

## Phase 5: UI/UX & Polish
- [ ] **Main Menu**:
    - [ ] Beautiful landing page with game selection cards.
    - [ ] Animated background.
- [ ] **In-Game UI**:
    - [ ] HUD for Score, Lives, and Current Question.
    - [ ] Feedback animations (confetti for correct answers, shake for wrong).
- [ ] **Game Over Screen**:
    - [ ] Display final score/rank.
    - [ ] "Play Again" button.
- [ ] **Responsiveness**: Ensure games scale correctly on different screen sizes.

## Phase 6: Future Extensions (Post-MVP)
- [ ] **User Settings**: Toggle sound/music.
- [ ] **Custom Problem Ranges**: UI to select specific tables.
- [ ] **Local Storage**: Save high scores locally.
