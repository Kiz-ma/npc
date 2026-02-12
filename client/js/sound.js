// sound.js — Sound effects and music manager
// Depends on: socket (from main.js)

// --- Sound Effects ---
const sfx = {
    start: new Audio('/sounds/sound when clicking start.mp3'),
    explosion: new Audio('/sounds/bomb explison.mp3'),
    death: new Audio('/sounds/deadth sound.mp3')
};

// Play a sound effect (resets if already playing)
function playSound(name) {
    if (sfx[name]) {
        sfx[name].currentTime = 0;
        sfx[name].play().catch(() => { }); // catch browser autoplay restrictions
    }
}

// --- Music Tracks ---
const menuMusic = new Audio('/sounds/soundtrack2.mp3');
menuMusic.loop = true;
menuMusic.volume = 0;

const gameTracks = [
    '/sounds/sound track1.mp3',
    '/sounds/soundtrack3.mp3'
];
let currentGameMusic = null;

// --- Fade helpers for smooth transitions ---

// Gradually reduce volume to 0, then pause
function fadeOut(audio, duration) {
    if (!audio || audio.paused) return;
    const startVol = audio.volume;
    if (startVol === 0) { audio.pause(); return; }
    const steps = duration / 50;
    const step = startVol / steps;
    const fade = setInterval(() => {
        if (audio.volume > step) {
            audio.volume = Math.max(0, audio.volume - step);
        } else {
            audio.volume = 0;
            audio.pause();
            clearInterval(fade);
        }
    }, 50);
}

// Gradually increase volume from 0
function fadeIn(audio, targetVolume, duration) {
    audio.volume = 0;
    audio.play().catch(() => { });
    const steps = duration / 50;
    const step = targetVolume / steps;
    const fade = setInterval(() => {
        if (audio.volume < targetVolume - step) {
            audio.volume = Math.min(targetVolume, audio.volume + step);
        } else {
            audio.volume = targetVolume;
            clearInterval(fade);
        }
    }, 50);
}

// --- Music control functions ---

// Start menu/lobby music with fade in
function startMenuMusic() {
    // Stop game music if playing
    if (currentGameMusic) {
        fadeOut(currentGameMusic, 1000);
        currentGameMusic = null;
    }
    menuMusic.currentTime = 0;
    fadeIn(menuMusic, 0.5, 1500);
}

// Start gameplay music (random track, loops, crossfades from menu music)
function startGameMusic() {
    // Fade out menu music
    fadeOut(menuMusic, 1500);

    // Pick a random game track
    const trackUrl = gameTracks[Math.floor(Math.random() * gameTracks.length)];
    currentGameMusic = new Audio(trackUrl);
    currentGameMusic.loop = true;
    currentGameMusic.volume = 0;

    // Fade in game music after menu music starts fading
    setTimeout(() => {
        if (currentGameMusic) {
            fadeIn(currentGameMusic, 0.4, 1500);
        }
    }, 500);
}

// Stop game music with fade out
function stopGameMusic() {
    if (currentGameMusic) {
        fadeOut(currentGameMusic, 1500);
        currentGameMusic = null;
    }
}

// --- Listen for sound events from server ---

// Explosion sound — all players hear it
socket.on('EXPLOSION', () => {
    playSound('explosion');
});

// Death sound — plays shortly after explosion
socket.on('PLAYER_DIED', (data) => {
    setTimeout(() => {
        playSound('death');
    }, 300); // slight delay after explosion sound
});
