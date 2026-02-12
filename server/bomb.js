// bomb.js — Bomb explosion logic, kill detection, and win checking

const { EVENTS, TILES } = require('../shared/constants');
const { clearFire } = require('./grid');
const { state, emitGameState } = require('./gameState');

// Handle a bomb exploding at the given position
function explodeBomb(row, col, io) {
    // Directions the fire spreads (up, down, left, right)
    const directions = [
        { row: -1, col: 0 },
        { row: 1, col: 0 },
        { row: 0, col: -1 },
        { row: 0, col: 1 }
    ];

    // Place fire at the bomb's position
    state.grid[row][col] = TILES.FIRE;

    // Spread fire one tile in each direction (blocked by walls)
    for (const dir of directions) {
        const newRow = row + dir.row;
        const newCol = col + dir.col;
        if (state.grid[newRow][newCol] === TILES.WALL) continue;
        state.grid[newRow][newCol] = TILES.FIRE;
    }

    // Send updated grid to all players
    emitGameState(io);

    // Tell clients to play explosion sound
    io.emit('EXPLOSION');

    // Check if any alive player is standing on fire
    for (const id in state.players) {
        const p = state.players[id];
        if (state.grid[p.row][p.col] === TILES.FIRE && p.alive) {
            p.alive = false;
            console.log('Player', p.number, 'was killed!');
            // Tell clients to play death sound
            io.emit('PLAYER_DIED', { name: p.name || 'Player ' + p.number });
        }
    }

    // Check for winner (last player standing)
    const alivePlayers = Object.values(state.players).filter(p => p.alive);
    if (alivePlayers.length === 1 && state.gameState === 'playing') {
        state.gameState = 'over';
        alivePlayers[0].wins++;
        state.playerWins[alivePlayers[0].number] = alivePlayers[0].wins;
        console.log('Player', alivePlayers[0].number, 'wins!');
        io.emit(EVENTS.GAME_OVER, {
            winner: alivePlayers[0].number,
            winnerName: alivePlayers[0].name || 'Player ' + alivePlayers[0].number,
            wins: alivePlayers[0].wins
        });
    }

    // Clear fire after 0.5 seconds so it's visible briefly
    setTimeout(function tryClear() {
        if (state.gamePaused) {
            setTimeout(tryClear, 100);
            return;
        }
        clearFire(state.grid);
        if (state.gameState !== 'over') {
            emitGameState(io);
        }
    }, 500);
}

module.exports = { explodeBomb };
