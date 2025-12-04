// Ghost Type Enum
const GhostType = {
    NORMAL: 'normal',
    RED: 'red',
    ORANGE: 'orange',
    GREEN: 'green'
};

// Game Configuration
const CONFIG = {
    SPAWN_RATE_MIN: 1000,      // 1 second
    SPAWN_RATE_MAX: 2000,      // 2 seconds
    KIRO_DISPLAY_TIME: 2500,   // 2.5 seconds
    COMBO_FOR_LIFE: 10,        // 10 combos to gain a life
    KIRO_SIZE_PERCENT: 0.05,   // 5% of canvas width
    MAX_POINTS: 100,           // Maximum points for instant click
    DIFFICULTY_INCREASE: 0.95  // Multiply spawn time by this each level
};

// Game State
const game = {
    state: 'start', // 'start', 'playing', 'gameOver'
    score: 0,
    lives: 3,
    combo: 0,
    kiros: [],
    canvas: null,
    ctx: null,
    kiroImage: null,
    spawnTimer: null,
    lastSpawnTime: 0,
    currentSpawnRate: CONFIG.SPAWN_RATE_MIN,
    level: 1
};

// Audio Manager
const AudioManager = {
    sounds: {},
    
    init() {
        // Define sound files
        // NOTE: Replace placeholder files with actual audio files for production
        const soundFiles = {
            spooky: 'sounds/spooky.mp3',
            explode: 'sounds/explode.mp3',
            redGhost: 'sounds/red-ghost.mp3',
            orangeGhost: 'sounds/orange-ghost.mp3',
            greenGhost: 'sounds/green-ghost.mp3'
        };
        
        // Preload all sounds
        for (const [name, path] of Object.entries(soundFiles)) {
            const audio = new Audio();
            audio.src = path;
            audio.preload = 'auto';
            
            audio.addEventListener('error', () => {
                console.warn(`Failed to load audio file: ${path}`);
            });
            
            this.sounds[name] = audio;
        }
        
        console.log('Audio system initialized');
    },
    
    play(soundName) {
        const sound = this.sounds[soundName];
        
        if (!sound) {
            console.warn(`Sound not found: ${soundName}`);
            return;
        }
        
        // Clone the audio element to allow multiple simultaneous plays
        const soundClone = sound.cloneNode();
        
        soundClone.addEventListener('error', () => {
            console.warn(`Error playing sound: ${soundName}`);
        });
        
        soundClone.play().catch(err => {
            console.warn(`Could not play sound ${soundName}:`, err.message);
        });
    },
    
    async preload() {
        // Return a promise that resolves when all sounds are loaded
        const loadPromises = Object.values(this.sounds).map(audio => {
            return new Promise((resolve) => {
                if (audio.readyState >= 2) {
                    resolve();
                } else {
                    audio.addEventListener('canplaythrough', resolve, { once: true });
                    audio.addEventListener('error', resolve, { once: true });
                }
            });
        });
        
        return Promise.all(loadPromises);
    }
};

