# Multiplayer Bomberman Project Context

## Project Overview
*   **Goal**: Create a 2-4 player real-time Bomberman-style game.
*   **Core Constraint**: **NO Canvas allowed**. Must use DOM elements (divs) strictly.
*   **Performance**: Must achieve 60 FPS and be "jank-free".
*   **Timeline**: ~10-12 days.

## Architecture
*   **Type**: Grid-based Action Game.
*   **Tech Stack**: Node.js (Server), Socket.io (Communication), Vanilla JS (Client), CSS Grid (Rendering).
*   **Server Authority**: The server holds the "Source of Truth" (2D Array of the board).
*   **Rendering**: Client uses CSS Transforms (`translate3d`) for smooth character movement and does *not* re-render the grid every frame (patches classes instead).

## The Team & Roles
*   **Person 1 (YOU - The "Architect"): Server & Network**
    *   **Responsibilities**:
        *   Setting up Node.js with Socket.io.
        *   Defining the Game State (2D Array representing the board).
        *   Implementing Game Logic (Bomb timers, Explosion calculation, Collision checks).
        *   Handling the "Lobby" (Joining, Player Names, Start Game).
        *   Broadcasting `gameState` to clients (e.g., 30 times/second).
*   **Person 2 (The "Engine"): Client & Rendering**
    *   **Responsibilities**:
        *   DOM Manipulation (Creating the grid divs once, updating classes).
        *   Smooth Movement Interpolation (visuals vs server coordination).
        *   Input Handling (Capturing keys and sending to server).
*   **Person 3 (The "Designer"): UI, Assets & Polish**
    *   **Responsibilities**:
        *   CSS Styling (Assets for walls, bombs, players).
        *   UI Layouts (Menus, Scoreboard, Timer).
        *   Sound Effects.

## Data Structure Concept
*   **Board**: 15x15 Grid (Example).
*   **Tiles**: `0` = Floor, `1` = Wall, `2` = Box, `3` = Bomb, `4` = Fire.
*   **Protocol**:
    *   **Server -> Client**: JSON payload containing the Grid (or diffs) and Player Positions.
    *   **Client -> Server**: JSON payload for Input (`{ type: 'MOVE', dir: 'UP' }`, `{ type: 'BOMB' }`).

## Current State & Directory Structure
The project is initialized with the following structure at the root:
*   `server/`: For Node.js/Socket.io code.
*   `client/`: For Frontend (HTML/JS/CSS).
*   `shared/`: For constants shared between them (e.g., Enum values).

## Immediate Goal
**Start with Phase 1:**
1.  Initialize the Node.js server (`server/index.js`).
2.  Define the shared constants.
3.  Establish a basic Socket.io connection.
4.  Create the server-side representation of the Grid.
