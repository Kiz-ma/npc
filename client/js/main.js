// main.js  Socket connection, shared state, and game rendering loop
// This file loads FIRST so other scripts (lobby.js, pause.js, input.js) can use these variables

// Create socket connection (global  used by all client scripts)
const socket = io();

// Shared state variables (modified by lobby.js, pause.js, and this file)
let isReady = false;          // Whether this player has clicked Start
let boardInitialized = false; // Whether the game board has been set up
let timerInterval = null;     // Reference to the timer update interval
let latestGameState = null;   // Most recent game state from server
let gamePaused = false;       // Whether the game is currently paused

//  Connection handler 
socket.on('connect', () => {

    // Reset name input for new connection
    document.getElementById('name-input-area').style.display = 'block';
    document.getElementById('name-input').disabled = false;
    document.getElementById('set-name-btn').disabled = false;
    document.getElementById('set-name-btn').textContent = 'Set Name';
    
    console.log('Connected! ID:', socket.id);
    document.querySelector('h1').textContent = 'Bomberman';

    // Reset all state on reconnect
    document.getElementById('game-board').innerHTML = '';
    playerElements = {};
    boardInitialized = false;
    isReady = false;
    latestGameState = null;

    document.getElementById('start-btn').textContent = 'Start Game';
    document.getElementById('start-btn').disabled = false;

    // Show lobby, hide game
    document.getElementById('lobby').style.display = 'block';
    document.getElementById('game-board').style.display = 'none';
});

//  Disconnection handler 
socket.on('disconnect', () => {
    console.log('Disconnected from server!');
    document.querySelector('h1').textContent = 'Server is Offline!';
});

//  Receive game state from server (rendering happens in gameLoop) 
socket.on('GAME_STATE', (data) => {
    latestGameState = data;
});

//  RequestAnimationFrame rendering loop (runs at 60 FPS) 
function gameLoop() {
    if (latestGameState) {
        const data = latestGameState;

        // Show game board, hide lobby
        document.getElementById('lobby').style.display = 'none';
        document.getElementById('game-board').style.display = 'grid';

        // Initialize board once per round
        if (!boardInitialized) {
            document.getElementById('game-board').innerHTML = '';
            playerElements = {};
            initBoard();
            boardInitialized = true;
            startGameMusic();
        }

        // Render the grid and player positions
        updateBoard(data.grid);
        updatePlayers(data.players);

        // Show spectate message if this player is dead
        if (data.players[socket.id] && !data.players[socket.id].alive) {
            document.getElementById('spectate-msg').style.display = 'block';
        } else {
            document.getElementById('spectate-msg').style.display = 'none';
        }

        // Show the HUD (timer + scoreboard)
        document.getElementById('game-hud').style.display = 'block';

        // Start client-side timer (only once, synced with server time)
        if (!timerInterval && !gamePaused) {
            const startTime = Date.now() - (data.timer * 1000);
            timerInterval = setInterval(() => {
                const totalSeconds = Math.floor((Date.now() - startTime) / 1000);
                const minutes = Math.floor(totalSeconds / 60);
                const seconds = totalSeconds % 60;
                document.getElementById('game-timer').textContent =
                    '⏱ ' + minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
            }, 100);
        }

        // Update scoreboard with all players
        const scoreboard = document.getElementById('scoreboard');
        scoreboard.innerHTML = '';
        for (const id in data.players) {
            const p = data.players[id];
            const div = document.createElement('div');
            div.style.padding = '5px 10px';
            div.style.border = '2px solid ' + (p.alive ? '#44CC44' : '#FF4444');
            div.style.borderRadius = '5px';
            div.style.opacity = p.alive ? '1' : '0.5';
            div.textContent = (p.name || 'Player ' + p.number) + ' | 🏆' + p.wins;
            scoreboard.appendChild(div);
        }
    }

    // Keep the loop running at 60 FPS
    requestAnimationFrame(gameLoop);
}

// Start the rendering loop
requestAnimationFrame(gameLoop);