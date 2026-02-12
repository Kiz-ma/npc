
// Mock game state
const mockGameState = {
    board: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 2, 2, 0, 0, 1, 0, 0, 2, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 2, 0, 2, 0, 2, 0, 0, 0, 2, 2, 1],
        [1, 0, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ],
    players: {
        'player_1': { x: 1, y: 1 }, //Top left
        'player_2': { x: 13, y: 13 } //Bottom right
    }
}

function startMockServer() {
    console.log('Mock server started');

    initBoard();

    updateBoard(mockGameState.board);
    updatePlayers(mockGameState.players);
}

function handleMockInput(key) {
    const player = mockGameState.players['player_1'];

    const oldX = player.x;
    const oldY = player.y;

    switch (key) {
        case 'ArrowUp':
        case 'KeyW':
            player.y -= 1;
            break;
        case 'ArrowDown':
        case 'KeyS':
            player.y += 1;
            break;
        case 'ArrowLeft':
        case 'KeyA':
            player.x -= 1;
            break;
        case 'ArrowRight':
        case 'KeyD':
            player.x += 1;
            break;
        default:
            return;
    }

    if (mockGameState.board[player.y][player.x] !== 0) {
        player.x = oldX;
        player.y = oldY;
    } else {
        updatePlayers(mockGameState.players);
    }
}

startMockServer();