# Project Structure

## Root Files

### Frontend Files
- `index.html` - Main HTML structure with three screens (start, game, game over)
- `game.js` - Core game logic, state management, canvas rendering, and API calls
- `style.css` - Styling with Kiro brand colors (purple #790ECB on dark backgrounds)
- `kiro-logo.png` - Game sprite image (Kiro brand logo)

### Backend Files
- `server.py` - Flask API server with two endpoints for score management
- `requirements.txt` - Python dependencies (Flask, flask-cors)
- `scores.json` - Persistent storage for top 10 high scores (auto-generated)

### Configuration
- `.kiro/steering/` - AI assistant steering rules and guidelines
- `.vscode/` - VS Code workspace settings
- `venv/` - Python virtual environment (if used)

## Code Organization

### game.js Structure
- `CONFIG` object - Centralized game configuration constants
- `game` object - Global game state (score, lives, combo, kiros array, canvas refs)
- Initialization functions - Canvas setup, image loading, event listeners
- Game loop - Main update/render cycle using requestAnimationFrame
- Spawn/update logic - Kiro lifecycle management
- Event handlers - Click detection and collision checking
- API integration - Score submission and leaderboard fetching

### server.py Structure
- Flask app initialization with CORS
- Helper functions for JSON file I/O
- Two REST endpoints:
  - `GET /api/scores` - Retrieve top 10 scores
  - `POST /api/scores` - Submit new score

### index.html Structure
- Three screen divs (start, game, gameover) with visibility toggling
- HUD overlay for game stats
- Canvas element for rendering
- Scoreboard display with dynamic score entries

## Conventions
- Game state managed through single `game` object
- Screen transitions via CSS class toggling (`hidden` class)
- Kiro entities stored in array with lifecycle flags (`alive`, `disappearing`)
- Fallback rendering (purple circles) if image fails to load
