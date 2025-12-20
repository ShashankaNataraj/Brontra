class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Display loading text
        const loadingText = this.add.text(400, 300, 'Loading Assets...', {
            fontSize: '32px',
            fill: '#fff'
        }).setOrigin(0.5);

        const instructionsText = this.add.text(400, 350, 'See assets/SPRITE_DOWNLOAD_GUIDE.md for sprite setup', {
            fontSize: '16px',
            fill: '#aaa'
        }).setOrigin(0.5);

        // Try to load sprite sheets (will use fallback if not found)
        this.load.on('loaderror', (file) => {
            console.log('Could not load:', file.key, '- Using placeholder graphics');
        });

        // Load sprite sheets
        this.load.image('player-sheet', 'assets/sprites/player.png');
        this.load.image('enemy-soldier-sheet', 'assets/sprites/enemy-soldier.png');
        this.load.image('enemy-turret-sheet', 'assets/sprites/enemy-turret.png');
        this.load.image('boss-sheet', 'assets/sprites/boss.png');
        this.load.image('effects-sheet', 'assets/sprites/effects.png');
        this.load.image('powerups-sheet', 'assets/sprites/powerups.png');

        // Load backgrounds
        this.load.image('level1-bg', 'assets/backgrounds/level1-bg.png');
        this.load.image('level1-fg', 'assets/backgrounds/level1-fg.png');
    }

    create() {
        // Check which assets loaded successfully
        const textureManager = this.textures;
        const usePlaceholders = !textureManager.exists('player-sheet');

        if (usePlaceholders) {
            console.log('Using placeholder graphics - download sprites for better visuals!');
            this.createPlaceholderGraphics();
        } else {
            console.log('Sprites loaded successfully!');
            this.createSpritesheetAnimations();
        }

        // Always create fallback graphics for missing assets
        this.createFallbackGraphics();

        this.scene.start('GameScene');
    }

    createSpritesheetAnimations() {
        // This will be called if sprite sheets are loaded
        // Animation setup will be done in individual sprite classes
        // based on the specific sprite sheet structure

        console.log('Sprite sheets ready for animation setup');
    }

    createFallbackGraphics() {
        const textureManager = this.textures;

        // Create bullet sprite (always needed)
        if (!textureManager.exists('bullet')) {
            const bulletGraphics = this.add.graphics();
            bulletGraphics.fillStyle(0xffff00, 1);
            bulletGraphics.fillCircle(4, 4, 4);
            bulletGraphics.generateTexture('bullet', 8, 8);
            bulletGraphics.destroy();
        }

        // Create ground tile
        if (!textureManager.exists('ground')) {
            const groundGraphics = this.add.graphics();
            groundGraphics.fillStyle(0x4a4a4a, 1);
            groundGraphics.fillRect(0, 0, 32, 32);
            // Add grid pattern
            groundGraphics.lineStyle(1, 0x666666, 1);
            groundGraphics.strokeRect(0, 0, 32, 32);
            groundGraphics.generateTexture('ground', 32, 32);
            groundGraphics.destroy();
        }

        // Create platform tile
        if (!textureManager.exists('platform')) {
            const platformGraphics = this.add.graphics();
            platformGraphics.fillStyle(0x8B4513, 1);
            platformGraphics.fillRect(0, 0, 32, 16);
            platformGraphics.lineStyle(1, 0x654321, 1);
            platformGraphics.strokeRect(0, 0, 32, 16);
            platformGraphics.generateTexture('platform', 32, 16);
            platformGraphics.destroy();
        }

        // Create backgrounds if not loaded
        this.createBackgroundLayers();
    }

    createPlaceholderGraphics() {
        // Enhanced placeholder graphics - more Contra-like appearance

        // Player sprite - military soldier silhouette
        const playerGraphics = this.add.graphics();
        playerGraphics.fillStyle(0x00aa00, 1);
        // Body
        playerGraphics.fillRect(8, 12, 16, 20);
        // Head
        playerGraphics.fillCircle(16, 10, 6);
        // Legs
        playerGraphics.fillRect(10, 32, 5, 16);
        playerGraphics.fillRect(17, 32, 5, 16);
        // Arm with gun
        playerGraphics.fillStyle(0x888888, 1);
        playerGraphics.fillRect(24, 16, 8, 3);
        playerGraphics.generateTexture('player', 32, 48);
        playerGraphics.destroy();

        // Enemy soldier sprite
        const enemyGraphics = this.add.graphics();
        enemyGraphics.fillStyle(0xaa0000, 1);
        // Body
        enemyGraphics.fillRect(8, 8, 16, 16);
        // Head
        enemyGraphics.fillCircle(16, 6, 4);
        // Legs
        enemyGraphics.fillRect(10, 24, 5, 8);
        enemyGraphics.fillRect(17, 24, 5, 8);
        enemyGraphics.generateTexture('enemy', 32, 32);
        enemyGraphics.destroy();

        // Turret enemy
        const turretGraphics = this.add.graphics();
        turretGraphics.fillStyle(0x666666, 1);
        turretGraphics.fillRect(4, 12, 24, 12);
        // Barrel
        turretGraphics.fillStyle(0x444444, 1);
        turretGraphics.fillRect(24, 16, 12, 4);
        // Base
        turretGraphics.fillStyle(0x888888, 1);
        turretGraphics.fillRect(0, 24, 32, 8);
        turretGraphics.generateTexture('turret', 32, 32);
        turretGraphics.destroy();

        // Boss sprite - large mech
        const bossGraphics = this.add.graphics();
        bossGraphics.fillStyle(0xaa00aa, 1);
        // Main body
        bossGraphics.fillRect(20, 20, 60, 80);
        // Head
        bossGraphics.fillRect(35, 0, 30, 20);
        // Arms
        bossGraphics.fillRect(0, 40, 20, 30);
        bossGraphics.fillRect(80, 40, 20, 30);
        // Legs
        bossGraphics.fillRect(25, 100, 20, 30);
        bossGraphics.fillRect(55, 100, 20, 30);
        // Weapons
        bossGraphics.fillStyle(0xff0000, 1);
        bossGraphics.fillCircle(10, 55, 8);
        bossGraphics.fillCircle(90, 55, 8);
        bossGraphics.generateTexture('boss-sprite', 100, 130);
        bossGraphics.destroy();

        // Power-up sprite
        const powerUpGraphics = this.add.graphics();
        powerUpGraphics.fillStyle(0x00ffff, 1);
        powerUpGraphics.fillStar(8, 8, 5, 8, 4);
        powerUpGraphics.lineStyle(2, 0xffffff, 1);
        powerUpGraphics.strokeCircle(8, 8, 7);
        powerUpGraphics.generateTexture('powerup', 16, 16);
        powerUpGraphics.destroy();
    }

    createBackgroundLayers() {
        const textureManager = this.textures;

        // Create background textures if not loaded
        if (!textureManager.exists('level1-bg') && !textureManager.exists('bg-sky')) {
            // Sky background - darker, more industrial
            const skyGraphics = this.add.graphics();
            skyGraphics.fillGradientStyle(0x1a0a0a, 0x1a0a0a, 0x3a1a1a, 0x3a1a1a, 1);
            skyGraphics.fillRect(0, 0, 800, 600);
            skyGraphics.generateTexture('bg-sky', 800, 600);
            skyGraphics.destroy();
        }

        if (!textureManager.exists('bg-mountains')) {
            // Destroyed city silhouette
            const cityGraphics = this.add.graphics();
            cityGraphics.fillStyle(0x2a1a1a, 1);
            for (let i = 0; i < 5; i++) {
                // Jagged building shapes
                const x = i * 200;
                cityGraphics.beginPath();
                cityGraphics.moveTo(x, 600);
                cityGraphics.lineTo(x + 50, 450);
                cityGraphics.lineTo(x + 70, 420);
                cityGraphics.lineTo(x + 90, 460);
                cityGraphics.lineTo(x + 140, 480);
                cityGraphics.lineTo(x + 200, 600);
                cityGraphics.closePath();
                cityGraphics.fillPath();
            }
            cityGraphics.generateTexture('bg-mountains', 800, 600);
            cityGraphics.destroy();
        }

        if (!textureManager.exists('bg-buildings')) {
            // Industrial structures
            const structuresGraphics = this.add.graphics();
            structuresGraphics.fillStyle(0x4a2a2a, 1);
            for (let i = 0; i < 8; i++) {
                const height = Phaser.Math.Between(150, 250);
                const x = i * 120;
                // Buildings
                structuresGraphics.fillRect(x, 600 - height, 80, height);
                // Windows
                structuresGraphics.fillStyle(0xffaa00, 0.3);
                for (let w = 0; w < 3; w++) {
                    for (let h = 0; h < 5; h++) {
                        structuresGraphics.fillRect(
                            x + 10 + w * 20,
                            600 - height + 20 + h * 30,
                            10, 15
                        );
                    }
                }
                structuresGraphics.fillStyle(0x4a2a2a, 1);
            }
            structuresGraphics.generateTexture('bg-buildings', 800, 600);
            structuresGraphics.destroy();
        }
    }
}
