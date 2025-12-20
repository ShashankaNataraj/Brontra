class Turret extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'turret');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setActive(false);
        this.setVisible(false);

        // Turret properties
        this.health = 5;
        this.maxHealth = 5;
        this.damage = 1;
        this.detectionRange = 500;
        this.shootRange = 450;

        // AI state
        this.state = 'idle';
        this.target = null;
        this.shootTimer = 0;
        this.shootCooldown = 1500; // ms between shots

        // Turret is stationary
        this.setImmovable(true);
        this.body.allowGravity = false;

        // Barrel rotation
        this.barrelAngle = 0;
    }

    spawn(x, y) {
        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);
        this.health = this.maxHealth;
        this.state = 'idle';
        this.shootTimer = 0;
    }

    update(time, delta) {
        if (!this.active) return;

        // Remove if too far behind camera
        if (this.x < this.scene.cameras.main.scrollX - 150) {
            this.setActive(false);
            this.setVisible(false);
            return;
        }

        const player = this.scene.player;
        if (!player || !player.active) return;

        const distanceToPlayer = Phaser.Math.Distance.Between(
            this.x, this.y,
            player.x, player.y
        );

        // Detection and shooting
        if (distanceToPlayer < this.detectionRange) {
            this.state = 'alert';

            // Calculate angle to player
            this.barrelAngle = Phaser.Math.Angle.Between(
                this.x, this.y,
                player.x, player.y
            );

            // Shoot at player
            if (distanceToPlayer < this.shootRange) {
                this.shootTimer += delta;
                if (this.shootTimer >= this.shootCooldown) {
                    this.shoot();
                    this.shootTimer = 0;
                }
            }
        } else {
            this.state = 'idle';
            this.shootTimer = 0;
        }

        // Visual feedback - tilt toward player
        const angleToPlayer = Phaser.Math.Angle.Between(
            this.x, this.y,
            player.x, player.y
        );
        // Manual lerp: current + (target - current) * amount
        this.rotation = this.rotation + (angleToPlayer - this.rotation) * 0.05;
    }

    shoot() {
        const player = this.scene.player;
        if (!player) return;

        // Calculate direction to player
        const dirX = player.x - this.x;
        const dirY = player.y - this.y;
        const magnitude = Math.sqrt(dirX * dirX + dirY * dirY);

        const normX = dirX / magnitude;
        const normY = dirY / magnitude;

        // Spawn bullet
        const bullet = this.scene.bullets.get(this.x, this.y);
        if (bullet) {
            bullet.setPosition(this.x + normX * 20, this.y + normY * 20);
            bullet.setActive(true);
            bullet.setVisible(true);
            bullet.setVelocity(normX * 300, normY * 300);
            bullet.setTint(0xff8800); // Orange bullets for turrets
            bullet.rotation = Math.atan2(normY, normX);
            bullet.bornTime = Date.now();
        }

        // Muzzle flash
        const flash = this.scene.add.circle(
            this.x + normX * 25,
            this.y + normY * 25,
            6,
            0xff8800,
            0.9
        );

        this.scene.tweens.add({
            targets: flash,
            alpha: 0,
            scale: 2,
            duration: 100,
            onComplete: () => flash.destroy()
        });

        // Recoil effect
        this.scene.tweens.add({
            targets: this,
            x: this.x - normX * 5,
            y: this.y - normY * 5,
            duration: 50,
            yoyo: true
        });
    }

    takeDamage(amount) {
        this.health -= amount;

        // Flash red when hit
        this.setTint(0xff0000);
        this.scene.time.delayedCall(100, () => {
            this.clearTint();
        });

        // Shake effect
        this.scene.tweens.add({
            targets: this,
            x: this.x + Phaser.Math.Between(-3, 3),
            y: this.y + Phaser.Math.Between(-3, 3),
            duration: 50,
            yoyo: true,
            repeat: 2
        });

        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        // Explosion effect
        for (let i = 0; i < 12; i++) {
            const particle = this.scene.add.rectangle(
                this.x, this.y, 6, 6,
                Phaser.Math.Between(0, 1) ? 0xff8800 : 0xff0000
            );

            const angle = (Math.PI * 2 * i) / 12;
            const speed = Phaser.Math.Between(80, 150);

            this.scene.tweens.add({
                targets: particle,
                x: this.x + Math.cos(angle) * 60,
                y: this.y + Math.sin(angle) * 60,
                alpha: 0,
                angle: Phaser.Math.Between(0, 360),
                duration: 600,
                ease: 'Cubic.easeOut',
                onComplete: () => particle.destroy()
            });
        }

        // Spawn fragments
        for (let i = 0; i < 4; i++) {
            const fragment = this.scene.add.rectangle(
                this.x, this.y,
                Phaser.Math.Between(4, 8),
                Phaser.Math.Between(4, 8),
                0x666666
            );

            this.scene.tweens.add({
                targets: fragment,
                x: this.x + Phaser.Math.Between(-40, 40),
                y: this.y + Phaser.Math.Between(20, 60),
                angle: Phaser.Math.Between(0, 360),
                alpha: 0,
                duration: 800,
                ease: 'Cubic.easeOut',
                onComplete: () => fragment.destroy()
            });
        }

        this.setActive(false);
        this.setVisible(false);
    }

    preUpdate(time, delta) {
        super.preUpdate(time, delta);
        this.update(time, delta);
    }
}
