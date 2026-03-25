# Brontra

A **Contra: Hard Corps-inspired side-scrolling action game** built with [Phaser 3](https://phaser.io/).  
All graphics are procedurally generated – no external assets required.

---

## Gameplay

Run and gun your way through a 4 000-pixel side-scrolling level packed with soldier enemies, armoured turrets, environmental hazards, and a three-phase mech boss. Collect weapon power-ups scattered throughout the level to survive the escalating difficulty.

### Features
- **8-directional shooting** – aim right, left, up, diagonally up, and down (in air)
- **5 weapon types** – Rifle, Spread Gun, Laser, Rocket, Machine Gun
- **Enemy AI** – patrol and chase behaviour, turrets with rotating barrels that track you
- **3-phase boss fight** – attack patterns escalate at each HP threshold
- **Parallax scrolling** backgrounds with a rich night-sky atmosphere
- **3 lives / 3 HP** system with invincibility frames after being hit
- **Score system** – points for kills and power-up collection

---

## Controls

| Key | Action |
|-----|--------|
| `← / →` Arrow Keys | Move left / right |
| `↑` Arrow Key | Jump |
| `↓` Arrow Key | Crouch (or aim down while airborne) |
| `Space` | Shoot — hold for auto-fire |
| `← / →` **+** `↑ / ↓` while shooting | Diagonal aiming |
| `R` | Restart (from Game Over or Victory screen) |

---

## Running the game

**Option 1 – npm** (recommended)
```bash
npm install
npm start
# Open http://localhost:8080
```

**Option 2 – Python**
```bash
python -m http.server 8080
# Open http://localhost:8080
```

**Option 3 – any static file server**  
Serve the repository root and open `index.html`.  
Phaser 3 is bundled inside `node_modules/` and served locally — **`npm install` is required before first run**.

---

## Project structure

```
Brontra/
├── index.html              Entry point (loads Phaser via CDN)
├── package.json
├── src/
│   ├── main.js             Phaser game configuration
│   ├── scenes/
│   │   ├── BootScene.js    Procedural texture generation + title screen
│   │   └── GameScene.js    Main game: level, physics, HUD, game loop
│   └── sprites/
│       ├── Bullet.js       Poolable projectile
│       ├── Weapon.js       Weapon type manager + muzzle flash
│       ├── PowerUp.js      Collectible items with float/spin animation
│       ├── Player.js       Player character – movement, aiming, health
│       ├── Enemy.js        Soldier AI – patrol/chase, shooting
│       ├── Turret.js       Stationary turret with rotating barrel
│       └── Boss.js         Three-phase end-boss
```

---

## License

MIT

