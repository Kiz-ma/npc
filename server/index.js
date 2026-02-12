// index.js — Server setup and socket event routing
// This is the main entry point. Game logic is split into grid.js, bomb.js, and gameState.js

// 1) Import dependencies
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

// 2) Import shared constants and game modules
const { EVENTS, TILES } = require('../shared/constants');
const { createGrid, spawnPoints } = require('./grid');
const { state, emitGameState, startCountdown } = require('./gameState');
const { explodeBomb } = require('./bomb');

// 3) Create Express app and HTTP server
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// 4) Serve the client folder as static files
app.use(express.static(path.join(__dirname, '..', 'client')));

// Log the initial grid layout
state.grid.forEach((row, i) => console.log('Row ' + i + ':', row.length, row));

// 5) Handle player connections
io.on(EVENTS.CONNECT, (socket) => {

    // Find the first unused player number (0-3)
    const usedNumbers = Object.values(state.players).map(p => p.number);
    let playerNumber = 0;
    while (usedNumbers.includes(playerNumber)) playerNumber++;

    // Max 4 players allowed
    if (playerNumber >= 4) {
        socket.disconnect();
        return;
    }

    // Create the player object with spawn position
    state.players[socket.id] = {
        number: playerNumber,
        row: spawnPoints[playerNumber].row,
        col: spawnPoints[playerNumber].col,
        x: spawnPoints[playerNumber].col,
        y: spawnPoints[playerNumber].row,
        hasBomb: false,
        alive: true,
        wins: state.playerWins[playerNumber] || 0,
        name: null
    };

    console.log('Player', playerNumber, 'joined! ID:', socket.id);

    // Send current state to the new player
    if (state.gameState === 'lobby') {
        io.emit(EVENTS.LOBBY_UPDATE, {
            players: Object.keys(state.players).length,
            needed: 2,
            ready: state.readyPlayers.size
        });
    } else {
        emitGameState(io);
    }

    // --- Name handling ---
    socket.on('SET_NAME', (name) => {
        if (!name || typeof name !== 'string') return;
        name = name.trim().substring(0, 15); // Max 15 characters

        // Check for duplicate names (case-insensitive)
        const nameTaken = Object.values(state.players).some(
            p => p.name && p.name.toLowerCase() === name.toLowerCase() && p !== state.players[socket.id]
        );
        if (nameTaken) {
            socket.emit('NAME_ERROR', 'Name already taken!');
            return;
        }

        state.players[socket.id].name = name;
        console.log('Player', state.players[socket.id].number, 'set name to:', name);
        io.emit(EVENTS.LOBBY_UPDATE, {
            players: Object.keys(state.players).length,
            needed: 2,
            ready: state.readyPlayers.size
        });
    });

    // --- Pause / Resume / Quit ---
    socket.on('PAUSE_GAME', () => {
        if (state.gameState !== 'playing' || state.gamePaused) return;
        state.gamePaused = true;
        state.pauseTime = Date.now();
        state.pausedBy = state.players[socket.id].name || 'Player ' + state.players[socket.id].number;
        console.log(state.pausedBy, 'paused the game');
        io.emit('GAME_PAUSED', { by: state.pausedBy });
    });

    socket.on('RESUME_GAME', () => {
        if (!state.gamePaused) return;
        state.gamePaused = false;
        const resumedBy = state.players[socket.id].name || 'Player ' + state.players[socket.id].number;
        console.log(resumedBy, 'resumed the game');
        io.emit('GAME_RESUMED', { by: resumedBy });

        // Adjust timer to subtract pause duration
        if (state.gameStartTime && state.pauseTime) {
            state.gameStartTime += (Date.now() - state.pauseTime);
        }
        state.pauseTime = null;
        state.pausedBy = null;
    });

    // Re-send game state to a single player (used after unpausing)
    socket.on('REQUEST_STATE', () => {
        if (state.gameState === 'playing') {
            emitGameState(socket);
        }
    });

    socket.on('QUIT_GAME', () => {
        if (state.gameState !== 'playing') return;
        const quitter = state.players[socket.id].name || 'Player ' + state.players[socket.id].number;
        console.log(quitter, 'quit the game');
        state.players[socket.id].alive = false;
        io.emit('PLAYER_QUIT', { name: quitter });

        // Quitting might cause a winner
        const alivePlayers = Object.values(state.players).filter(p => p.alive);
        if (alivePlayers.length === 1) {
            state.gameState = 'over';
            state.gamePaused = false;
            alivePlayers[0].wins++;
            state.playerWins[alivePlayers[0].number] = alivePlayers[0].wins;
            io.emit(EVENTS.GAME_OVER, {
                winner: alivePlayers[0].number,
                winnerName: alivePlayers[0].name || 'Player ' + alivePlayers[0].number,
                wins: alivePlayers[0].wins
            });
        } else {
            emitGameState(io);
        }
    });

    // --- Start Game ---
    socket.on(EVENTS.START_GAME, () => {
        if (state.gameState !== 'lobby' && state.gameState !== 'starting') return;

        // Require this player to have a name
        if (!state.players[socket.id].name) {
            socket.emit('NAME_ERROR', 'Set your name first!');
            return;
        }
        // Require ALL players to have names
        const allHaveNames = Object.values(state.players).every(p => p.name);
        if (!allHaveNames) {
            socket.emit('START_ERROR', 'Waiting for all players to set their names!');
            return;
        }

        state.readyPlayers.add(socket.id);
        const totalPlayers = Object.keys(state.players).length;
        const readyCount = state.readyPlayers.size;

        console.log('Player', state.players[socket.id].number, 'is ready!', readyCount + '/' + totalPlayers);

        // Everyone ready? Start short countdown
        if (readyCount >= totalPlayers && totalPlayers >= 2) {
            if (state.countdownTimer) clearInterval(state.countdownTimer);
            startCountdown(5, io);
        }
        // First person ready? Start long failsafe countdown
        else if (readyCount === 1 && totalPlayers >= 2) {
            startCountdown(60, io);
        }

        // Tell everyone who's ready
        io.emit(EVENTS.LOBBY_UPDATE, {
            players: totalPlayers,
            needed: 2,
            ready: readyCount
        });
    });

    // --- Movement ---
    socket.on(EVENTS.PLAYER_MOVE, (data) => {
        const player = state.players[socket.id];
        if (state.gameState !== 'playing' || !player || !player.alive || state.gamePaused) return;

        let newRow = player.row;
        let newCol = player.col;

        // Determine new position based on key pressed
        switch (data.key) {
            case 'ArrowUp': case 'KeyW': newRow -= 1; break;
            case 'ArrowDown': case 'KeyS': newRow += 1; break;
            case 'ArrowLeft': case 'KeyA': newCol -= 1; break;
            case 'ArrowRight': case 'KeyD': newCol += 1; break;
            default: return;
        }

        // Only move if the target tile is walkable
        if (state.grid[newRow][newCol] === TILES.FLOOR) {
            player.row = newRow;
            player.col = newCol;
            player.x = newCol;
            player.y = newRow;
            emitGameState(io);
        }
    });

    // --- Play Again ---
    socket.on('PLAY_AGAIN', () => {
        if (state.gameState !== 'over') return;
        state.readyPlayers.add(socket.id);
        const total = Object.keys(state.players).length;

        io.emit(EVENTS.LOBBY_UPDATE, { playAgain: state.readyPlayers.size, total: total });

        // All players ready to play again
        if (state.readyPlayers.size >= total) {
            state.readyPlayers.clear();
            state.gameState = 'lobby';

            // Reset players but keep their wins
            for (const id in state.players) {
                const p = state.players[id];
                p.alive = true;
                p.hasBomb = false;
                p.row = spawnPoints[p.number].row;
                p.col = spawnPoints[p.number].col;
                p.x = spawnPoints[p.number].col;
                p.y = spawnPoints[p.number].row;
            }

            // Generate a fresh random grid
            state.grid.length = 0;
            createGrid().forEach((row, i) => state.grid[i] = row);

            io.emit(EVENTS.LOBBY_UPDATE, { players: total, needed: 2, ready: 0 });
        }
    });

    // --- Bomb Placement ---
    socket.on(EVENTS.PLACE_BOMB, () => {
        const player = state.players[socket.id];
        if (state.gameState !== 'playing' || !player || !player.alive || player.hasBomb || state.gamePaused) return;
        if (state.grid[player.row][player.col] === TILES.BOMB) return;

        // Place bomb on current tile
        player.hasBomb = true;
        state.grid[player.row][player.col] = TILES.BOMB;
        emitGameState(io);

        // Bomb explodes after 3 seconds
        const bombRow = player.row;
        const bombCol = player.col;
        setTimeout(() => {
            player.hasBomb = false;
            explodeBomb(bombRow, bombCol, io);
        }, 3000);
    });

    // --- Disconnect ---
    socket.on(EVENTS.DISCONNECT, () => {
        if (!state.players[socket.id]) return;
        console.log('Player', state.players[socket.id].number, 'left.');
        delete state.players[socket.id];
        emitGameState(io);
    });
});

// 6) Start the server
const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
