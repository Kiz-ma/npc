/*
menu.js
Handles Main Menu interactions (Create/Join Lobby).
*/

const mainMenu = document.getElementById('main-menu');
const lobbyProps = document.getElementById('lobby');
const errorMsg = document.getElementById('error-msg');

// Helper to show errors
function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.style.display = 'block';
    setTimeout(() => {
        errorMsg.style.display = 'none';
    }, 3000);
}

// Create Game
document.getElementById('create-btn').addEventListener('click', () => {
    const nameInput = document.getElementById('create-name');
    const passInput = document.getElementById('create-password');

    const name = nameInput.value.trim();
    const password = passInput.value.trim();

    if (!name) {
        showError('Please enter a Lobby Name.');
        return;
    }

    socket.emit('CREATE_LOBBY', { name, password });
});

// Join Game
document.getElementById('join-btn').addEventListener('click', () => {
    const idInput = document.getElementById('join-id');
    const passInput = document.getElementById('join-password');

    const lobbyId = idInput.value.trim().toUpperCase();
    const password = passInput.value.trim();

    if (!lobbyId) {
        showError('Please enter a Lobby ID.');
        return;
    }

    socket.emit('JOIN_LOBBY', { lobbyId, password });
});

// Server Responses

socket.on('LOBBY_JOINED', (data) => {
    // Hide Menu, Show Lobby
    mainMenu.style.display = 'none';
    lobbyProps.style.display = 'flex';

    document.getElementById('lobby-title').textContent = `Lobby: ${data.lobbyId}`;
    console.log('Joined Lobby:', data.lobbyId);
});

socket.on('LOBBY_ERROR', (msg) => {
    showError(msg);
});

// Check for URL parameters
document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const lobbyParam = urlParams.get('lobby') || urlParams.get('box');

    if (lobbyParam) {
        const joinInput = document.getElementById('join-id');
        joinInput.value = lobbyParam;

        // Auto-click join button
        const joinBtn = document.getElementById('join-btn');
        if (joinBtn) {
            // Small delay to ensure socket is ready/listeners attached
            setTimeout(() => {
                joinBtn.click();
            }, 100);
        }
    }
});