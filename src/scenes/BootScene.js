class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Create simple placeholder graphics
        this.createPlaceholderGraphics();

        // Display loading text
        const loadingText = this.add.text(400, 300, 'Loading...', {
            fontSize: '32px',
            fill: '#fff'
        }).setOrigin(0.5);
    }

    createPlaceholderGraphics() {
        // Create player sprite (simple rectangle for now)
        const playerGraphics = this.add.graphics();
        playerGraphics.fillStyle(0x00ff00, 1);
        playerGraphics.fillRect(0, 0, 32, 48);
        playerGraphics.generateTexture('player', 32, 48);
        playerGraphics.destroy();

        // Create enemy sprite
        const enemyGraphics = this.add.graphics();
        enemyGraphics.fillStyle(0xff0000, 1);
        enemyGraphics.fillRect(0, 0, 32, 32);
        enemyGraphics.generateTexture('enemy', 32, 32);
        enemyGraphics.destroy();

        // Create bullet sprite
        const bulletGraphics = this.add.graphics();
        bulletGraphics.fillStyle(0xffff00, 1);
        bulletGraphics.fillCircle(4, 4, 4);
        bulletGraphics.generateTexture('bullet', 8, 8);
        bulletGraphics.destroy();

        // Create ground tile
        const groundGraphics = this.add.graphics();
        groundGraphics.fillStyle(0x666666, 1);
        groundGraphics.fillRect(0, 0, 32, 32);
        groundGraphics.generateTexture('ground', 32, 32);
        groundGraphics.destroy();

        // Create platform tile
        const platformGraphics = this.add.graphics();
        platformGraphics.fillStyle(0x8B4513, 1);
        platformGraphics.fillRect(0, 0, 32, 16);
        platformGraphics.generateTexture('platform', 32, 16);
        platformGraphics.destroy();

        // Create background layers for parallax
        this.createBackgroundLayers();

        // Create power-up sprite
        const powerUpGraphics = this.add.graphics();
        powerUpGraphics.fillStyle(0x00ffff, 1);
        powerUpGraphics.fillStar(8, 8, 5, 8, 4);
        powerUpGraphics.generateTexture('powerup', 16, 16);
        powerUpGraphics.destroy();
    }

    createBackgroundLayers() {
        // Sky background
        const skyGraphics = this.add.graphics();
        skyGraphics.fillGradientStyle(0x2a1a4a, 0x2a1a4a, 0x4a2a6a, 0x4a2a6a, 1);
        skyGraphics.fillRect(0, 0, 800, 600);
        skyGraphics.generateTexture('bg-sky', 800, 600);
        skyGraphics.destroy();

        // Far mountains
        const mountainsGraphics = this.add.graphics();
        mountainsGraphics.fillStyle(0x3a2a5a, 1);
        for (let i = 0; i < 5; i++) {
            mountainsGraphics.fillTriangle(
                i * 200, 600,
                i * 200 + 100, 400,
                i * 200 + 200, 600
            );
        }
        mountainsGraphics.generateTexture('bg-mountains', 800, 600);
        mountainsGraphics.destroy();

        // Buildings/structures
        const buildingsGraphics = this.add.graphics();
        buildingsGraphics.fillStyle(0x5a3a7a, 1);
        for (let i = 0; i < 8; i++) {
            const height = Phaser.Math.Between(100, 200);
            buildingsGraphics.fillRect(i * 120, 600 - height, 80, height);
        }
        buildingsGraphics.generateTexture('bg-buildings', 800, 600);
        buildingsGraphics.destroy();
    }

    create() {
        this.scene.start('GameScene');
    }
}
