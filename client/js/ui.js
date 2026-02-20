// client/js/ui.js
// Handles UI updates for the sidebar

// Update player cards in sidebar
function updatePlayerCards(players) {
  const playerArray = Object.values(players).sort(
    (a, b) => a.number - b.number,
  );

  playerArray.forEach((player, index) => {
    const cardNum = index + 1;
    const card = document.getElementById(`player-card-${cardNum}`);

    if (card) {
      card.style.display = "flex";

      // Update name
      const nameEl = card.querySelector(".player-card-name");
      nameEl.textContent = player.name || `PLAYER ${player.number + 1}`;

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

      // Add player color class
      card.className = `player-card player-${player.number + 1}`;
      if (!player.alive) card.classList.add("dead");
    }
  });

  // Hide unused player cards
  for (let i = playerArray.length + 1; i <= 4; i++) {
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
const musicBtn = document.getElementById("music-toggle-btn");
musicBtn.classList.add("active");

musicBtn.addEventListener("click", () => {
  const isEnabled = toggleMusic();

  if (isEnabled) {
    musicBtn.classList.add("active");
  } else {
    musicBtn.classList.remove("active");
  }
});

// FX toggle - FIXED
const fxBtn = document.getElementById("fx-toggle-btn");
fxBtn.classList.add("active");

fxBtn.addEventListener("click", () => {
  const isEnabled = toggleSFX(); // Use the global function from sound.js

  if (isEnabled) {
    fxBtn.classList.add("active");
  } else {
    fxBtn.classList.remove("active");
  }
});

// Quit button
document.getElementById("quit-game-btn").addEventListener("click", () => {
  if (confirm("Are you sure you want to quit?")) {
    socket.emit("QUIT_GAME");
    location.reload();
  }
});
