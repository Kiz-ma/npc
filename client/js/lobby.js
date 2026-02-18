// client/js/lobby.js
// Lobby UI, player names, game start, and game over handling

// Lobby updates from server
const playerListEl = document.getElementById("player-list");
const copyLinkBtn = document.getElementById("copy-link-btn");

if (copyLinkBtn) {
  copyLinkBtn.addEventListener("click", () => {
    const lobbyTitle = document.getElementById("lobby-title").textContent;
    // Title format: "Lobby: ID"
    const lobbyId = lobbyTitle.replace("Lobby: ", "").trim();
    if (lobbyId) {
      const url = `${window.location.origin}/?lobby=${lobbyId}`;
      navigator.clipboard.writeText(url).then(() => {
        const originalText = copyLinkBtn.textContent;
        copyLinkBtn.textContent = "Copied!";
        setTimeout(() => {
          copyLinkBtn.textContent = originalText;
        }, 2000);
      }).catch(err => {
        console.error('Failed to copy: ', err);
      });
    }
  });
}

socket.on("LOBBY_UPDATE", (data) => {
  // Render Player List
  if (data.players && Array.isArray(data.players)) {
    playerListEl.innerHTML = "";
    data.players.forEach((p) => {
      const li = document.createElement("li");
      li.className = `player-item ${p.ready ? "ready" : "not-ready"}`;
      li.innerHTML = `
                <span class="player-name">${p.name || "Joining..."}</span>
                <span class="player-status">${p.ready ? "✅ READY " + p.name : "❌ NOT READY " + p.name}</span>
            `;
      playerListEl.appendChild(li);
    });
  }

  // Update Status Text
  if (data.countdown !== undefined) {
    document.getElementById("lobby-status").textContent =
      `Starting in ${data.countdown}...`;
  } else {
    document.getElementById("lobby-status").textContent =
      `Players: ${data.readyCount}/${data.total} Ready`;
  }

  // Show/Hide Start Button
  if (!isReady && document.getElementById("name-input").disabled) {
    document.getElementById("start-btn").style.display = "inline-block";
    document.getElementById("start-btn").textContent = "Ready Up";
    document.getElementById("start-btn").disabled = false;
  } else if (isReady) {
    document.getElementById("start-btn").style.display = "none";
  }
});

// Start / Continue button
document.getElementById("start-btn").addEventListener("click", () => {
  playSound("start");
  if (document.getElementById("start-btn").textContent === "Continue") {
    socket.emit("PLAY_AGAIN");
    document.getElementById("start-btn").style.display = "none";
    document.getElementById("leave-btn").style.display = "none";
    document.getElementById("lobby-status").textContent =
      "Waiting for other players...";

    // Reset for new game
    isReady = false;
  } else {
    socket.emit("START_GAME");
    isReady = true;
    document.getElementById("start-btn").style.display = "none";
  }
});

// Start error (not all players have names yet)
socket.on("START_ERROR", (msg) => {
  document.getElementById("lobby-status").textContent = msg;
  document.getElementById("start-btn").style.display = "inline-block";
  document.getElementById("start-btn").disabled = false;
});

// Name input
document.getElementById("set-name-btn").addEventListener("click", () => {
  const name = document.getElementById("name-input").value.trim();
  if (name) {
    socket.emit("SET_NAME", name);
    document.getElementById("name-input").disabled = true;
    document.getElementById("set-name-btn").disabled = true;
    document.getElementById("set-name-btn").textContent = "✓ " + name;
    document.getElementById("name-error").style.display = "none";
    startMenuMusic();
  }
});

// Name error (duplicate name)
socket.on("NAME_ERROR", (msg) => {
  document.getElementById("name-error").textContent = msg;
  document.getElementById("name-error").style.display = "block";
  document.getElementById("name-input").disabled = false;
  document.getElementById("set-name-btn").disabled = false;
  document.getElementById("set-name-btn").textContent = "Set Name";
});

// Game over - hide game container, show lobby, reset everything
socket.on("GAME_OVER", (data) => {
  // Hide game, show lobby
  document.getElementById("game-container").style.display = "none";
  document.getElementById("main-menu").style.display = "none";
  document.getElementById("lobby").style.display = "flex";
  document.getElementById("spectate-msg").style.display = "none";
  document.getElementById("pause-overlay").style.display = "none";

  stopGameMusic();
  startMenuMusic();

  // Reset client state
  isReady = false;
  boardInitialized = false;
  latestGameState = null;

  // Stop and reset timer
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  // Reset timer display to 0:00
  if (document.getElementById("game-timer-display")) {
    document.getElementById("game-timer-display").textContent = "0:00";
  }

  // Show name input again for next game
  document.getElementById("name-input-area").style.display = "block";
  document.getElementById("name-input").disabled = false;
  document.getElementById("name-input").value = ""; // Clear old name
  document.getElementById("set-name-btn").disabled = false;
  document.getElementById("set-name-btn").textContent = "Set Name";
  document.getElementById("name-error").style.display = "none";

  // Show winner and action buttons
  document.getElementById("lobby-status").textContent =
    data.winnerName + " wins! 🏆 (" + data.wins + " total wins)";
  document.getElementById("start-btn").textContent = "Continue";
  document.getElementById("start-btn").disabled = false;
  document.getElementById("start-btn").style.display = "inline-block";
  document.getElementById("leave-btn").style.display = "inline-block";
});

// Leave button (back to main menu)
document.getElementById("leave-btn").addEventListener("click", () => {
  document.getElementById("leave-btn").style.display = "none";
  document.getElementById("start-btn").style.display = "none";
  location.reload(); // Reconnects with fresh state
});
