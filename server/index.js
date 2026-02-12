// 1) Import the tools we need
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

// 2) Import our shared constants
const { EVENTS, TILES, GRID_WIDTH, GRID_HEIGHT } = require('../shared/constants');

// 3) Create the Express app and wrap it in an HTTP server
const app = express();
const server = http.createServer(app);

// 4) Attach Socket.io to that HTTP server
const io = new Server(server);

// 5) Serve the client folder as a static website
app.use(express.static(path.join(__dirname, '..', 'client')));



function createGrid(){
    const grid = [];

    for (let row = 0; row < GRID_HEIGHT; row++){
        grid[row] = [];

        for (let col = 0; col < GRID_WIDTH; col++){

         if (row === 0 || row === GRID_HEIGHT - 1 || col === 0 || col === GRID_WIDTH -1){
            grid[row][col] = TILES.WALL;

         }  else if (row % 2 === 0  && col % 2 === 0){
            grid [row][col] = TILES.WALL;

         } else {
            grid[row][col] = Math.random() < 0.7 ? TILES.BOX : TILES.FLOOR;
         }
        }
    }
            // Clear spawn corners (top-left)
            grid[1][1] = TILES.FLOOR;
            grid[1][2] = TILES.FLOOR;
            grid[2][1] = TILES.FLOOR;

            // Top-right
            grid[1][GRID_WIDTH - 2] = TILES.FLOOR;
            grid[1][GRID_WIDTH - 3] = TILES.FLOOR;
            grid[2][GRID_WIDTH - 2] = TILES.FLOOR;

            // Bottom-left
            grid[GRID_HEIGHT - 2][1] = TILES.FLOOR;
            grid[GRID_HEIGHT - 2][2] = TILES.FLOOR;
            grid[GRID_HEIGHT - 3][1] = TILES.FLOOR;

            // Bottom-right
            grid[GRID_HEIGHT - 2][GRID_WIDTH - 2] = TILES.FLOOR;
            grid[GRID_HEIGHT - 2][GRID_WIDTH - 3] = TILES.FLOOR;
            grid[GRID_HEIGHT - 3][GRID_WIDTH - 2] = TILES.FLOOR;
    return grid;
}


const grid = createGrid();
grid.forEach((row, i) => console.log('Row ' + i + ':', row.length, row));

// 6) Listen for player connections
io.on(EVENTS.CONNECT, (socket) => {
    console.log('A player connected! ID:', socket.id);
        socket.emit(EVENTS.GAME_STATE, { grid: grid });

    socket.on(EVENTS.DISCONNECT, () => {
        console.log('A player disconnected. ID:', socket.id);
    });
});

// 7) Start the server on port 3000, listening on ALL network interfaces
const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
