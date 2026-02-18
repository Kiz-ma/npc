// client/js/ui.js
// Handles UI updates for the sidebar and game display

// Update player cards in sidebar
function updatePlayerCards(players) {
  let playerNumber = 1;

  for (const id in players) {
    const player = players[id];
    const card = document.getElementById(`player-card-${playerNumber}`);

    if (card) {
      // Update name
      const nameEl = card.querySelector(".player-card-name");
      nameEl.textContent = player.name || `PLAYER ${playerNumber}`;

      // Update wins/score
      const winsEl = card.querySelector(".player-score");
      if (winsEl) {
        winsEl.textContent = `Boxes: ${player.boxesDestroyed || 0}`;
      }

      // Update alive/dead status
      if (player.alive) {
        card.classList.remove("dead");
      } else {
        card.classList.add("dead");
      }

      // Add player number class for coloring... 67!!!!!!!!!!!!!!!
      card.className = `player-card player-${playerNumber}`;
      if (!player.alive) card.classList.add("dead");
    }

    playerNumber++;
  }

  // Hide unused player cards
  for (let i = playerNumber; i <= 4; i++) {
    const card = document.getElementById(`player-card-${i}`);
    if (card) card.style.display = "none";
  }
}

// Update timer display
function updateTimerDisplay(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const display = `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
  document.getElementById("game-timer-display").textContent = display;
}

// Music toggle
let musicEnabled = false;
document.getElementById("music-toggle-btn").addEventListener("click", () => {
  musicEnabled = !musicEnabled;
  const btn = document.getElementById("music-toggle-btn");

  if (musicEnabled) {
    btn.classList.add("active");
    startGameMusic();
  } else {
    btn.classList.remove("active");
    stopGameMusic();
  }
});

// FX toggle
let fxEnabled = true;
document.getElementById("fx-toggle-btn").classList.add("active");
document.getElementById("fx-toggle-btn").addEventListener("click", () => {
  fxEnabled = !fxEnabled;
  const btn = document.getElementById("fx-toggle-btn");

  if (fxEnabled) {
    btn.classList.add("active");
  } else {
    btn.classList.remove("active");
  }
});

// Quit button
document.getElementById("quit-game-btn").addEventListener("click", () => {
  if (confirm("Are you sure you want to quit?")) {
    socket.emit("QUIT_GAME");
    location.reload();
  }
});