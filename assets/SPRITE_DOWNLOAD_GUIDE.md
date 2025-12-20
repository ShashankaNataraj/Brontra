# Sprite Download Guide for Brontra

This guide will help you download the necessary sprite sheets from The Spriters Resource to make the game look like Contra: Hard Corps.

## Step 1: Visit The Spriters Resource

Go to: https://www.spriters-resource.com/genesis_32x_scd/contrahard/

## Step 2: Download Required Sprites

Download the following sprite sheets and save them to the appropriate folders:

### Player Sprites (save to `assets/sprites/`)
- **Ray Poward** (main character)
  - Look for: "Ray Poward" sprite sheet
  - Save as: `player.png`
  - This includes: running, jumping, shooting, crouching animations

### Enemy Sprites (save to `assets/sprites/`)
- **Soldiers/Infantry**
  - Look for: Enemy soldier sprites
  - Save as: `enemy-soldier.png`

- **Turrets/Cannons**
  - Look for: Stationary weapons/turrets
  - Save as: `enemy-turret.png`

### Boss Sprites (save to `assets/sprites/`)
- **First Boss** (usually a large mech or vehicle)
  - Look for: First level boss sprite sheet
  - Save as: `boss.png`

### Weapon/Effects (save to `assets/sprites/`)
- **Bullets/Projectiles**
  - Look for: Weapon effects, muzzle flashes, bullets
  - Save as: `effects.png`

- **Explosions**
  - Look for: Explosion animations
  - Save as: `explosions.png`

### Backgrounds (save to `assets/backgrounds/`)
- **Level 1 Background**
  - Look for: First stage background layers
  - Save as: `level1-bg.png`
  - Save as: `level1-fg.png` (foreground)

### Power-ups (save to `assets/sprites/`)
- **Items/Weapons**
  - Look for: Power-up icons, weapon pickups
  - Save as: `powerups.png`

## Alternative: Use Free Sprite Packs

If you prefer not to use Contra sprites, here are some free alternatives:

1. **OpenGameArt.org**
   - Search for: "run and gun" or "military platformer"
   - https://opengameart.org/

2. **Itch.io Assets**
   - Many free sprite packs available
   - https://itch.io/game-assets/free

3. **Kenney.nl**
   - Free game assets
   - https://kenney.nl/

## Step 3: After Downloading

Once you've downloaded and placed the sprites in the correct folders:

1. Check that your folder structure looks like this:
```
assets/
├── sprites/
│   ├── player.png
│   ├── enemy-soldier.png
│   ├── enemy-turret.png
│   ├── boss.png
│   ├── effects.png
│   ├── explosions.png
│   └── powerups.png
├── backgrounds/
│   ├── level1-bg.png
│   └── level1-fg.png
└── sounds/
    (optional sound effects)
```

2. The game is already configured to load these files!

3. Just run the game and it will automatically use your sprites

## Notes

- If a sprite sheet has multiple frames, the code will automatically detect and create animations
- Sprite sheets should have transparent backgrounds (PNG format)
- The code includes fallback placeholder graphics if sprites aren't found

## Need Help?

If you have issues with:
- Sprite alignment: Adjust the frame sizes in `BootScene.js`
- Animation speed: Modify frameRate values in sprite classes
- Hitboxes: Adjust the setSize() calls in sprite constructors

Enjoy your authentic Contra experience!
