// client/js/lobby.js
// Lobby UI, skin selection, player names, game start, and game over handling

const playerListEl = document.getElementById("player-list");
const copyLinkBtn = document.getElementById("copy-link-btn");

// ===== SKIN SELECTION =====
const SKINS = [
  { name: "BOBER", src: "/assets/skins/skin-1.png" },
  { name: "PINGVIN", src: "/assets/skins/skin-2.png" },
  { name: "SKUUNKS", src: "/assets/skins/skin-3.png" },
  { name: "RATATOUILLE", src: "/assets/skins/skin-4.png" },
  { name: "JEŻYK", src: "/assets/skins/skin-5.png" },
  { name: "USSIK", src: "/assets/skins/skin-6.png" },
  { name: "CHOMIK", src: "/assets/skins/skin-7.png" },
  { name: "FREDDY", src: "/assets/skins/skin-8.png" },
];

let selectedSkinIndex = 0;
const PLAYER_COLOR_CLASSES = ["color-1", "color-2", "color-3", "color-4"];
let myPlayerNumber = 0;

function updateSkinPreview() {
  const skin = SKINS[selectedSkinIndex];
  const img = document.getElementById("skin-preview-img");
  const nameEl = document.getElementById("skin-name-display");
  const container = document.getElementById("skin-preview-container");

  if (img) img.src = skin.src;
  if (nameEl) nameEl.textContent = skin.name;

  if (container) {
    PLAYER_COLOR_CLASSES.forEach((c) => container.classList.remove(c));
    container.classList.add(PLAYER_COLOR_CLASSES[myPlayerNumber] || "color-1");
  }
}

document.getElementById("skin-prev").addEventListener("click", () => {
  selectedSkinIndex = (selectedSkinIndex - 1 + SKINS.length) % SKINS.length;
  updateSkinPreview();
  socket.emit("SET_SKIN", { skinIndex: selectedSkinIndex });
});

document.getElementById("skin-next").addEventListener("click", () => {
  selectedSkinIndex = (selectedSkinIndex + 1) % SKINS.length;
  updateSkinPreview();
  socket.emit("SET_SKIN", { skinIndex: selectedSkinIndex });
});

updateSkinPreview();

// ===== COPY LINK =====
// Store the raw lobby ID (e.g. "5AYBJZ") — never read from lobby-title text
// to avoid picking up the "Lobby: " prefix
let currentLobbyId = null;

if (copyLinkBtn) {
  copyLinkBtn.addEventListener("click", () => {
    if (currentLobbyId) {
      const url = `${window.location.origin}/?lobby=${currentLobbyId}`;
      navigator.clipboard
        .writeText(url)
        .then(() => {
          const originalText = copyLinkBtn.textContent;
          copyLinkBtn.textContent = "✔ Copied!";
          setTimeout(() => {
            copyLinkBtn.textContent = originalText;
          }, 2000);
        })
        .catch((err) => console.error("Failed to copy:", err));
    }
  });
}

// ===== LOBBY JOINED =====
socket.on("LOBBY_JOINED", (data) => {
  myPlayerNumber = data.playerId || 0;
  currentLobbyId = data.lobbyId; // raw 6-char code e.g. "5AYBJZ"
  updateSkinPreview();
});

// ===== LOBBY UPDATE =====
// Renders OTHER players (not yourself) into the 3 bottom slot cards.
socket.on("LOBBY_UPDATE", (data) => {
  if (data.players && Array.isArray(data.players)) {
    const sorted = [...data.players].sort((a, b) => a.number - b.number);
    const others = sorted.filter((p) => p.number !== myPlayerNumber);

    for (let i = 0; i < 3; i++) {
      const slotEl = document.getElementById(`lobby-slot-${i + 1}`);
      if (!slotEl) continue;

      const contentEl = slotEl.querySelector(".slot-content");
      const titleEl = slotEl.querySelector(".slot-title");
      const player = others[i];

      if (player) {
        titleEl.textContent = `PLAYER ${player.number + 1}`;

        const skinSrc =
          player.skinIndex !== undefined && SKINS[player.skinIndex]
            ? SKINS[player.skinIndex].src
            : SKINS[player.number % SKINS.length].src;

        const isReady = player.ready;
        contentEl.className = "slot-content";
        contentEl.innerHTML = `
                    <div class="slot-player-card pnum-${player.number} ${isReady ? "ready" : "not-ready"}">
                        <img class="slot-skin-img" src="${skinSrc}" alt="skin" />
                        <div class="slot-info">
                            <span class="slot-player-name">${player.name || "Joining..."}</span>
                            <span class="slot-player-status">${isReady ? "✅ READY" : "❌ NOT READY"}</span>
                        </div>
                    </div>`;
      } else {
        titleEl.textContent = `PLAYER ${i + 2}`;
        contentEl.className = "slot-content empty-slot";
        contentEl.innerHTML = `<span class="slot-waiting">Waiting for player...</span>`;
      }
    }
  }

  // Status text
  if (data.countdown !== undefined) {
    document.getElementById("lobby-status").textContent =
      `Starting in ${data.countdown}...`;
  } else {
    document.getElementById("lobby-status").textContent =
      `Players: ${data.readyCount || 0}/${data.total || 0} Ready`;
  }

  // Ready button is always visible — just update text if needed
  if (!isReady) {
    document.getElementById("start-btn").textContent = "READY";
  }
});

