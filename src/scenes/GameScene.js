class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.score = 0;
        this.lives = 3;
        this.bossSpawned = false;
        this.bossSpawnDistance = 2400;
    }

    create() {
        // Set world bounds
        this.physics.world.setBounds(0, 0, 3200, 600);

        // Create parallax backgrounds
        this.createParallaxBackgrounds();

        // Create ground
        this.createLevel();

        // Create player
        this.player = new Player(this, 100, 400);

        // Create enemies
        this.enemies = this.physics.add.group({
            classType: Enemy,
            runChildUpdate: true
        });

        // Create turrets group
        this.turrets = this.physics.add.group({
            classType: Turret,
            runChildUpdate: true
        });

        // Spawn strategic enemy placement (Contra-style)
        this.spawnContraEnemies();

        // Create bullets group
        this.bullets = this.physics.add.group({
            classType: Bullet,
            maxSize: 50,
            runChildUpdate: true
        });

        // Create power-ups group
        this.powerUps = this.physics.add.group({
            classType: PowerUp,
            maxSize: 10
        });

        // Spawn some power-ups
        this.spawnPowerUp(500, 400);
        this.spawnPowerUp(900, 300);
        this.spawnPowerUp(1400, 400);

        // Create boss (but don't activate yet)
        this.boss = new Boss(this, 2800, 400);
        this.boss.setActive(false);
        this.boss.setVisible(false);

        // Camera follows player
        this.cameras.main.setBounds(0, 0, 3200, 600);
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

        // Collisions
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.enemies, this.platforms);
        this.physics.add.collider(this.powerUps, this.platforms);
        this.physics.add.collider(this.boss, this.platforms);
        this.physics.add.overlap(this.bullets, this.enemies, this.bulletHitEnemy, null, this);
        this.physics.add.overlap(this.bullets, this.turrets, this.bulletHitTurret, null, this);
        this.physics.add.overlap(this.bullets, this.boss, this.bulletHitBoss, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.playerHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.turrets, this.playerHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.boss, this.playerHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.powerUps, this.collectPowerUp, null, this);

        // UI
        this.createUI();

        // Input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.shootKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    }

    createParallaxBackgrounds() {
        // Sky - no scroll
        this.add.image(0, 0, 'bg-sky').setOrigin(0, 0).setScrollFactor(0);

        // Mountains - slow scroll (far away)
        for (let i = 0; i < 5; i++) {
            this.add.image(i * 800, 0, 'bg-mountains')
                .setOrigin(0, 0)
                .setScrollFactor(0.2);
        }

        // Buildings - medium scroll (middle ground)
        for (let i = 0; i < 5; i++) {
            this.add.image(i * 800, 0, 'bg-buildings')
                .setOrigin(0, 0)
                .setScrollFactor(0.5);
        }
    }

    createLevel() {
        this.platforms = this.physics.add.staticGroup();

        // Ground - full length
        for (let i = 0; i < 100; i++) {
            this.platforms.create(i * 32, 568, 'ground');
        }

        // Contra-style level design - Section 1 (Start area)
        // Low platforms
        for (let i = 8; i < 12; i++) {
            this.platforms.create(i * 32, 480, 'platform');
        }

        // Section 2 - Multi-tier platforms (vertical combat)
        for (let i = 18; i < 23; i++) {
            this.platforms.create(i * 32, 420, 'platform');
        }
        for (let i = 20; i < 25; i++) {
            this.platforms.create(i * 32, 320, 'platform');
        }

        // Section 3 - Gap with single platform (precision jump)
        for (let i = 30; i < 34; i++) {
            this.platforms.create(i * 32, 380, 'platform');
        }

        // Section 4 - Staircase pattern
        for (let i = 38; i < 42; i++) {
            this.platforms.create(i * 32, 460, 'platform');
        }
        for (let i = 42; i < 46; i++) {
            this.platforms.create(i * 32, 380, 'platform');
        }
        for (let i = 46; i < 50; i++) {
            this.platforms.create(i * 32, 300, 'platform');
        }

        // Section 5 - High platforms (turret positions)
        for (let i = 55; i < 60; i++) {
            this.platforms.create(i * 32, 250, 'platform');
        }

        // Section 6 - Final approach to boss
        for (let i = 65; i < 70; i++) {
            this.platforms.create(i * 32, 400, 'platform');
        }
        for (let i = 72; i < 77; i++) {
            this.platforms.create(i * 32, 320, 'platform');
        }

        // Boss arena platforms
        for (let i = 85; i < 90; i++) {
            this.platforms.create(i * 32, 350, 'platform');
        }
    }

    spawnContraEnemies() {
        // Section 1 - Intro enemies
        this.spawnEnemy(450, 500);
        this.spawnEnemy(550, 500);

        // Section 2 - Platform guards
        this.spawnEnemy(700, 450);
        this.spawnEnemy(800, 340);

        // Turret placements
        this.spawnTurret(640, 404); // On mid platform
        this.spawnTurret(1000, 548); // Ground level

        // Section 3 - Ambush
        this.spawnEnemy(1100, 500);
        this.spawnEnemy(1150, 500);

        // Section 4 - Staircase defenders
        this.spawnEnemy(1300, 444);
        this.spawnTurret(1500, 364); // On platform

        // Section 5 - High ground turrets
        this.spawnTurret(1760, 234); // Elevated turret
        this.spawnTurret(1900, 234); // Elevated turret

        // Section 6 - Final wave before boss
        this.spawnEnemy(2100, 500);
        this.spawnEnemy(2200, 384);
        this.spawnTurret(2300, 304);

        // Power-up strategic placement
        this.spawnPowerUp(650, 400);
        this.spawnPowerUp(1050, 360);
        this.spawnPowerUp(1800, 200);
        this.spawnPowerUp(2250, 280);
    }

    spawnTurret(x, y) {
        const turret = this.turrets.get(x, y);
        if (turret) {
            turret.spawn(x, y);
        }
    }

    createUI() {
        // Fixed UI camera
        this.scoreText = this.add.text(16, 16, 'Score: 0', {
            fontSize: '24px',
            fill: '#fff',
            fontStyle: 'bold'
        }).setScrollFactor(0);

        this.livesText = this.add.text(16, 46, 'Lives: ' + this.lives, {
            fontSize: '24px',
            fill: '#fff',
            fontStyle: 'bold'
        }).setScrollFactor(0);

        this.weaponText = this.add.text(16, 76, 'Weapon: Rifle', {
            fontSize: '20px',
            fill: '#ffff00',
            fontStyle: 'bold'
        }).setScrollFactor(0);
    }

    update(time, delta) {
        // Update player
        if (this.player && this.player.active) {
            this.player.update(this.cursors, this.shootKey, this.jumpKey, this.bullets);
        }

        // Check for boss spawn
        if (!this.bossSpawned && this.player.x > this.bossSpawnDistance) {
            this.spawnBoss();
        }

        // Reduced random enemy spawning for Contra-style (mostly pre-placed enemies)
        if (!this.bossSpawned && Phaser.Math.Between(0, 400) === 1 && this.player.x > 500) {
            const spawnX = this.cameras.main.scrollX + 850;
            this.spawnEnemy(spawnX, 500);
        }
    }

    spawnEnemy(x, y) {
        const enemy = this.enemies.get(x, y);
        if (enemy) {
            enemy.spawn(x, y);
        }
    }

    spawnPowerUp(x, y, type = null) {
        const powerUp = this.powerUps.get(x, y);
        if (powerUp) {
            powerUp.spawn(x, y, type);
        }
    }

    collectPowerUp(player, powerUp) {
        powerUp.collect(player);
    }

    spawnBoss() {
        this.bossSpawned = true;

        // Warning text
        const warningText = this.add.text(400, 300, 'WARNING! BOSS APPROACHING!', {
            fontSize: '32px',
            fill: '#ff0000',
            fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0);

        this.tweens.add({
            targets: warningText,
            alpha: 0,
            scale: 1.5,
            duration: 2000,
            onComplete: () => {
                warningText.destroy();
                this.boss.activate();
            }
        });
    }

    bulletHitBoss(bullet, boss) {
        if (boss.isActive) {
            bullet.setActive(false);
            bullet.setVisible(false);
            bullet.clearTint();
            boss.takeDamage(1);
        }
    }

    bulletHitTurret(bullet, turret) {
        if (turret.active) {
            bullet.setActive(false);
            bullet.setVisible(false);
            bullet.clearTint();
            turret.takeDamage(1);

            if (turret.health <= 0) {
                this.score += 200; // Turrets worth more points
                this.scoreText.setText('Score: ' + this.score);

                // Higher chance to drop power-up from turrets
                if (Phaser.Math.Between(0, 100) < 50) {
                    this.spawnPowerUp(turret.x, turret.y);
                }
            }
        }
    }

    bulletHitEnemy(bullet, enemy) {
        bullet.setActive(false);
        bullet.setVisible(false);
        bullet.clearTint();
        enemy.takeDamage(1);

        if (enemy.health <= 0) {
            this.score += 100;
            this.scoreText.setText('Score: ' + this.score);

            // Chance to drop power-up
            if (Phaser.Math.Between(0, 100) < 30) { // 30% chance
                this.spawnPowerUp(enemy.x, enemy.y);
            }
        }
    }

    playerHitEnemy(player, enemy) {
        if (!player.isInvulnerable) {
            player.takeDamage();
            this.lives = player.lives;
            this.livesText.setText('Lives: ' + this.lives);

            if (this.lives <= 0) {
                this.gameOver();
            }
        }
    }

    gameOver() {
        this.physics.pause();

        const gameOverText = this.add.text(400, 300, 'GAME OVER', {
            fontSize: '64px',
            fill: '#ff0000',
            fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0);

        const restartText = this.add.text(400, 370, 'Press SPACE to Restart', {
            fontSize: '24px',
            fill: '#fff'
        }).setOrigin(0.5).setScrollFactor(0);

        this.input.keyboard.once('keydown-SPACE', () => {
            this.scene.restart();
            this.score = 0;
            this.lives = 3;
        });
    }
}
