# Design Document

## Overview

This design document outlines the technical approach for enhancing the Kiro Shooting Game with audio-visual effects, special ghost types, and improved user experience. The enhancements include:

- Audio feedback system with spooky and explosion sounds
- Particle animation system for click and miss effects
- Confetti celebration for high scores
- Special ghost variants (Red, Orange, Green) with unique gameplay effects
- Leaderboard access from main menu
- Flask-based static file serving for unified deployment

## Architecture

### Component Structure

The enhancement maintains the existing architecture while adding new subsystems:

1. **Audio Manager**: Handles loading and playing sound effects
2. **Particle System**: Manages particle creation, animation, and cleanup
3. **Ghost Type System**: Extends Kiro spawning logic to support variants
4. **UI Enhancement**: Adds leaderboard modal and rules display to main menu
5. **Flask Static Server**: Extends Flask to serve all game assets

### Data Flow

```
User Click → Ghost Type Check → Audio + Particle Effect → Game State Update
Ghost Spawn → Type Selection → Visual Rendering with Color Tint
Game Over → Score Check → Confetti Trigger (if high score)
Main Menu → Leaderboard Button → Modal Display → API Call
Browser Request → Flask Server → Static File Response
```

## Components and Interfaces

### Audio Manager

**Purpose**: Centralized audio management for game sound effects

**Interface**:
```javascript
const AudioManager = {
    sounds: {
        spooky: HTMLAudioElement,
        explode: HTMLAudioElement,
        redGhost: HTMLAudioElement,
        orangeGhost: HTMLAudioElement,
        greenGhost: HTMLAudioElement
    },
    
    init(): void,
    play(soundName: string): void,
    preload(): Promise<void>
}
```

**Implementation Details**:
- Use HTML5 Audio API
- Preload all sounds on game initialization
- Support multiple simultaneous sound playback by cloning audio elements
- Handle audio loading errors gracefully with console warnings

### Particle System

**Purpose**: Create and animate particle effects for visual feedback

**Interface**:
```javascript
class Particle {
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    maxLife: number,
    color: string,
    size: number
}

const ParticleSystem = {
    particles: Particle[],
    
    createSuccessParticles(x: number, y: number): void,
    createExplosionParticles(x: number, y: number): void,
    createConfetti(): void,
    update(deltaTime: number): void,
    render(ctx: CanvasRenderingContext2D): void
}
```

**Implementation Details**:
- Success particles: 8-12 particles, moderate velocity, purple/white colors
- Explosion particles: 15-20 particles, high velocity, red/orange colors
- Confetti: 50+ particles, falling animation, rainbow colors
- Particles fade out based on life percentage
- Remove particles when life reaches zero
- Apply gravity to confetti particles

### Ghost Type System

**Purpose**: Extend Kiro entities with special types and behaviors

**Data Model**:
```javascript
const GhostType = {
    NORMAL: 'normal',
    RED: 'red',
    ORANGE: 'orange',
    GREEN: 'green'
}

interface Kiro {
    x: number,
    y: number,
    size: number,
    spawnTime: number,
    maxDisplayTime: number,
    alive: boolean,
    disappearing: boolean,
    type: GhostType,  // NEW
    colorTint: string  // NEW
}
```

**Spawn Logic**:
- 70% chance: Normal Kiro
- 10% chance: Red Ghost
- 10% chance: Orange Ghost
- 10% chance: Green Ghost

**Visual Rendering**:
- Apply color tint using canvas globalCompositeOperation or CSS filter
- Red Ghost: #FF0000 tint
- Orange Ghost: #FF8800 tint
- Green Ghost: #00FF00 tint

**Behavior on Click**:
- Normal: Award points, play spooky sound, success particles
- Red: Lose 1 life, play red ghost sound, explosion particles
- Orange: Increase spawn rate by 10%, play orange ghost sound, orange particles
- Green: Decrease spawn rate by 10%, play green ghost sound, green particles

### UI Enhancements

**Leaderboard Modal**:
- Add "View Leaderboard" button to main menu
- Create modal overlay with leaderboard display
- Reuse existing scoreboard loading logic
- Add close button to return to main menu

**Rules Display**:
- Add rules section to main menu below start button
- Display ghost types with colored indicators
- Use concise bullet points for each ghost effect
- Style with Kiro brand colors

### Flask Static Server

**Purpose**: Serve all game files from Flask for unified deployment

**Implementation**:
```python
from flask import Flask, send_from_directory

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def static_files(path):
    return send_from_directory('.', path)
```

**File Structure**:
- Root directory contains all game files
- Flask serves files directly from workspace
- No CORS needed since API and static files share origin
- Audio files stored in `/sounds/` directory

## Data Models

### Extended Kiro Entity

```javascript
{
    x: 450,
    y: 200,
    size: 50,
    spawnTime: 1638360000000,
    maxDisplayTime: 2500,
    alive: true,
    disappearing: false,
    type: 'red',
    colorTint: '#FF0000'
}
```

### Particle Entity

```javascript
{
    x: 450,
    y: 200,
    vx: 2.5,
    vy: -3.0,
    life: 60,
    maxLife: 60,
    color: '#790ECB',
    size: 4
}
```

### Audio Asset Manifest

