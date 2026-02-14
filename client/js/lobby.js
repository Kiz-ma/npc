// lobby.js — Lobby UI, player names, game start, and game over handling
// Depends on: socket, isReady, boardInitialized, latestGameState, timerInterval (from main.js)

// Lobby updates from server
const playerListEl = document.getElementById('player-list');
socket.on('LOBBY_UPDATE', (data) => {
    // 1. Render Player List
    if (data.players && Array.isArray(data.players)) {
        playerListEl.innerHTML = '';
        data.players.forEach(p => {
            const li = document.createElement('li');
            li.className = `player-item ${p.ready ? 'ready' : 'not-ready'}`;
            li.innerHTML = `
                <span class="player-name">${p.name || 'Joining...'}</span>
                <span class="player-status">${p.ready ? '✅ READY' : '❌ NOT READY'}</span>
            `;
            playerListEl.appendChild(li);
        });
    }
    // 2. Update Status Text
    if (data.countdown !== undefined) {
        document.getElementById('lobby-status').textContent =
            `Starting in ${data.countdown}...`;
    } else {
        document.getElementById('lobby-status').textContent =
            `Players: ${data.readyCount}/${data.total} Ready`;
    }
    // 3. Show/Hide Start Button
    if (!isReady && document.getElementById('name-input').disabled) {
        document.getElementById('start-btn').style.display = 'inline-block';
        document.getElementById('start-btn').textContent = 'Ready Up';
        document.getElementById('start-btn').disabled = false;
    } else if (isReady) {
        document.getElementById('start-btn').style.display = 'none';
    }
});

// Start / Continue button
document.getElementById('start-btn').addEventListener('click', () => {
    playSound('start');
    if (document.getElementById('start-btn').textContent === 'Continue') {
        socket.emit('PLAY_AGAIN');
        document.getElementById('start-btn').style.display = 'none';
        document.getElementById('leave-btn').style.display = 'none';
        document.getElementById('lobby-status').textContent = 'Waiting for other players...';
    } else {
        socket.emit('START_GAME');
        isReady = true;
        document.getElementById('start-btn').style.display = 'none';
    }
});

// Start error (not all players have names yet)
socket.on('START_ERROR', (msg) => {
    document.getElementById('lobby-status').textContent = msg;
    document.getElementById('start-btn').style.display = 'flex';
    document.getElementById('start-btn').disabled = false;
});

// Name input
document.getElementById('set-name-btn').addEventListener('click', () => {
    const name = document.getElementById('name-input').value.trim();
    if (name) {
        socket.emit('SET_NAME', name);
        document.getElementById('name-input').disabled = true;
        document.getElementById('set-name-btn').disabled = true;
        document.getElementById('set-name-btn').textContent = '✓ ' + name;
        document.getElementById('name-error').style.display = 'none';
        startMenuMusic();
    }
});

// Name error (duplicate name)
socket.on('NAME_ERROR', (msg) => {
    document.getElementById('name-error').textContent = msg;
    document.getElementById('name-error').style.display = 'block';
    document.getElementById('name-input').disabled = false;
    document.getElementById('set-name-btn').disabled = false;
    document.getElementById('set-name-btn').textContent = 'Set Name';
});

// Game over
socket.on('GAME_OVER', (data) => {
    // Switch back to lobby screen
    document.getElementById('game-board').style.display = 'none';
    document.getElementById('lobby').style.display = 'block';
    document.getElementById('spectate-msg').style.display = 'none';
    stopGameMusic();
    startMenuMusic();

    // Reset client state
    isReady = false;
    boardInitialized = false;
    latestGameState = null;

    // Hide name input (already have a name)
    document.getElementById('name-input-area').style.display = 'none';

    // Hide HUD and stop timer
    document.getElementById('game-hud').style.display = 'none';
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    // Show winner and action buttons
    document.getElementById('lobby-status').textContent =
        data.winnerName + ' wins! 🏆 (' + data.wins + ' total wins)';
    document.getElementById('start-btn').textContent = 'Continue';
    document.getElementById('start-btn').disabled = false;
    document.getElementById('start-btn').style.display = 'inline-block';
    document.getElementById('leave-btn').style.display = 'inline-block';
});
// Leave button (back to main menu)
document.getElementById('leave-btn').addEventListener('click', () => {
    document.getElementById('leave-btn').style.display = 'none';
    document.getElementById('start-btn').style.display = 'none';
    location.reload(); // Reconnects with fresh state
});