/* server/index.js */
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const { EVENTS, TILES } = require('../shared/constants');
const LobbyManager = require('./lobbymanager');
const { explodeBomb } = require('./bomb');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, '..', 'client')));

io.on(EVENTS.CONNECT, (socket) => {
    console.log('Socket connected:', socket.id);

    socket.on(EVENTS.CREATE_LOBBY, ({ name, password }) => {
        const game = LobbyManager.createLobby(name, password);
        const player = game.addPlayer(socket, null);

        socket.emit(EVENTS.LOBBY_JOINED, {
            lobbyId: game.id,
            playerId: player.number
        });

        // USE KEY HELPER HERE
        io.to(game.id).emit(EVENTS.LOBBY_UPDATE, game.getLobbyData());
    });

    socket.on(EVENTS.JOIN_LOBBY, ({ lobbyId, password }) => {
        const game = LobbyManager.getLobby(lobbyId); // Case-sensitive?

        if (!game) {
            socket.emit(EVENTS.LOBBY_ERROR, 'Lobby not found');
            return;
        }
        if (game.password && game.password !== password) {
            socket.emit(EVENTS.LOBBY_ERROR, 'Incorrect password');
            return;
        }
        if (Object.keys(game.players).length >= 4) {
            socket.emit(EVENTS.LOBBY_ERROR, 'Lobby is full');
            return;
        }

        const player = game.addPlayer(socket, null);
        if (!player) {
            socket.emit(EVENTS.LOBBY_ERROR, 'Could not join lobby');
            return;
        }

        socket.emit(EVENTS.LOBBY_JOINED, {
            lobbyId: game.id,
            playerId: player.number
        });

        // USE KEY HELPER HERE
        io.to(game.id).emit(EVENTS.LOBBY_UPDATE, game.getLobbyData());

        if (game.gameState === 'playing') {
            game.emitGameState(socket);
        }
    });

    socket.on('SET_NAME', (name) => {
        const game = LobbyManager.getLobbyBySocketId(socket.id);
        if (!game) return;

        const player = game.players[socket.id];
        if (!name || typeof name !== 'string') return;
        name = name.trim().substring(0, 15);

        const nameTaken = Object.values(game.players).some(
            p => p.name && p.name.toLowerCase() === name.toLowerCase() && p.id !== socket.id
        );
        if (nameTaken) {
            socket.emit('NAME_ERROR', 'Name already taken!');
            return;
        }

        player.name = name;
        console.log(`[${game.id}] Player ${player.number} set name: ${name}`);

        // USE KEY HELPER HERE
        io.to(game.id).emit(EVENTS.LOBBY_UPDATE, game.getLobbyData());
    });

    socket.on("SET_SKIN", ({ skinIndex }) => {
        const game = LobbyManager.getLobbyBySocketId(socket.id);
        if (!game) return;
        const player = game.players[socket.id];
        if (!player) return;
        player.skinIndex = skinIndex;
        io.to(game.id).emit(EVENTS.LOBBY_UPDATE, game.getLobbyData());
    });

    socket.on(EVENTS.START_GAME, () => {
        const game = LobbyManager.getLobbyBySocketId(socket.id);
        if (!game) return;

        // If game is over, reset it to lobby state first
        if (game.gameState === 'over') {
            game.resetRound();
        }

        if (game.gameState !== 'lobby') return;

        const player = game.players[socket.id];
        if (!player.name) {
            socket.emit('NAME_ERROR', 'Set your name first!');
            return;
        }

        if (!Object.values(game.players).every(p => p.name)) {
            socket.emit('START_ERROR', 'Waiting for all players to set names!');
            return;
        }

        game.readyPlayers.add(player.number);
        const total = Object.keys(game.players).length;
        const ready = game.readyPlayers.size;

        console.log(`[${game.id}] Player ${player.number} ready (${ready}/${total})`);

        if (ready >= total && total >= 2) {
            console.log(`[${game.id}] All players ready! Starting countdown...`);
            game.startCountDown(5, io);
        } else if (ready === 1 && total >= 2) {
            console.log(`[${game.id}] First player ready. Waiting for others.`);
        }

        console.log(`[${game.id}] Sending LOBBY_UPDATE`);
        io.to(game.id).emit(EVENTS.LOBBY_UPDATE, game.getLobbyData());
    });

    socket.on('PLAY_AGAIN', () => {
        const game = LobbyManager.getLobbyBySocketId(socket.id);
        if (game) {
            if (game.gameState !== 'lobby') {
                game.resetRound();
            }
            io.to(game.id).emit(EVENTS.LOBBY_UPDATE, game.getLobbyData());
        }
    });

    // ... (Movement, Bomb, Pause, Disconnect logic remains the same) ...
    // BUT! In Disconnect, update the emit:

    socket.on(EVENTS.DISCONNECT, () => {
        const game = LobbyManager.getLobbyBySocketId(socket.id);
        if (game) {
            const player = game.removePlayer(socket);
            if (player) {
                console.log(`[${game.id}] Player ${player.number} disconnected.`);
                io.to(game.id).emit('PLAYER_QUIT', { name: player.name });

                if (Object.keys(game.players).length === 0) {
                    LobbyManager.removeLobby(game.id);
                } else {
                    if (game.gameState === 'playing') {
                        game.emitGameState(io);
                    }

                    // USE KEY HELPER HERE
                    io.to(game.id).emit(EVENTS.LOBBY_UPDATE, game.getLobbyData());
                }
            }
        }
    });

    // ... rest of game logic ...
    // Just make sure there are no other manual LOBBY_UPDATE emits!

    // (Include the movement/bomb handlers here)
    socket.on(EVENTS.PLAYER_MOVE, (data) => {
        const game = LobbyManager.getLobbyBySocketId(socket.id);
        if (!game || game.gameState !== "playing" || game.gamePaused) return;

        const player = game.players[socket.id];
        if (!player || !player.alive) return;

        let newRow = player.row;
        let newCol = player.col;

        switch (data.key) {
            case "ArrowUp":
            case "KeyW":
                newRow -= 1;
                break;
            case "ArrowDown":
            case "KeyS":
                newRow += 1;
                break;
            case "ArrowLeft":
            case "KeyA":
                newCol -= 1;
                break;
            case "ArrowRight":
            case "KeyD":
                newCol += 1;
                break;
            default:
                return;
        }

        const tile = game.grid[newRow][newCol];
        const hasPlayer = Object.values(game.players).some(
            (p) => p.alive && p.row === newRow && p.col === newCol,
        );

        if (hasPlayer) return;

        if (tile === TILES.FLOOR || tile === TILES.FIRE) {
            player.row = newRow;
            player.col = newCol;
            player.x = newCol;
            player.y = newRow;
            if (tile === TILES.FIRE) {
                player.alive = false;
            }
            game.emitGameState(io);
        } else if (
            tile === TILES.POWERUP_BOMB_COUNT ||
            tile === TILES.POWERUP_BOMB_RANGE
        ) {
            player.row = newRow;
            player.col = newCol;
            player.x = newCol;
            player.y = newRow;

            // Add powerup to player
            if (tile === TILES.POWERUP_BOMB_COUNT) player.maxBombs++;
            else player.bombRange++;

            // Clear the powerup from grid
            game.grid[newRow][newCol] = TILES.FLOOR;

            // NEW: Emit powerup collected event for sound
            io.to(game.id).emit("POWERUP_COLLECTED", {
                playerId: player.id,
                playerName: player.name,
                powerupType: tile === TILES.POWERUP_BOMB_COUNT ? "bomb" : "range",
            });

            game.emitGameState(io);
        }
    });

    socket.on(EVENTS.PLACE_BOMB, () => {
        const game = LobbyManager.getLobbyBySocketId(socket.id);
        if (!game || game.gameState !== 'playing' || game.gamePaused) return;

        const player = game.players[socket.id];
        if (!player || !player.alive) return;
        if (player.activeBombs >= player.maxBombs) return;

        if (game.grid[player.row][player.col] === TILES.BOMB) return;

        player.activeBombs++;
        game.grid[player.row][player.col] = TILES.BOMB;
        game.emitGameState(io);

        const bombRow = player.row;
        const bombCol = player.col;

        setTimeout(function tryExplode() {
            if (game.gamePaused) {
                setTimeout(tryExplode, 100);
                return;
            }
            if (player.activeBombs > 0) player.activeBombs--;
            explodeBomb(bombRow, bombCol, player.bombRange, game, io, socket.id);
        }, 3000);
    });

    socket.on('PAUSE_GAME', () => {
        const game = LobbyManager.getLobbyBySocketId(socket.id);
        if (!game || game.gameState !== 'playing') return;
        game.gamePaused = true;
        game.pausedBy = game.players[socket.id].name;
        io.to(game.id).emit('GAME_PAUSED', { by: game.pausedBy });
    });

    socket.on('RESUME_GAME', () => {
        const game = LobbyManager.getLobbyBySocketId(socket.id);
        if (!game || !game.gamePaused) return;
        game.gamePaused = false;
        io.to(game.id).emit('GAME_RESUMED', { by: game.players[socket.id].name });
    });
});

const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});