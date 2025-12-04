from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)

SCORES_FILE = 'scores.json'

def load_scores():
    """Load scores from JSON file"""
    if os.path.exists(SCORES_FILE):
        with open(SCORES_FILE, 'r') as f:
            return json.load(f)
    return []

def save_scores(scores):
    """Save scores to JSON file"""
    with open(SCORES_FILE, 'w') as f:
        json.dump(scores, f, indent=2)

@app.route('/api/scores', methods=['GET'])
def get_scores():
    """Get top 10 high scores"""
    scores = load_scores()
    # Sort by score descending and return top 10
    scores.sort(key=lambda x: x['score'], reverse=True)
    return jsonify(scores[:10])

@app.route('/api/scores', methods=['POST'])
def add_score():
    """Add a new score"""
    data = request.json
    
    if not data or 'name' not in data or 'score' not in data:
        return jsonify({'error': 'Invalid data'}), 400
    
    scores = load_scores()
    
    # Add new score
    new_score = {
        'name': data['name'],
        'score': data['score']
    }
    scores.append(new_score)
    
    # Sort and keep top 10
    scores.sort(key=lambda x: x['score'], reverse=True)
    scores = scores[:10]
    
    save_scores(scores)
    
    return jsonify({'success': True, 'scores': scores}), 201

@app.route('/')
def index():
    """Serve the main index.html file"""
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def static_files(path):
    """Serve static files (JS, CSS, images, audio, etc.)"""
    return send_from_directory('.', path)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
