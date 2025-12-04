# Technology Stack

## Frontend
- **Vanilla JavaScript** (ES6+) - No frameworks, pure DOM manipulation
- **HTML5 Canvas** - For game rendering and sprite drawing
- **CSS3** - Custom styling with Kiro brand colors

## Backend
- **Python 3.x** with Flask web framework
- **Flask-CORS** - Cross-origin resource sharing for API access
- **JSON file storage** - Simple persistent storage for high scores

## Architecture
- Client-side game loop using `requestAnimationFrame`
- RESTful API for score management (GET/POST endpoints)
- Separation of concerns: game logic, rendering, and state management

## Common Commands

### Setup
```bash
# Install Python dependencies
pip install -r requirements.txt
```

### Running the Application
```bash
# Start the backend server (required for leaderboard)
python server.py
# Server runs on http://localhost:5000

# Open the game
# Simply open index.html in a web browser
```

### Development
- No build process required - direct file editing
- Refresh browser to see changes
- Check browser console for game logs and errors

## Key Libraries
- Flask 3.0.0
- flask-cors 4.0.0

## Configuration
Game difficulty and behavior can be adjusted via the `CONFIG` object in `game.js`:
- Spawn rates, display times, combo requirements, scoring, difficulty scaling
