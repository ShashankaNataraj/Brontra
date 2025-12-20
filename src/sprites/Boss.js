class Boss extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        // Use boss-sprite if available, otherwise fall back to enemy
        const texture = scene.textures.exists('boss-sprite') ? 'boss-sprite' : 'enemy';
        super(scene, x, y, texture);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Boss properties
        this.maxHealth = 60; // Increased health for Contra-style challenge
        this.health = this.maxHealth;
        this.damage = 2;
        this.speed = 70;
        this.isActive = false;

        // Scale appropriately based on texture
        this.usePlaceholder = (texture !== 'boss-sprite');
        if (this.usePlaceholder) {
            this.setScale(3);
            this.setTint(0xff00ff); // Purple tint for placeholder
        } else {
            this.setScale(1.3); // Boss sprite is already large
        }

        // Attack patterns
        this.attackTimer = 0;
        this.attackCooldown = 2000; // ms
        this.currentPattern = 0;

        // Movement pattern
        this.moveTimer = 0;
        this.moveDirection = 1;

        this.setBounce(0.1);
        this.setCollideWorldBounds(true);

        // Create health bar
        this.createHealthBar();
    }

    createHealthBar() {
        // Background bar
        this.healthBarBg = this.scene.add.rectangle(
            400, 30, 400, 20, 0x660000
        ).setOrigin(0.5).setScrollFactor(0);

        // Health bar
        this.healthBar = this.scene.add.rectangle(
            400, 30, 400, 20, 0xff0000
        ).setOrigin(0.5).setScrollFactor(0);

        // Boss name
        this.bossNameText = this.scene.add.text(400, 55, 'BOSS', {
            fontSize: '20px',
            fill: '#ff00ff',
            fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0);

        this.hideHealthBar();
    }

    showHealthBar() {
        this.healthBarBg.setVisible(true);
        this.healthBar.setVisible(true);
        this.bossNameText.setVisible(true);
    }

    hideHealthBar() {
        this.healthBarBg.setVisible(false);
        this.healthBar.setVisible(false);
        this.bossNameText.setVisible(false);
    }

    updateHealthBar() {
        const healthPercent = this.health / this.maxHealth;
        this.healthBar.width = 400 * healthPercent;
    }

    activate() {
        this.isActive = true;
        this.setActive(true);
        this.setVisible(true);
        this.showHealthBar();

        // Flash effect on activation
        this.scene.tweens.add({
            targets: this,
            alpha: 0.5,
            duration: 200,
            yoyo: true,
            repeat: 3
        });
    }

    update(time, delta) {
        if (!this.isActive || !this.active) return;

        const player = this.scene.player;
        if (!player || !player.active) return;

        // Movement pattern - horizontal back and forth
        this.moveTimer += delta;
        if (this.moveTimer > 1500) {
            this.moveDirection *= -1;
            this.moveTimer = 0;
        }

        this.setVelocityX(this.speed * this.moveDirection);
        this.setFlipX(this.moveDirection < 0);

        // Random jump
        if (this.body.touching.down && Phaser.Math.Between(0, 100) < 2) {
            this.setVelocityY(-350);
        }

        // Attack patterns
        this.attackTimer += delta;
        if (this.attackTimer > this.attackCooldown) {
            this.attack();
            this.attackTimer = 0;
        }
    }

    attack() {
        const player = this.scene.player;
        if (!player) return;

        // Cycle through attack patterns
        this.currentPattern = (this.currentPattern + 1) % 3;

        switch(this.currentPattern) {
            case 0:
                this.rapidFire();
                break;
            case 1:
                this.spreadShot();
                break;
            case 2:
                this.chargeAttack();
                break;
        }
    }

    rapidFire() {
        // Fire 5 bullets in quick succession
        for (let i = 0; i < 5; i++) {
            this.scene.time.delayedCall(i * 100, () => {
                this.fireBullet(0);
            });
        }
    }

    spreadShot() {
        // Fire bullets in a spread pattern
        const angles = [-30, -15, 0, 15, 30];
        angles.forEach(angle => {
            this.fireBullet(angle);
        });
    }

    chargeAttack() {
        // Flash red and charge toward player
        this.setTint(0xff0000);

        const player = this.scene.player;
        const direction = player.x > this.x ? 1 : -1;

        this.setVelocityX(direction * 300);

        this.scene.time.delayedCall(800, () => {
            this.setVelocityX(this.speed * this.moveDirection);
            if (this.usePlaceholder) {
                this.setTint(0xff00ff);
            } else {
                this.clearTint();
            }
        });
    }

    fireBullet(angleOffset = 0) {
        const bullet = this.scene.bullets.get(this.x, this.y);
        if (bullet) {
            const player = this.scene.player;
            const angle = Phaser.Math.Angle.Between(
                this.x, this.y,
                player.x, player.y
            ) + (angleOffset * Math.PI / 180);

            bullet.setPosition(this.x, this.y);
            bullet.setActive(true);
            bullet.setVisible(true);
            bullet.setVelocity(
                Math.cos(angle) * 250,
                Math.sin(angle) * 250
            );
            bullet.setTint(0xff00ff); // Purple bullets for boss
            bullet.rotation = angle;
            bullet.bornTime = Date.now();
        }
    }

    takeDamage(amount) {
        this.health -= amount;
        this.updateHealthBar();

        // Flash effect
        this.setTint(0xffffff);
        this.scene.time.delayedCall(100, () => {
            if (this.usePlaceholder) {
                this.setTint(0xff00ff);
            } else {
                this.clearTint();
            }
        });

        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        this.isActive = false;
        this.hideHealthBar();

        // Big explosion effect
        for (let i = 0; i < 30; i++) {
            this.scene.time.delayedCall(i * 50, () => {
                const x = this.x + Phaser.Math.Between(-50, 50);
                const y = this.y + Phaser.Math.Between(-50, 50);

                const explosion = this.scene.add.circle(x, y, 15, 0xff00ff);
                this.scene.tweens.add({
                    targets: explosion,
                    scale: 2,
                    alpha: 0,
                    duration: 500,
                    onComplete: () => explosion.destroy()
                });
            });
        }

        // Award big points
        this.scene.score += 5000;
        this.scene.scoreText.setText('Score: ' + this.scene.score);

        // Victory text
        const victoryText = this.scene.add.text(400, 300, 'BOSS DEFEATED!', {
            fontSize: '48px',
            fill: '#00ff00',
            fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0);

        this.scene.tweens.add({
            targets: victoryText,
            scale: 1.2,
            duration: 500,
            yoyo: true,
            repeat: 3,
            onComplete: () => victoryText.destroy()
        });

        // Destroy boss
        this.scene.time.delayedCall(2000, () => {
            this.setActive(false);
            this.setVisible(false);
        });
    }

    preUpdate(time, delta) {
        super.preUpdate(time, delta);
        this.update(time, delta);
    }
}
