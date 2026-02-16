// client/js/sound.js – Sound effects and music manager
// Depends on: socket (from main.js)

// --- Sound Effects ---
const sfx = {
  start: new Audio("/sounds/sound when clicking start.mp3"),
  explosion: new Audio("/sounds/bomb explison.mp3"),
  death: new Audio("/sounds/deadth sound.mp3"),
};

// Play a sound effect (resets if already playing)
function playSound(name) {
  if (sfx[name]) {
    sfx[name].currentTime = 0;
    sfx[name].play().catch(() => {}); // catch browser autoplay restrictions
  }
}

// Make playSound globally accessible
window.playSound = playSound;

// --- Background Music (NEW) ---
const gameMusic = new Audio("/sounds/game-music.mp3");
gameMusic.loop = true;
gameMusic.volume = 0.3; // 30% volume

// Start game music
function startGameMusic() {
  gameMusic.currentTime = 0;
  gameMusic.play().catch((err) => {
    console.log("Music autoplay prevented:", err);
  });
}

// Stop game music
function stopGameMusic() {
  gameMusic.pause();
  gameMusic.currentTime = 0;
}

// Music disabled (empty functions for compatibility)
function startMenuMusic() {}

// --- Listen for sound events from server ---

// Explosion sound – all players hear it
socket.on("EXPLOSION", () => {
  playSound("explosion");
});

// Death sound – plays shortly after explosion
socket.on("PLAYER_DIED", (data) => {
  setTimeout(() => {
    playSound("death");
  }, 300); // slight delay after explosion sound
});