const GRID_WIDTH = 15;
const GRID_HEIGHT = 15;
const CELL_SIZE = 32;
const PLAYER_COLORS = ['#4488FF', '#FF4444', '#44CC44', '#FFAA00'];

const boardElement = document.getElementById('game-board');

//2D array to store references to the DOM elements for each cell
let domCells = [];

//Object to store references to the DOM elements for each player
let playerElements = {};

//Initialize the board
function initBoard() {
    boardElement.style.display = 'grid';
    boardElement.style.gridTemplateColumns = `repeat(${GRID_WIDTH}, ${CELL_SIZE}px)`;
    boardElement.style.gridTemplateRows = `repeat(${GRID_HEIGHT}, ${CELL_SIZE}px)`;

    boardElement.style.position = 'relative';

    for (let y = 0; y < GRID_HEIGHT; y++) {
        domCells[y] = [];
        for (let x = 0; x < GRID_WIDTH; x++) {
            const cell = document.createElement('div');
            cell.className = 'floor';
            boardElement.appendChild(cell);

            domCells[y][x] = cell;
        }
    }
}

function updateBoard(serverBoard) {
    for (let y = 0; y < GRID_HEIGHT; y++) {
        for (let x = 0; x < GRID_WIDTH; x++) {
            const serverValue = serverBoard[y][x];
            const cell = domCells[y][x];

            //Map server values to CSS classes
            // 1 = wall
            // 2 = box
            // 3 = bomb
            // 4 = fire
            // 5 = floor
            if (serverValue === 1) cell.className = 'wall';
            else if (serverValue === 2) cell.className = 'box';
            else if (serverValue === 3) cell.className = 'bomb';
            else if (serverValue === 4) cell.className = 'fire';
            else if (serverValue === 5) cell.className = 'powerup-bomb';
            else if (serverValue === 6) cell.className = 'powerup-range';
            else cell.className = 'floor';
        }
    }
}

function updatePlayers(serverPlayers) {
    // Remove players that are no longer in the server data
    for (const id in playerElements) {
        if (!serverPlayers[id]) {
            playerElements[id].remove();
            delete playerElements[id];
        }
    }

    for (const playerId in serverPlayers) {
        const serverPlayer = serverPlayers[playerId];

        if (!playerElements[playerId]) {
            const playerDiv = document.createElement('div');

            playerDiv.className = `player ${playerId}`;
            playerDiv.style.backgroundColor = PLAYER_COLORS[serverPlayer.number] || '#FFD700';
            playerDiv.style.position = 'absolute';
            playerDiv.style.width = `${CELL_SIZE}px`;
            playerDiv.style.height = `${CELL_SIZE}px`;

            playerDiv.style.transition = 'transform 0.15s linear';

            // Name label above the player
            const nameLabel = document.createElement('span');
            nameLabel.className = 'player-name';
            nameLabel.textContent = serverPlayer.name || 'P' + serverPlayer.number;
            nameLabel.style.position = 'absolute';
            nameLabel.style.top = '-18px';
            nameLabel.style.left = '50%';
            nameLabel.style.transform = 'translateX(-50%)';
            nameLabel.style.fontSize = '11px';
            nameLabel.style.fontWeight = 'bold';
            nameLabel.style.color = PLAYER_COLORS[serverPlayer.number];
            nameLabel.style.whiteSpace = 'nowrap';
            nameLabel.style.textShadow = '1px 1px 2px black';
            playerDiv.appendChild(nameLabel);

            boardElement.appendChild(playerDiv);
            playerElements[playerId] = playerDiv;
        }

        const pElement = playerElements[playerId];
        const pixelX = serverPlayer.x * CELL_SIZE;
        const pixelY = serverPlayer.y * CELL_SIZE;

        pElement.style.transform = `translate3d(${pixelX}px, ${pixelY}px, 0)`;
        pElement.style.display = serverPlayer.alive ? 'block' : 'none';
    }
}