```javascript
{
    spooky: 'sounds/spooky.mp3',
    explode: 'sounds/explode.mp3',
    redGhost: 'sounds/red-ghost.mp3',
    orangeGhost: 'sounds/orange-ghost.mp3',
    greenGhost: 'sounds/green-ghost.mp3'
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, several properties can be consolidated:
- Properties 7.2, 7.3, 7.4 (ghost color tints) can be combined into one property about ghost type-to-color mapping
- Properties 8.2, 8.3, 8.4, 8.5 (rules display content) are all UI examples that can be tested together
- Properties 9.1 and 9.3 (serving index.html) are redundant

### Core Properties

**Property 1: Particle creation on click**
*For any* Kiro that is clicked, the particle system should create particles at the Kiro's position
**Validates: Requirements 2.1**

**Property 2: Particle outward motion**
*For any* set of particles created from a click, the initial velocity vectors should point outward from the center point
**Validates: Requirements 2.2**

**Property 3: Particle fade over time**
*For any* particle, as its life decreases, its opacity should decrease proportionally
**Validates: Requirements 2.3**

**Property 4: Particle cleanup**
*For any* particle with life <= 0, it should be removed from the particles array
**Validates: Requirements 2.4**

**Property 5: Explosion particles on miss**
*For any* Kiro that times out without being clicked, explosion particles should be created at its position
**Validates: Requirements 4.1**

**Property 6: Explosion velocity exceeds success velocity**
*For any* explosion particle and success particle, the explosion particle's velocity magnitude should be greater
**Validates: Requirements 4.2**

**Property 7: Explosion particles use different colors**
*For any* explosion particle and success particle, they should use different color values
**Validates: Requirements 4.3**

**Property 8: Confetti particles fall from top**
*For any* confetti particle, it should spawn at the top of the screen (y = 0 or near 0) and have positive downward velocity
**Validates: Requirements 5.2**

**Property 9: Confetti cleanup**
*For any* confetti particle that completes its animation, it should be removed from the display
**Validates: Requirements 5.3**

**Property 10: Leaderboard data consistency**
*For any* set of scores, the leaderboard displayed from the main menu should show identical data to the game over screen leaderboard
**Validates: Requirements 6.4**

**Property 11: Ghost type distribution**
*For any* large sample of spawned Kiros, all ghost types (normal, red, orange, green) should appear in the population
**Validates: Requirements 7.1**

**Property 12: Ghost type color mapping**
*For any* ghost, its colorTint property should match its type: Red Ghost → red tint, Orange Ghost → orange tint, Green Ghost → green tint, Normal → no tint
**Validates: Requirements 7.2, 7.3, 7.4**

**Property 13: Red Ghost life penalty**
*For any* Red Ghost that is clicked, the player's lives should decrease by one
**Validates: Requirements 7.5**

**Property 14: Orange Ghost spawn rate increase**
*For any* Orange Ghost that is clicked, the spawn rate should increase (spawn interval should decrease)
**Validates: Requirements 7.6**

**Property 15: Green Ghost spawn rate decrease**
*For any* Green Ghost that is clicked, the spawn rate should decrease (spawn interval should increase)
**Validates: Requirements 7.7**

**Property 16: Ghost type sound mapping**
*For any* ghost that is clicked, the sound played should correspond to its type
**Validates: Requirements 7.8**

## Error Handling

### Audio Loading Failures
- Gracefully handle missing audio files with console warnings
- Continue game functionality even if sounds fail to load
- Provide silent fallback for audio playback errors

### Particle System Errors
- Validate particle positions are within canvas bounds
- Handle edge cases where Kiro position is undefined
- Prevent memory leaks by capping maximum particle count (e.g., 500 particles)

### Ghost Type Edge Cases
- Ensure spawn rate never goes below minimum threshold (500ms)
- Ensure spawn rate never exceeds maximum threshold (5000ms)
- Prevent lives from going negative (minimum 0)

### Flask Server Errors
- Return 404 for non-existent files
- Handle file read errors gracefully
- Log server errors for debugging

### API Integration
- Handle network failures when loading leaderboard
- Display error message if scores cannot be loaded
- Provide retry mechanism for failed API calls

## Testing Strategy

### Unit Testing

We will use a minimal unit testing approach focused on critical logic:

**Audio Manager Tests**:
- Test sound initialization and preloading
- Test play method calls correct audio element

**Particle System Tests**:
- Test particle creation with correct initial properties
- Test particle update reduces life correctly
- Test particle removal when life reaches zero

**Ghost Type Tests**:
- Test ghost type assignment during spawn
- Test color tint mapping for each ghost type
- Test spawn rate modifications from Orange/Green ghosts
- Test life penalty from Red ghost

**Flask Server Tests**:
- Test root URL serves index.html
- Test static file serving for various file types
- Test API endpoints still function correctly

### Property-Based Testing

We will use **fast-check** (JavaScript property-based testing library) to verify universal properties.

**Configuration**:
- Each property test should run a minimum of 100 iterations
- Use appropriate generators for game entities (Kiros, particles, positions)
- Tag each test with the format: `**Feature: audio-visual-enhancements, Property {number}: {property_text}**`

**Property Test Coverage**:
- Particle behavior properties (Properties 1-4, 8-9)
- Explosion particle properties (Properties 5-7)
- Ghost type properties (Properties 11-16)
- Leaderboard consistency (Property 10)

**Test Generators**:
- Kiro generator: random positions, sizes, types, spawn times
- Particle generator: random positions, velocities, life values
- Ghost type generator: random selection from enum
- Score data generator: random player names and scores

### Integration Testing

- Test complete click-to-particle-to-sound flow
- Test ghost type effects on game state
- Test leaderboard modal open/close from main menu
- Test Flask serving game and handling API calls
- Test confetti trigger on high score achievement

### Manual Testing Checklist

- Verify spooky sound plays on successful clicks
- Verify explosion sound plays on missed Kiros
- Verify particle animations look smooth
- Verify confetti appears for top 10 scores
- Verify ghost colors are visually distinct
- Verify leaderboard accessible from main menu
- Verify game loads correctly from Flask server
- Verify all audio files load without errors
