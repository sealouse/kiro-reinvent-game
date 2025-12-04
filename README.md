# Kiro Shooting Game

A fast-paced shooting game where you click on spawning Kiro characters to score points!

## Features
- Click on Kiro characters as fast as possible to score points
- 3 lives to start - lose a life if Kiro disappears before you click
- Build combos - get 10 consecutive hits to gain an extra life
- Game difficulty increases as you progress
- Top 10 high scores saved with Python backend
- Crosshair cursor during gameplay

## How to Run

### 1. Install Python Dependencies
```bash
pip install -r requirements.txt
```

### 2. Start the Backend Server
```bash
python server.py
```
The server will run on `http://localhost:5000`

### 3. Open the Game
Open `index.html` in your web browser (you can double-click it or use a local server)

## Game Configuration

You can easily adjust game difficulty by modifying these values in `game.js`:

```javascript
const CONFIG = {
    SPAWN_RATE_MIN: 1000,      // Minimum spawn rate (ms)
    SPAWN_RATE_MAX: 2000,      // Maximum spawn rate (ms)
    KIRO_DISPLAY_TIME: 2500,   // How long Kiro stays visible (ms)
    COMBO_FOR_LIFE: 10,        // Combos needed to gain a life
    KIRO_SIZE_PERCENT: 0.05,   // Kiro size (5% of canvas width)
    MAX_POINTS: 100,           // Maximum points per click
    DIFFICULTY_INCREASE: 0.95  // Difficulty multiplier per level
};
```

## How to Play
1. Click "START GAME" to begin
2. Click on Kiro characters as they appear
3. Faster clicks = more points (up to 100 points)
4. Get 10 combos in a row to gain an extra life
5. Game ends when you run out of lives
6. Enter your name to save your score to the leaderboard

Enjoy the game!