// Particle Class
class Particle {
    constructor(x, y, vx, vy, color, size) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.life = 60; // frames
        this.maxLife = 60;
        this.color = color;
        this.size = size;
    }
    
    update(deltaTime = 1) {
        // Update position based on velocity
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        
        // Apply gravity (for confetti)
        this.vy += 0.2 * deltaTime;
        
        // Decrease life
        this.life -= deltaTime;
    }
    
    render(ctx) {
        // Calculate opacity based on remaining life
        const alpha = this.life / this.maxLife;
        
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Particle System Manager
const ParticleSystem = {
    particles: [],
    
    createSuccessParticles(x, y) {
        const particleCount = 8 + Math.floor(Math.random() * 5); // 8-12 particles
        const colors = ['#790ECB', '#FFFFFF', '#A855F7', '#E9D5FF']; // purple/white variations
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const speed = 2 + Math.random() * 2; // moderate velocity
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = 3 + Math.random() * 2;
            
            this.particles.push(new Particle(x, y, vx, vy, color, size));
        }
    },
    
    createExplosionParticles(x, y) {
        const particleCount = 15 + Math.floor(Math.random() * 6); // 15-20 particles
        const colors = ['#FF0000', '#FF4500', '#FF6347', '#FFA500']; // red/orange variations
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5;
            const speed = 4 + Math.random() * 3; // high velocity
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = 3 + Math.random() * 3;
            
            this.particles.push(new Particle(x, y, vx, vy, color, size));
        }
    },
    
    createConfetti() {
        const particleCount = 50 + Math.floor(Math.random() * 30); // 50+ particles
        const colors = [
            '#FF0000', '#FF7F00', '#FFFF00', '#00FF00', 
            '#0000FF', '#4B0082', '#9400D3', '#FF1493'
        ]; // rainbow colors
        
        for (let i = 0; i < particleCount; i++) {
            const x = Math.random() * game.canvas.width;
            const y = -10 - Math.random() * 50; // spawn from top
            const vx = (Math.random() - 0.5) * 2;
            const vy = Math.random() * 2 + 1; // falling animation
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = 4 + Math.random() * 4;
            
            const particle = new Particle(x, y, vx, vy, color, size);
            particle.life = 120; // longer life for confetti
            particle.maxLife = 120;
            
            this.particles.push(particle);
        }
    },
    
    update(deltaTime = 1) {
        // Update all particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(deltaTime);
            
            // Remove dead particles
            if (this.particles[i].life <= 0) {
                this.particles.splice(i, 1);
            }
        }
        
        // Cap maximum particle count to prevent memory issues
        if (this.particles.length > 500) {
            this.particles.splice(0, this.particles.length - 500);
        }
    },
    
    render(ctx) {
        this.particles.forEach(particle => {
            particle.render(ctx);
        });
    }
};

// Helper functions for colored particles
function createOrangeParticles(x, y) {
    const particleCount = 8 + Math.floor(Math.random() * 5); // 8-12 particles
    const colors = ['#FF8800', '#FFA500', '#FFB347', '#FF9500']; // orange variations
    
    for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount;
        const speed = 2 + Math.random() * 2; // moderate velocity
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = 3 + Math.random() * 2;
        
        ParticleSystem.particles.push(new Particle(x, y, vx, vy, color, size));
    }
}

function createGreenParticles(x, y) {
    const particleCount = 8 + Math.floor(Math.random() * 5); // 8-12 particles
    const colors = ['#00FF00', '#00DD00', '#00BB00', '#32CD32']; // green variations
    
    for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount;
        const speed = 2 + Math.random() * 2; // moderate velocity
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = 3 + Math.random() * 2;
        
        ParticleSystem.particles.push(new Particle(x, y, vx, vy, color, size));
    }
}

// Initialize game
function init() {
    game.canvas = document.getElementById('game-canvas');
    game.ctx = game.canvas.getContext('2d');
    
    // Set canvas size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Initialize audio system
    AudioManager.init();
    
    // Load Kiro image
    game.kiroImage = new Image();
    game.kiroImage.onload = function() {
        console.log('Kiro image loaded successfully!');
    };
    game.kiroImage.onerror = function() {
        console.error('Failed to load kiro-logo.png');
    };
    game.kiroImage.src = 'kiro-logo.png';
    
    // Event listeners
    document.getElementById('start-button').addEventListener('click', startGame);
    document.getElementById('restart-button').addEventListener('click', restartGame);
    document.getElementById('submit-score').addEventListener('click', submitScore);
    document.getElementById('view-leaderboard-button').addEventListener('click', openLeaderboardModal);
    document.getElementById('close-leaderboard-button').addEventListener('click', closeLeaderboardModal);
    game.canvas.addEventListener('click', handleCanvasClick);
    
    // Close modal when clicking on overlay
    document.querySelector('.modal-overlay').addEventListener('click', closeLeaderboardModal);
    
    // Start game loop
    gameLoop();
}

