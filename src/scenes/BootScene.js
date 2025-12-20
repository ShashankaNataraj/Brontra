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

        const instructionsText = this.add.text(400, 350, 'Enhanced graphics loaded - Optional: See assets/SPRITE_DOWNLOAD_GUIDE.md', {
            fontSize: '14px',
            fill: '#aaa'
        }).setOrigin(0.5);

        // Try to load sprite sheets (will use fallback if not found)
        this.load.on('loaderror', (file) => {
            console.log('Could not load:', file.key, '- Using enhanced placeholder graphics');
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
            console.log('Using enhanced placeholder graphics');
            this.createEnhancedPlaceholderGraphics();
        } else {
            console.log('Sprites loaded successfully!');
            this.createSpritesheetAnimations();
        }

        // Always create fallback graphics for missing assets
        this.createFallbackGraphics();

        this.scene.start('GameScene');
    }

    createSpritesheetAnimations() {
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

    createEnhancedPlaceholderGraphics() {
        // ENHANCED Player sprite - detailed military soldier
        const playerGraphics = this.add.graphics();

        // Legs
        playerGraphics.fillStyle(0x2a4a2a, 1);
        playerGraphics.fillRect(10, 32, 6, 16);
        playerGraphics.fillRect(16, 32, 6, 16);

        // Body - military vest
        playerGraphics.fillStyle(0x3a5a3a, 1);
        playerGraphics.fillRect(8, 14, 16, 18);

        // Vest detail
        playerGraphics.fillStyle(0x4a6a4a, 1);
        playerGraphics.fillRect(10, 16, 4, 14);
        playerGraphics.fillRect(18, 16, 4, 14);

        // Head - helmet
        playerGraphics.fillStyle(0xd4a574, 1); // Skin tone
        playerGraphics.fillCircle(16, 10, 5);
        playerGraphics.fillStyle(0x3a4a3a, 1); // Helmet
        playerGraphics.fillEllipse(16, 8, 6, 4);

        // Arm with gun
        playerGraphics.fillStyle(0xd4a574, 1);
        playerGraphics.fillRect(22, 18, 3, 8);

        // Gun
        playerGraphics.fillStyle(0x333333, 1);
        playerGraphics.fillRect(24, 18, 8, 3);
        playerGraphics.fillStyle(0x666666, 1);
        playerGraphics.fillRect(30, 19, 2, 1);

        playerGraphics.generateTexture('player', 32, 48);
        playerGraphics.destroy();

        // ENHANCED Enemy soldier sprite
        const enemyGraphics = this.add.graphics();

        // Legs
        enemyGraphics.fillStyle(0x4a2a2a, 1);
        enemyGraphics.fillRect(10, 24, 5, 8);
        enemyGraphics.fillRect(17, 24, 5, 8);

        // Body - enemy uniform
        enemyGraphics.fillStyle(0x5a3a3a, 1);
        enemyGraphics.fillRect(8, 10, 16, 14);

        // Armor plates
        enemyGraphics.fillStyle(0x6a4a4a, 1);
        enemyGraphics.fillRect(10, 12, 4, 10);
        enemyGraphics.fillRect(18, 12, 4, 10);

        // Head - enemy helmet
        enemyGraphics.fillStyle(0xc4a070, 1);
        enemyGraphics.fillCircle(16, 6, 4);
        enemyGraphics.fillStyle(0x5a3a3a, 1);
        enemyGraphics.fillEllipse(16, 5, 5, 3);

        // Weapon
        enemyGraphics.fillStyle(0x333333, 1);
        enemyGraphics.fillRect(6, 14, 6, 2);

        enemyGraphics.generateTexture('enemy', 32, 32);
        enemyGraphics.destroy();

        // ENHANCED Turret enemy - detailed mechanical turret
        const turretGraphics = this.add.graphics();

        // Base platform
        turretGraphics.fillStyle(0x444444, 1);
        turretGraphics.fillRect(0, 24, 32, 8);
        turretGraphics.lineStyle(1, 0x666666, 1);
        turretGraphics.strokeRect(0, 24, 32, 8);

        // Support column
        turretGraphics.fillStyle(0x555555, 1);
        turretGraphics.fillRect(12, 16, 8, 8);

        // Turret body - main gun housing
        turretGraphics.fillStyle(0x666666, 1);
        turretGraphics.fillRoundedRect(6, 12, 20, 10, 2);

        // Gun barrel
        turretGraphics.fillStyle(0x333333, 1);
        turretGraphics.fillRect(24, 15, 10, 4);
        turretGraphics.fillStyle(0x222222, 1);
        turretGraphics.fillCircle(34, 17, 2);

        // Details - sensors
        turretGraphics.fillStyle(0xff0000, 0.8);
        turretGraphics.fillCircle(10, 16, 2);

        // Panel lines
        turretGraphics.lineStyle(1, 0x888888, 1);
        turretGraphics.strokeRect(8, 14, 16, 6);

        turretGraphics.generateTexture('turret', 36, 32);
        turretGraphics.destroy();

        // ENHANCED Boss sprite - large intimidating mech
        const bossGraphics = this.add.graphics();

        // Shadow
        bossGraphics.fillStyle(0x000000, 0.3);
        bossGraphics.fillEllipse(50, 125, 60, 15);

        // Legs - mechanical
        bossGraphics.fillStyle(0x4a4a6a, 1);
        bossGraphics.fillRect(25, 100, 18, 30);
        bossGraphics.fillRect(57, 100, 18, 30);

        // Leg joints
        bossGraphics.fillStyle(0x6a6a8a, 1);
        bossGraphics.fillCircle(34, 100, 6);
        bossGraphics.fillCircle(66, 100, 6);
        bossGraphics.fillCircle(34, 120, 5);
        bossGraphics.fillCircle(66, 120, 5);

        // Main body - armored
        bossGraphics.fillStyle(0x5a3a5a, 1);
        bossGraphics.fillRect(20, 30, 60, 70);

        // Armor plating
        bossGraphics.fillStyle(0x7a5a7a, 1);
        bossGraphics.fillRect(22, 35, 26, 30);
        bossGraphics.fillRect(52, 35, 26, 30);
        bossGraphics.fillRect(30, 70, 40, 25);

        // Head/Cockpit
        bossGraphics.fillStyle(0x6a4a6a, 1);
        bossGraphics.fillRect(35, 10, 30, 25);

        // Visor
        bossGraphics.fillStyle(0xff0000, 0.7);
        bossGraphics.fillRect(38, 20, 24, 8);

        // Arms - weapon arms
        bossGraphics.fillStyle(0x4a3a4a, 1);
        bossGraphics.fillRect(0, 45, 20, 12);
        bossGraphics.fillRect(80, 45, 20, 12);

        // Weapons - cannons
        bossGraphics.fillStyle(0x333333, 1);
        bossGraphics.fillRect(-8, 47, 12, 8);
        bossGraphics.fillRect(96, 47, 12, 8);

        // Weapon details
        bossGraphics.fillStyle(0xff4400, 1);
        bossGraphics.fillCircle(-2, 51, 4);
        bossGraphics.fillCircle(102, 51, 4);

        // Panel details
        bossGraphics.lineStyle(2, 0x8a6a8a, 1);
        bossGraphics.strokeRect(25, 40, 50, 50);
        bossGraphics.lineStyle(1, 0x9a7a9a, 1);
        bossGraphics.lineBetween(35, 15, 35, 30);
        bossGraphics.lineBetween(65, 15, 65, 30);
        bossGraphics.lineBetween(50, 15, 50, 30);

        bossGraphics.generateTexture('boss-sprite', 108, 130);
        bossGraphics.destroy();

        // ENHANCED Power-up sprite - glowing item
        const powerUpGraphics = this.add.graphics();

        // Outer glow
        powerUpGraphics.fillStyle(0x00ffff, 0.3);
        powerUpGraphics.fillCircle(8, 8, 9);

        // Main body - draw star manually
        powerUpGraphics.fillStyle(0x00ffff, 1);
        // Create star points
        const points = [];
        const outerRadius = 7;
        const innerRadius = 4;
        for (let i = 0; i < 10; i++) {
            const angle = (i * Math.PI * 2 / 10) - Math.PI / 2;
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            points.push(8 + Math.cos(angle) * radius);
            points.push(8 + Math.sin(angle) * radius);
        }
        powerUpGraphics.fillPoints(points, true);

        // Inner core
        powerUpGraphics.fillStyle(0xffffff, 1);
        powerUpGraphics.fillCircle(8, 8, 3);

        // Border
        powerUpGraphics.lineStyle(1.5, 0xffffff, 1);
        powerUpGraphics.strokeCircle(8, 8, 6);

        powerUpGraphics.generateTexture('powerup', 16, 16);
        powerUpGraphics.destroy();
    }

    createBackgroundLayers() {
        const textureManager = this.textures;

        // Create background textures if not loaded
        if (!textureManager.exists('level1-bg') && !textureManager.exists('bg-sky')) {
            // Sky background - war-torn battlefield atmosphere
            const skyGraphics = this.add.graphics();
            skyGraphics.fillGradientStyle(0x3a1a1a, 0x3a1a1a, 0x5a2a2a, 0x5a2a2a, 1);
            skyGraphics.fillRect(0, 0, 800, 600);

            // Smoke clouds
            skyGraphics.fillStyle(0x2a2a2a, 0.3);
            skyGraphics.fillEllipse(200, 100, 150, 60);
            skyGraphics.fillEllipse(500, 150, 200, 80);
            skyGraphics.fillEllipse(650, 80, 120, 50);

            skyGraphics.generateTexture('bg-sky', 800, 600);
            skyGraphics.destroy();
        }

        if (!textureManager.exists('bg-mountains')) {
            // Destroyed city silhouette
            const cityGraphics = this.add.graphics();
            cityGraphics.fillStyle(0x2a1a1a, 1);
            for (let i = 0; i < 5; i++) {
                const x = i * 200;
                cityGraphics.beginPath();
                cityGraphics.moveTo(x, 600);
                cityGraphics.lineTo(x + 50, 450 - Phaser.Math.Between(0, 30));
                cityGraphics.lineTo(x + 70, 420 - Phaser.Math.Between(0, 40));
                cityGraphics.lineTo(x + 90, 460 - Phaser.Math.Between(0, 20));
                cityGraphics.lineTo(x + 140, 480 - Phaser.Math.Between(0, 30));
                cityGraphics.lineTo(x + 200, 600);
                cityGraphics.closePath();
                cityGraphics.fillPath();
            }
            cityGraphics.generateTexture('bg-mountains', 800, 600);
            cityGraphics.destroy();
        }

        if (!textureManager.exists('bg-buildings')) {
            // Industrial war structures
            const structuresGraphics = this.add.graphics();
            structuresGraphics.fillStyle(0x3a2a2a, 1);
            for (let i = 0; i < 8; i++) {
                const height = Phaser.Math.Between(150, 250);
                const x = i * 120;

                // Buildings
                structuresGraphics.fillRect(x, 600 - height, 80, height);

                // Damaged sections
                structuresGraphics.fillStyle(0x2a1a1a, 1);
                if (Phaser.Math.Between(0, 1)) {
                    structuresGraphics.fillRect(
                        x + Phaser.Math.Between(10, 30),
                        600 - height + Phaser.Math.Between(20, 60),
                        Phaser.Math.Between(20, 40),
                        Phaser.Math.Between(30, 60)
                    );
                }

                // Windows - some lit, some dark
                structuresGraphics.fillStyle(Phaser.Math.Between(0, 2) ? 0xffaa00 : 0x1a1a1a, 0.4);
                for (let w = 0; w < 3; w++) {
                    for (let h = 0; h < 5; h++) {
                        if (Phaser.Math.Between(0, 3) !== 0) {
                            structuresGraphics.fillRect(
                                x + 10 + w * 20,
                                600 - height + 20 + h * 30,
                                10, 15
                            );
                        }
                    }
                }
                structuresGraphics.fillStyle(0x3a2a2a, 1);
            }
            structuresGraphics.generateTexture('bg-buildings', 800, 600);
            structuresGraphics.destroy();
        }
    }
}
