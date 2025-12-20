# Brontra 🎮

A side-scrolling action game inspired by Contra: Hard Corps, built with Phaser 3.

## Features

- **Classic Run-and-Gun Gameplay**: Fast-paced side-scrolling action
- **Multiple Weapons**: Rifle, Spread, Laser, and Rocket launcher
- **Enemy AI**: Smart enemies that detect and chase the player
- **Power-Ups**: Collect weapon upgrades, health, and speed boosts
- **Boss Battles**: Epic boss fights with multiple attack patterns
- **Parallax Scrolling**: Multi-layered backgrounds for depth
- **Physics-Based**: Realistic jumping, gravity, and collision detection

## Controls

- **Arrow Keys**: Move left/right, crouch (down)
- **UP Arrow**: Jump
- **SPACE**: Shoot
- **ESC**: (Reserved for pause - coming soon)

## Gameplay Features

### Player Mechanics
- Run, jump, and crouch
- 3 lives with health system
- Invulnerability frames after taking damage
- Smooth camera following

### Weapons
- **Rifle** (Default): Balanced fire rate and damage
- **Spread**: Fires multiple bullets at once
- **Laser**: High fire rate, increased damage
- **Rocket**: Heavy damage, slower fire rate

### Power-Ups
Power-ups drop randomly from defeated enemies (30% chance):
- 🟠 **Spread Shot**: Orange power-up
- 🔵 **Laser**: Blue power-up
- 🔴 **Rocket**: Red power-up
- 🟢 **Health**: Green power-up (restores 1 health)
- 🟡 **Speed Boost**: Yellow power-up (temporary speed increase)

### Enemies
- Standard enemies with detection and chase AI
- Patrol patterns and random aggression
- Drop power-ups on defeat

### Boss Battle
- Spawns after reaching 2400 pixels
- 50 HP with health bar display
- Multiple attack patterns:
  - Rapid Fire: Quick succession of bullets
  - Spread Shot: Fan of projectiles
  - Charge Attack: Rushes toward player
- Awards 5000 points on defeat

## Installation & Running

### Option 1: Using npm (Recommended)
```bash
# Install dependencies
npm install

# Run development server
npm start
```

Then open your browser to: `http://localhost:8080`

### Option 2: Using Python
```bash
# Python 3
python -m http.server 8080

# Or Python 2
python -m SimpleHTTPServer 8080
```

Then open your browser to: `http://localhost:8080`

### Option 3: Using any HTTP server
Just serve the directory with any static file server and open `index.html`

## Game Structure

```
Brontra/
├── index.html              # Main HTML file
├── package.json           # Node dependencies
├── src/
│   ├── main.js           # Game configuration
│   ├── scenes/
│   │   ├── BootScene.js  # Asset loading and generation
│   │   └── GameScene.js  # Main game scene
│   └── sprites/
│       ├── Player.js     # Player character
│       ├── Enemy.js      # Enemy AI
│       ├── Boss.js       # Boss battle logic
│       ├── Bullet.js     # Projectile system
│       ├── Weapon.js     # Weapon management
│       └── PowerUp.js    # Power-up collectibles
```

## Development

### Adding New Levels
Edit `GameScene.js` in the `createLevel()` method to add platforms and obstacles.

### Adding New Enemies
Extend the `Enemy` class or create new enemy types with different behaviors.

### Customizing Graphics
Currently using procedurally generated placeholder graphics. Replace textures in `BootScene.js` with sprite sheets for better visuals.

### Adding Sound
Add sound effects in `BootScene.js` preload and play them in appropriate game events.

## Future Enhancements

- [ ] Multiple playable characters
- [ ] More diverse enemy types
- [ ] Additional levels and bosses
- [ ] Co-op multiplayer
- [ ] Sound effects and music
- [ ] Sprite animations
- [ ] Particle effects
- [ ] Save system / high scores
- [ ] Mobile touch controls
- [ ] More weapon types
- [ ] Environmental hazards

## Credits

Built with [Phaser 3](https://phaser.io/) - HTML5 game framework

Inspired by Contra: Hard Corps (1994) by Konami

## License

MIT License - Feel free to use and modify!