function resizeCanvas() {
    game.canvas.width = window.innerWidth;
    game.canvas.height = window.innerHeight;
}

function startGame() {
    game.state = 'playing';
    game.score = 0;
    game.lives = 3;
    game.combo = 0;
    game.kiros = [];
    game.level = 1;
    game.currentSpawnRate = CONFIG.SPAWN_RATE_MIN;
    game.lastSpawnTime = Date.now();
    
    updateHUD();
    showScreen('game-screen');
    document.getElementById('game-screen').classList.add('playing');
    
    // Resize canvas after showing the screen
    setTimeout(() => {
        resizeCanvas();
        console.log('Canvas resized to:', game.canvas.width, 'x', game.canvas.height);
    }, 0);
}

function restartGame() {
    startGame();
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById(screenId).classList.remove('hidden');
    
    if (screenId !== 'game-screen') {
        document.getElementById('game-screen').classList.remove('playing');
    }
}

function updateHUD() {
    document.getElementById('score').textContent = game.score;
    document.getElementById('lives').textContent = game.lives;
    document.getElementById('combo').textContent = game.combo;
}

function spawnKiro() {
    if (game.state !== 'playing') return;
    
    const kiroSize = game.canvas.width * CONFIG.KIRO_SIZE_PERCENT;
    
    // Random position ensuring Kiro is fully visible
    const x = Math.random() * (game.canvas.width - kiroSize);
    const y = Math.random() * (game.canvas.height - kiroSize);
    
    // Weighted random selection for ghost type
    // 70% normal, 10% red, 10% orange, 10% green
    const rand = Math.random();
    let type, colorTint;
    
    if (rand < 0.7) {
        type = GhostType.NORMAL;
        colorTint = null;
    } else if (rand < 0.8) {
        type = GhostType.RED;
        colorTint = '#FF0000';
    } else if (rand < 0.9) {
        type = GhostType.ORANGE;
        colorTint = '#FF8800';
    } else {
        type = GhostType.GREEN;
        colorTint = '#00FF00';
    }
    
    const kiro = {
        x: x,
        y: y,
        size: kiroSize,
        spawnTime: Date.now(),
        maxDisplayTime: CONFIG.KIRO_DISPLAY_TIME,
        alive: true,
        type: type,
        colorTint: colorTint
    };
    
    game.kiros.push(kiro);
    console.log('Kiro spawned at', x, y, 'Type:', type, 'Total Kiros:', game.kiros.length);
}

function updateKiros() {
    const now = Date.now();
    
    for (let i = game.kiros.length - 1; i >= 0; i--) {
        const kiro = game.kiros[i];
        const timeAlive = now - kiro.spawnTime;
        
        if (timeAlive > kiro.maxDisplayTime && kiro.alive) {
            // Kiro disappeared without being clicked
            kiro.alive = false;
            game.lives--;
            game.combo = 0; // Reset combo
            updateHUD();
            
            // Create explosion particle effect at Kiro's center
            const centerX = kiro.x + kiro.size / 2;
            const centerY = kiro.y + kiro.size / 2;
            ParticleSystem.createExplosionParticles(centerX, centerY);
            
            // Play explosion sound on miss
            AudioManager.play('explode');
            
            if (game.lives <= 0) {
                endGame();
            }
            
            // Remove kiro after a short delay
            setTimeout(() => {
                const index = game.kiros.indexOf(kiro);
                if (index > -1) {
                    game.kiros.splice(index, 1);
                }
            }, 300);
        }
    }
}

