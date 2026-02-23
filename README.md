# Boberman

Boberman is a real-time multiplayer grid-based action game built with Node.js and Socket.io. Players can create or join lobbies, customize their appearance, and compete in a strategic arena where the goal is to be the last one standing.

## Features

- **Real-time Multiplayer**: Powered by Socket.io for low-latency gameplay.
- **Lobby System**:
  - Create private or public lobbies.
  - Optional password protection.
  - Unique lobby IDs for easy sharing.
- **Customization**: Choose from 8 unique skins.
- **Core Gameplay**:
  - Grid-based movement (WASD or Arrow Keys).
  - Strategic bomb placement (Spacebar).
  - In-game powerups:
    - **Bomb Count**: Increases the maximum number of bombs you can place simultaneously.
    - **Bomb Range**: Increases the explosion radius of your bombs.
- **Advanced Functionality**:
  - **URL Joining**: Join a specific lobby directly via a shared link (`/?lobby=ID`).
  - **Game Pause/Resume**: Any player can pause the game for everyone.
  - **Win Tracking**: Keeps track of total wins across multiple rounds.
  - **Sound Effects**: Immersive audio for explosions, powerups, and menu interactions.

## Playing online

To play online, a cloudflare tunnel link will be sent in the code review group chat when the server is running.

## Setup and Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)

### Installation Steps for hosting

1. **Clone the repository**:
   ```bash
   git clone https://gitea.kood.tech/kenetjets/multi-player.git
   cd multi-player
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the server**:
   ```bash
   node server/index.js
   ```
   The server will start at `http://localhost:3000`.

## Usage Guide for hosting

1. **Join the Game**: Open your browser and navigate to `http://localhost:3000`.
2. **Set Your Identity**:
   - Enter your name in the input field.
   - Use the arrow buttons to cycle through available skins.
   - Click **Set Name** to confirm.
3. **Lobby Management**:
   - Create a new lobby or enter a Lobby ID and password to join an existing one.
   - Share the link available in the lobby to invite friends.
4. **Playing the Game**:
   - Once all players are **READY**, the countdown begins.
   - **Move**: `W/A/S/D` or `Arrow Keys`.
   - **Place Bomb**: `Spacebar`.
   - **Pause Game**: `P` or click the pause button.
5. **Winning**: Be the last survivor! Collect powerups to gain an advantage over your opponents.

## Bonus Functionality

- **Dynamic Lobby Scaling**: Supports up to 4 players per lobby with individual colors and spawn points.
- **Smart Respantom Logic**: Bombs can trigger chain reactions if they overlap in range.
- **Mobile Responsive Layout**: CSS optimizations for different screen sizes and orientations.
- **Persistent Wins**: Players can choose to "Play Again" after a match to maintain their win count and lobby membership.