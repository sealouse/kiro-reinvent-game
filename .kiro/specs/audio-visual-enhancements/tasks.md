# Implementation Plan

- [x] 1. Set up audio system and sound assets
  - Create `/sounds/` directory for audio files
  - Add placeholder audio files (spooky.mp3, explode.mp3, red-ghost.mp3, orange-ghost.mp3, green-ghost.mp3)
  - Implement AudioManager object with preload and play methods
  - Initialize audio system on game load
  - _Requirements: 1.1, 3.1, 7.8_

- [ ]* 1.1 Write property test for audio manager initialization
  - **Property: Audio files load correctly**
  - **Validates: Requirements 1.1**

- [x] 2. Implement particle system
  - [x] 2.1 Create Particle class with position, velocity, life, color, and size properties
    - Define particle data structure
    - Implement particle update method to decrease life and apply physics
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 2.2 Create ParticleSystem manager
    - Implement createSuccessParticles method (8-12 particles, purple/white, moderate velocity)
    - Implement createExplosionParticles method (15-20 particles, red/orange, high velocity)
    - Implement createConfetti method (50+ particles, rainbow colors, falling animation)
    - Implement update method to update all particles and remove dead ones
    - Implement render method to draw particles on canvas
    - _Requirements: 2.1, 2.4, 4.1, 5.2_

  - [ ]* 2.3 Write property test for particle creation on click
    - **Property 1: Particle creation on click**
    - **Validates: Requirements 2.1**

  - [ ]* 2.4 Write property test for particle outward motion
    - **Property 2: Particle outward motion**
    - **Validates: Requirements 2.2**

  - [ ]* 2.5 Write property test for particle fade over time
    - **Property 3: Particle fade over time**
    - **Validates: Requirements 2.3**

  - [ ]* 2.6 Write property test for particle cleanup
    - **Property 4: Particle cleanup**
    - **Validates: Requirements 2.4**

- [x] 3. Integrate particles with game events
  - Call createSuccessParticles when Kiro is clicked successfully
  - Call createExplosionParticles when Kiro times out
  - Integrate particle update and render into game loop
  - Play spooky sound on successful click
  - Play explosion sound on miss
  - _Requirements: 1.1, 2.1, 3.1, 4.1_

- [ ]* 3.1 Write property test for explosion particles on miss
  - **Property 5: Explosion particles on miss**
  - **Validates: Requirements 4.1**

- [ ]* 3.2 Write property test for explosion velocity
  - **Property 6: Explosion velocity exceeds success velocity**
  - **Validates: Requirements 4.2**

- [ ]* 3.3 Write property test for explosion particle colors
  - **Property 7: Explosion particles use different colors**
  - **Validates: Requirements 4.3**

- [x] 4. Implement ghost type system
  - [x] 4.1 Extend Kiro data model with type and colorTint properties
    - Add GhostType enum (NORMAL, RED, ORANGE, GREEN)
    - Update Kiro interface to include type and colorTint
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [x] 4.2 Update spawn logic to randomly assign ghost types
    - Implement weighted random selection (70% normal, 10% each special)
    - Assign appropriate colorTint based on type
    - _Requirements: 7.1_

  - [ ]* 4.3 Write property test for ghost type distribution
    - **Property 11: Ghost type distribution**
    - **Validates: Requirements 7.1**

  - [ ]* 4.4 Write property test for ghost type color mapping
    - **Property 12: Ghost type color mapping**
    - **Validates: Requirements 7.2, 7.3, 7.4**

  - [x] 4.5 Update rendering to apply color tints
    - Use canvas globalCompositeOperation or CSS filter for tinting
    - Render ghosts with their assigned colors
    - _Requirements: 7.2, 7.3, 7.4_

- [x] 5. Implement ghost type click behaviors
  - [x] 5.1 Update handleCanvasClick to check ghost type
    - Implement Red Ghost behavior: decrease lives by 1, play red sound, explosion particles
    - Implement Orange Ghost behavior: increase spawn rate by 10%, play orange sound, orange particles
    - Implement Green Ghost behavior: decrease spawn rate by 10%, play green sound, green particles
    - Add spawn rate bounds checking (min 500ms, max 5000ms)
    - _Requirements: 7.5, 7.6, 7.7, 7.8_

  - [ ]* 5.2 Write property test for Red Ghost life penalty
    - **Property 13: Red Ghost life penalty**
    - **Validates: Requirements 7.5**

  - [ ]* 5.3 Write property test for Orange Ghost spawn rate increase
    - **Property 14: Orange Ghost spawn rate increase**
    - **Validates: Requirements 7.6**

  - [ ]* 5.4 Write property test for Green Ghost spawn rate decrease
    - **Property 15: Green Ghost spawn rate decrease**
    - **Validates: Requirements 7.7**

  - [ ]* 5.5 Write property test for ghost type sound mapping
    - **Property 16: Ghost type sound mapping**
    - **Validates: Requirements 7.8**

- [ ] 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Implement confetti for high scores
  - [x] 7.1 Add high score detection in endGame function
    - Check if final score would rank in top 10
    - Trigger confetti if high score achieved
    - _Requirements: 5.1_

  - [x] 7.2 Integrate confetti animation
    - Call createConfetti when high score detected
    - Ensure confetti particles are cleaned up after animation
    - _Requirements: 5.2, 5.3_

  - [ ]* 7.3 Write property test for confetti particles falling from top
    - **Property 8: Confetti particles fall from top**
    - **Validates: Requirements 5.2**

  - [ ]* 7.4 Write property test for confetti cleanup
    - **Property 9: Confetti cleanup**
    - **Validates: Requirements 5.3**

- [x] 8. Add leaderboard to main menu
  - [x] 8.1 Create leaderboard modal component in HTML
    - Add modal overlay with leaderboard display
    - Add "View Leaderboard" button to start screen
    - Add close button to modal
    - Style modal with Kiro brand colors
    - _Requirements: 6.1, 6.2, 6.3_

  - [x] 8.2 Implement modal open/close functionality
    - Add event listeners for leaderboard button and close button
    - Reuse existing loadScoreboard function
    - Toggle modal visibility
    - _Requirements: 6.2, 6.3_

  - [ ]* 8.3 Write property test for leaderboard data consistency
    - **Property 10: Leaderboard data consistency**
    - **Validates: Requirements 6.4**

- [x] 9. Add rules display to main menu
  - Add rules section to start screen HTML
  - Display ghost types with colored indicators
  - Describe each ghost effect (Red: -1 life, Orange: faster spawns, Green: slower spawns)
  - Style with appropriate colors matching ghost types
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 10. Update Flask server to serve static files
  - [x] 10.1 Add static file serving routes to server.py
    - Implement root route to serve index.html
    - Implement catch-all route for static assets
    - Use send_from_directory for file serving
    - _Requirements: 9.1, 9.2, 9.3_

  - [x] 10.2 Update API routes to work with same-origin requests
    - Remove or adjust CORS configuration since files are served from same origin
    - Test that API calls work without CORS issues
    - _Requirements: 9.4_

  - [ ]* 10.3 Write integration tests for Flask static serving
    - Test root URL serves index.html
    - Test static assets are served correctly
    - Test API endpoints function correctly
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4**

- [ ] 11. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 12. Polish and refinement
  - Test all audio effects play correctly
  - Verify particle animations are smooth
  - Verify ghost colors are visually distinct
  - Test leaderboard modal from main menu
  - Test game loads and runs from Flask server
  - Adjust particle counts, velocities, and colors for best visual effect
  - _Requirements: All_