function handleCanvasClick(event) {
    if (game.state !== 'playing') return;
    
    const rect = game.canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;
    
    // Check if clicked on any Kiro
    for (let i = game.kiros.length - 1; i >= 0; i--) {
        const kiro = game.kiros[i];
        
        if (!kiro.alive) continue;
        
        if (clickX >= kiro.x && clickX <= kiro.x + kiro.size &&
            clickY >= kiro.y && clickY <= kiro.y + kiro.size) {
            
            const centerX = kiro.x + kiro.size / 2;
            const centerY = kiro.y + kiro.size / 2;
            
            // Handle different ghost types
            if (kiro.type === GhostType.RED) {
                // Red Ghost: decrease lives by 1, play red sound, explosion particles
                game.lives--;
                game.combo = 0; // Reset combo on red ghost
                AudioManager.play('redGhost');
                ParticleSystem.createExplosionParticles(centerX, centerY);
                
                if (game.lives <= 0) {
                    endGame();
                }
            } else if (kiro.type === GhostType.ORANGE) {
                // Orange Ghost: increase spawn rate by 10%, play orange sound, orange particles
                game.currentSpawnRate = game.currentSpawnRate * 0.9; // Decrease interval = faster spawns
                
                // Apply bounds checking (min 500ms, max 5000ms)
                game.currentSpawnRate = Math.max(500, Math.min(5000, game.currentSpawnRate));
                
                AudioManager.play('orangeGhost');
                createOrangeParticles(centerX, centerY);
                
                // Still award points for clicking
                const timeAlive = Date.now() - kiro.spawnTime;
                const timePercent = timeAlive / kiro.maxDisplayTime;
                const points = Math.max(10, Math.floor(CONFIG.MAX_POINTS * (1 - timePercent)));
                game.score += points;
                game.combo++;
            } else if (kiro.type === GhostType.GREEN) {
                // Green Ghost: decrease spawn rate by 10%, play green sound, green particles
                game.currentSpawnRate = game.currentSpawnRate * 1.1; // Increase interval = slower spawns
                
                // Apply bounds checking (min 500ms, max 5000ms)
                game.currentSpawnRate = Math.max(500, Math.min(5000, game.currentSpawnRate));
                
                AudioManager.play('greenGhost');
                createGreenParticles(centerX, centerY);
                
                // Still award points for clicking
                const timeAlive = Date.now() - kiro.spawnTime;
                const timePercent = timeAlive / kiro.maxDisplayTime;
                const points = Math.max(10, Math.floor(CONFIG.MAX_POINTS * (1 - timePercent)));
                game.score += points;
                game.combo++;
            } else {
                // Normal Kiro: award points, play spooky sound, success particles
                const timeAlive = Date.now() - kiro.spawnTime;
                const timePercent = timeAlive / kiro.maxDisplayTime;
                const points = Math.max(10, Math.floor(CONFIG.MAX_POINTS * (1 - timePercent)));
                
                game.score += points;
                game.combo++;
                
                AudioManager.play('spooky');
                ParticleSystem.createSuccessParticles(centerX, centerY);
            }
            
            // Check for life bonus (only for normal, orange, and green ghosts)
            if (kiro.type !== GhostType.RED && game.combo >= CONFIG.COMBO_FOR_LIFE) {
                game.lives++;
                game.combo = 0;
                
                // Increase difficulty
                game.level++;
                game.currentSpawnRate = Math.max(500, game.currentSpawnRate * CONFIG.DIFFICULTY_INCREASE);
                CONFIG.KIRO_DISPLAY_TIME = Math.max(1000, CONFIG.KIRO_DISPLAY_TIME * CONFIG.DIFFICULTY_INCREASE);
            }
            
            updateHUD();
            
            // Animate Kiro disappearing
            kiro.alive = false;
            kiro.disappearing = true;
            kiro.disappearStart = Date.now();
            
            setTimeout(() => {
                const index = game.kiros.indexOf(kiro);
                if (index > -1) {
                    game.kiros.splice(index, 1);
                }
            }, 300);
            
            break;
        }
    }
}

