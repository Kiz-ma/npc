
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
        case 'Space':
            placeBomb(player.x, player.y);
            return;
        default:
            return;
    }

    if (mockGameState.board[player.y][player.x] !== 0 &&
        mockGameState.board[player.y][player.x] !== 4
    ) {
        player.x = oldX;
        player.y = oldY;
    } else {
        updatePlayers(mockGameState.players);
    }
}

function placeBomb(x, y) {
    if (mockGameState.board[y][x] !== 0) return;

    console.log('Placing bomb at', x, y);

    mockGameState.board[y][x] = 3;
    updateBoard(mockGameState.board);

    setTimeout(() => {
        explodeBomb(x, y);
    }, 3000);
}

const BOMB_RANGE = 2;

function explodeBomb(x, y) {
    console.log('Exploding bomb at', x, y);

    let fireCells = [{ x: x, y: y }];

    const directions = [
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
        { dx: -1, dy: 0 },
        { dx: 1, dy: 0 }
    ];

    directions.forEach(dir => {
        for (let i = 1; i <= BOMB_RANGE; i++) {
            const calcX = x + (dir.dx * i);
            const calcY = y + (dir.dy * i);

            const cellValue = mockGameState.board[calcY][calcX];

            if (cellValue === 1) break;
            if (cellValue === 2) {
                fireCells.push({ x: calcX, y: calcY });
                break;
            }

            fireCells.push({ x: calcX, y: calcY });
        }
    });

    fireCells.forEach(cell => {
        mockGameState.board[cell.y][cell.x] = 4;
    });

    updateBoard(mockGameState.board);

    setTimeout(() => {
        fireCells.forEach(cell => {
            mockGameState.board[cell.y][cell.x] = 0;
        });
        updateBoard(mockGameState.board);
    }, 500);
}

startMockServer();