// ===== START / CONTINUE BUTTON =====
document.getElementById("start-btn").addEventListener("click", () => {
  playSound("start");
  if (document.getElementById("start-btn").textContent === "Continue") {
    socket.emit("PLAY_AGAIN");
    document.getElementById("leave-btn").style.display = "none";
    document.getElementById("lobby-status").textContent =
      "Waiting for other players...";
    isReady = false;
  } else {
    const btn = document.getElementById("start-btn");
    if (!btn.classList.contains("name-set")) return; // block if no name
    socket.emit("START_GAME");
    isReady = true;
    btn.disabled = true;
    btn.textContent = "WAITING...";
  }
});

socket.on("START_ERROR", (msg) => {
  document.getElementById("lobby-status").textContent = msg;
  document.getElementById("start-btn").disabled = false;
  document.getElementById("start-btn").textContent = "READY";
  isReady = false;
});

// ===== NAME INPUT =====
document.getElementById("set-name-btn").addEventListener("click", () => {
  const name = document.getElementById("name-input").value.trim();
  if (name) {
    socket.emit("SET_NAME", name);
    document.getElementById("name-input").disabled = true;
    document.getElementById("set-name-btn").disabled = true;
    document.getElementById("set-name-btn").textContent = "✔ " + name;
    document.getElementById("name-error").style.display = "none";
    // Activate the ready button now that name is set
    const readyBtn = document.getElementById("start-btn");
    readyBtn.classList.add("name-set");
    readyBtn.disabled = false;
    startMenuMusic();
  }
});

socket.on("NAME_ERROR", (msg) => {
  document.getElementById("name-error").textContent = msg;
  document.getElementById("name-error").style.display = "block";
  document.getElementById("name-input").disabled = false;
  document.getElementById("set-name-btn").disabled = false;
  document.getElementById("set-name-btn").textContent = "Set Name";
  // Keep ready button grey since name failed
  document.getElementById("start-btn").classList.remove("name-set");
});

// ===== GAME OVER =====
socket.on("GAME_OVER", (data) => {
  document.getElementById("game-container").style.display = "none";
  document.getElementById("main-menu").style.display = "none";
  document.getElementById("lobby").style.display = "flex";
  document.getElementById("spectate-msg").style.display = "none";
  document.getElementById("pause-overlay").style.display = "none";

  stopGameMusic();
  startMenuMusic();

  isReady = false;
  boardInitialized = false;
  latestGameState = null;

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  if (document.getElementById("game-timer-display")) {
    document.getElementById("game-timer-display").textContent = "0:00";
  }

  document.getElementById("name-input-area").style.display = "block";
  document.getElementById("name-input").disabled = false;
  document.getElementById("name-input").value = "";
  document.getElementById("set-name-btn").disabled = false;
  document.getElementById("set-name-btn").textContent = "Set Name";
  document.getElementById("name-error").style.display = "none";

  document.getElementById("lobby-status").textContent =
    data.winnerName + " wins! 🏆 (" + data.wins + " total wins)";
  const startBtn = document.getElementById("start-btn");
  startBtn.textContent = "Continue";
  startBtn.disabled = false;
  startBtn.classList.add("name-set");
  document.getElementById("leave-btn").style.display = "block";
});

// ===== LEAVE BUTTON =====
document.getElementById("leave-btn").addEventListener("click", () => {
  document.getElementById("leave-btn").style.display = "none";
  document.getElementById("start-btn").style.display = "none";
  location.reload();
});