function drawKiros() {
    const now = Date.now();
    
    game.kiros.forEach(kiro => {
        game.ctx.save();
        
        if (kiro.disappearing) {
            // Fade out animation
            const elapsed = now - kiro.disappearStart;
            const alpha = Math.max(0, 1 - (elapsed / 300));
            game.ctx.globalAlpha = alpha;
            
            // Scale down
            const scale = alpha;
            const scaledSize = kiro.size * scale;
            const offset = (kiro.size - scaledSize) / 2;
            
            // Apply color tint if present
            if (kiro.colorTint) {
                game.ctx.globalCompositeOperation = 'multiply';
                game.ctx.fillStyle = kiro.colorTint;
                game.ctx.fillRect(kiro.x + offset, kiro.y + offset, scaledSize, scaledSize);
                game.ctx.globalCompositeOperation = 'destination-in';
            }
            
            if (game.kiroImage.complete && game.kiroImage.naturalWidth > 0) {
                game.ctx.drawImage(
                    game.kiroImage,
                    kiro.x + offset,
                    kiro.y + offset,
                    scaledSize,
                    scaledSize
                );
            } else {
                // Fallback: draw colored circle
                game.ctx.fillStyle = kiro.colorTint || '#790ECB';
                game.ctx.beginPath();
                game.ctx.arc(
                    kiro.x + offset + scaledSize / 2,
                    kiro.y + offset + scaledSize / 2,
                    scaledSize / 2,
                    0,
                    Math.PI * 2
                );
                game.ctx.fill();
            }
        } else if (kiro.alive) {
            // Apply color tint if present
            if (kiro.colorTint && game.kiroImage.complete && game.kiroImage.naturalWidth > 0) {
                // First draw the image
                game.ctx.drawImage(
                    game.kiroImage,
                    kiro.x,
                    kiro.y,
                    kiro.size,
                    kiro.size
                );
                
                // Then apply color tint using multiply blend mode
                game.ctx.globalCompositeOperation = 'multiply';
                game.ctx.fillStyle = kiro.colorTint;
                game.ctx.fillRect(kiro.x, kiro.y, kiro.size, kiro.size);
                game.ctx.globalCompositeOperation = 'destination-atop';
                game.ctx.drawImage(
                    game.kiroImage,
                    kiro.x,
                    kiro.y,
                    kiro.size,
                    kiro.size
                );
            } else if (game.kiroImage.complete && game.kiroImage.naturalWidth > 0) {
                game.ctx.drawImage(
                    game.kiroImage,
                    kiro.x,
                    kiro.y,
                    kiro.size,
                    kiro.size
                );
            } else {
                // Fallback: draw colored circle
                game.ctx.fillStyle = kiro.colorTint || '#790ECB';
                game.ctx.beginPath();
                game.ctx.arc(
                    kiro.x + kiro.size / 2,
                    kiro.y + kiro.size / 2,
                    kiro.size / 2,
                    0,
                    Math.PI * 2
                );
                game.ctx.fill();
            }
        }
        
        game.ctx.restore();
    });
}

function gameLoop() {
    if (game.state === 'playing') {
        // Clear canvas
        game.ctx.clearRect(0, 0, game.canvas.width, game.canvas.height);
        
        // Update game logic
        updateKiros();
        
        // Update particles
        ParticleSystem.update();
        
        // Spawn new Kiros
        const now = Date.now();
        const spawnRate = game.currentSpawnRate + Math.random() * (CONFIG.SPAWN_RATE_MAX - game.currentSpawnRate);
        
        if (now - game.lastSpawnTime > spawnRate) {
            spawnKiro();
            game.lastSpawnTime = now;
        }
        
        // Draw Kiros
        if (game.kiroImage.complete) {
            drawKiros();
        }
        
        // Render particles
        ParticleSystem.render(game.ctx);
    } else if (game.state === 'gameOver' && ParticleSystem.particles.length > 0) {
        // Continue rendering confetti particles on game over screen
        game.ctx.clearRect(0, 0, game.canvas.width, game.canvas.height);
        ParticleSystem.update();
        ParticleSystem.render(game.ctx);
    }
    
    requestAnimationFrame(gameLoop);
}

