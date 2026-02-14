// bomb.js — Bomb explosion logic, kill detection, and win checking

const { EVENTS, TILES } = require('../shared/constants');
const { clearFire } = require('./grid');

// Handle a bomb exploding at the given position
function explodeBomb(row, col, range, game, io) {
    // Directions the fire spreads (up, down, left, right)
    const directions = [
        { row: -1, col: 0 },
        { row: 1, col: 0 },
        { row: 0, col: -1 },
        { row: 0, col: 1 }
    ];

    // Place fire at the bomb's position
    game.grid[row][col] = TILES.FIRE;

    const drops = []; // Store power-ups to place after fire clears

    for (const dir of directions) {
        for (let i = 1; i <= range; i++) {
            const newRow = row + (dir.row * i);
            const newCol = col + (dir.col * i);

            // Check bounds (optional if grid assumes walls around, but good for safety)
            if (newRow < 0 || newRow >= game.grid.length || newCol < 0 || newCol >= game.grid[0].length) break;

            const tile = game.grid[newRow][newCol];

            if (tile === TILES.WALL) {
                break; // Stop at wall
            }

            if (tile === TILES.BOX) {
                game.grid[newRow][newCol] = TILES.FIRE;

                // Chance to drop power-up
                if (Math.random() < 0.3) {
                    const type = Math.random() < 0.5 ? TILES.POWERUP_BOMB_COUNT : TILES.POWERUP_BOMB_RANGE;
                    drops.push({ row: newRow, col: newCol, type: type });
                }
                break; // Stop at box (it breaks)
            }

            // If it's a powerup or floor or fire, turn/keep as fire and continue
            game.grid[newRow][newCol] = TILES.FIRE;
        }
    }

    // Send updated grid to all players
    game.emitGameState(io);

    // Tell clients to play explosion sound
    io.emit('EXPLOSION');

    // Check if any alive player is standing on fire
    for (const id in game.players) {
        const p = game.players[id];
        if (game.grid[p.row][p.col] === TILES.FIRE && p.alive) {
            p.alive = false;
            console.log('Player', p.number, 'was killed!');
            // Tell clients to play death sound
            io.emit('PLAYER_DIED', { name: p.name || 'Player ' + p.number });
        }
    }

    // Check for winner (last player standing)
    const alivePlayers = Object.values(game.players).filter(p => p.alive);
    if (alivePlayers.length === 1 && game.gameState === 'playing') {
        game.gameState = 'over';
        alivePlayers[0].wins++;
        game.playerWins[alivePlayers[0].number] = alivePlayers[0].wins;
        console.log('Player', alivePlayers[0].number, 'wins!');
        io.emit(EVENTS.GAME_OVER, {
            winner: alivePlayers[0].number,
            winnerName: alivePlayers[0].name || 'Player ' + alivePlayers[0].number,
            wins: alivePlayers[0].wins
        });
    }

    // Clear fire after 0.5 seconds so it's visible briefly
    setTimeout(function tryClear() {
        if (game.gamePaused) {
            setTimeout(tryClear, 100);
            return;
        }
        clearFire(game.grid);

        // Place drops
        drops.forEach(drop => {
            // Only place if it's currently floor (don't overwrite a player or new bomb if that happened)
            if (game.grid[drop.row][drop.col] === TILES.FLOOR) {
                game.grid[drop.row][drop.col] = drop.type;
            }
        });

        if (game.gameState !== 'over') {
            game.emitGameState(io);
        }
    }, 500);
}

module.exports = { explodeBomb };
