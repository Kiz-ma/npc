// client/js/sound.js - Sound effects and music manager

// Sound Effects
const sfx = {
  start: new Audio("/sounds/sound when clicking start.mp3"),
  explosion: new Audio("/sounds/bomb explison.mp3"),
  death: new Audio("/sounds/deadth sound.mp3"),
  powerup: new Audio("/sounds/power-up.wav"),
  bombplace: new Audio("/sounds/bomb-place.wav"),
};

// Set individual volumes for each sound
sfx.start.volume = 0.5;
sfx.explosion.volume = 0.2;
sfx.death.volume = 0.4;
sfx.powerup.volume = 0.4;
sfx.bombplace.volume = 0.1;

// Track if SFX are enabled
let sfxEnabled = true;

// Play a sound effect (resets if already playing)
function playSound(name) {
  if (sfx[name] && sfxEnabled) {
    sfx[name].currentTime = 0;
    sfx[name].play().catch(() => {});
  }
}
window.playSound = playSound;

// ===== MUSIC =====

const menuMusic = new Audio("/sounds/menu-music.mp3"); 
const lobbyMusic = new Audio("/sounds/lobby-music.mp3"); 
const gameMusic = new Audio("/sounds/game-music.mp3"); 

menuMusic.loop = true;
lobbyMusic.loop = true;
gameMusic.loop = true;

menuMusic.volume = 0.3;
lobbyMusic.volume = 0.3;
gameMusic.volume = 0.3;

let musicEnabled = true;

// Stop all music tracks at once
function stopAllMusic() {
  [menuMusic, lobbyMusic, gameMusic].forEach((track) => {
    track.pause();
    track.currentTime = 0;
  });
}

// Start menu music
function startMenuMusic() {
  if (!musicEnabled) return;
  stopAllMusic();
  menuMusic.play().catch((err) => {
    console.log("Menu music autoplay prevented:", err);
  });
}

// Start lobby music
function startLobbyMusic() {
  if (!musicEnabled) return;
  stopAllMusic();
  lobbyMusic.play().catch((err) => {
    console.log("Lobby music autoplay prevented:", err);
  });
}

// Start game music
function startGameMusic() {
  if (!musicEnabled) return;
  stopAllMusic();
  gameMusic.play().catch((err) => {
    console.log("Game music autoplay prevented:", err);
  });
}

// Stop game music (called when returning to lobby)
function stopGameMusic() {
  gameMusic.pause();
  gameMusic.currentTime = 0;
}

// Toggle music on/off
function toggleMusic() {
  musicEnabled = !musicEnabled;
  if (!musicEnabled) {
    stopAllMusic();
  } else {
    startGameMusic();
  }
  return musicEnabled;
}

// Toggle SFX on/off
function toggleSFX() {
  sfxEnabled = !sfxEnabled;
  return sfxEnabled;
}

// Make functions globally accessible
window.startMenuMusic = startMenuMusic;
window.startLobbyMusic = startLobbyMusic;
window.startGameMusic = startGameMusic;
window.stopGameMusic = stopGameMusic;
window.toggleMusic = toggleMusic;
window.toggleSFX = toggleSFX;

// ===== SERVER SOUND EVENTS =====

socket.on("BOMB_PLACED", () => {
  playSound("bombplace");
});

socket.on("EXPLOSION", () => {
  playSound("explosion");
});

socket.on("PLAYER_DIED", (data) => {
  setTimeout(() => {
    playSound("death");
  }, 300);
});

socket.on("POWERUP_COLLECTED", (data) => {
  playSound("powerup");
});