async function endGame() {
    game.state = 'gameOver';
    document.getElementById('final-score').textContent = game.score;
    
    // Check if score ranks in top 10 for confetti
    try {
        const response = await fetch('/api/scores');
        const scores = await response.json();
        
        // Check if current score would rank in top 10
        const isHighScore = scores.length < 10 || game.score > scores[scores.length - 1].score;
        
        if (isHighScore) {
            // Trigger confetti animation
            ParticleSystem.createConfetti();
        }
    } catch (error) {
        console.error('Error checking high score:', error);
        // If we can't check, still show confetti for any score > 0
        if (game.score > 0) {
            ParticleSystem.createConfetti();
        }
    }
    
    showScreen('gameover-screen');
    loadScoreboard();
}

async function submitScore() {
    const playerName = document.getElementById('player-name').value.trim();
    
    if (!playerName) {
        alert('Please enter your name!');
        return;
    }
    
    try {
        const response = await fetch('/api/scores', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: playerName,
                score: game.score
            })
        });
        
        if (response.ok) {
            document.getElementById('player-name').value = '';
            document.getElementById('name-input-container').style.display = 'none';
            loadScoreboard();
        }
    } catch (error) {
        console.error('Error submitting score:', error);
        alert('Could not submit score. Make sure the server is running!');
    }
}

async function loadScoreboard() {
    try {
        const response = await fetch('/api/scores');
        const scores = await response.json();
        
        const scoresList = document.getElementById('scores-list');
        scoresList.innerHTML = '';
        
        scores.forEach((entry, index) => {
            const div = document.createElement('div');
            div.className = 'score-entry';
            if (entry.score === game.score && entry.name === document.getElementById('player-name').value) {
                div.classList.add('highlight');
            }
            
            div.innerHTML = `
                <span class="score-rank">#${index + 1}</span>
                <span class="score-name">${entry.name}</span>
                <span class="score-points">${entry.score}</span>
            `;
            
            scoresList.appendChild(div);
        });
    } catch (error) {
        console.error('Error loading scoreboard:', error);
        document.getElementById('scores-list').innerHTML = '<p>Could not load scores</p>';
    }
}

async function loadModalScoreboard() {
    try {
        const response = await fetch('/api/scores');
        const scores = await response.json();
        
        const scoresList = document.getElementById('modal-scores-list');
        scoresList.innerHTML = '';
        
        if (scores.length === 0) {
            scoresList.innerHTML = '<p style="text-align: center; color: #b8b8b8; padding: 20px;">No scores yet. Be the first!</p>';
            return;
        }
        
        scores.forEach((entry, index) => {
            const div = document.createElement('div');
            div.className = 'score-entry';
            
            div.innerHTML = `
                <span class="score-rank">#${index + 1}</span>
                <span class="score-name">${entry.name}</span>
                <span class="score-points">${entry.score}</span>
            `;
            
            scoresList.appendChild(div);
        });
    } catch (error) {
        console.error('Error loading modal scoreboard:', error);
        document.getElementById('modal-scores-list').innerHTML = '<p style="text-align: center; color: #ff4444; padding: 20px;">Could not load scores. Make sure the server is running!</p>';
    }
}

function openLeaderboardModal() {
    const modal = document.getElementById('leaderboard-modal');
    modal.classList.remove('hidden');
    loadModalScoreboard();
}

function closeLeaderboardModal() {
    const modal = document.getElementById('leaderboard-modal');
    modal.classList.add('hidden');
}

// Start the game when page loads
window.addEventListener('load', init);
