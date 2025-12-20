class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'enemy');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setActive(false);
        this.setVisible(false);

        // Enemy properties
        this.health = 3;
        this.maxHealth = 3;
        this.speed = 80;
        this.damage = 1;
        this.attackRange = 300;
        this.detectionRange = 400;

        // AI state
        this.state = 'patrol';
        this.patrolDirection = -1; // -1 for left, 1 for right
        this.target = null;

        this.setBounce(0.1);
        this.setCollideWorldBounds(false);
    }

    spawn(x, y) {
        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);
        this.health = this.maxHealth;
        this.state = 'patrol';
    }

    update() {
        if (!this.active) return;

        // Remove if too far from camera
        if (this.x < this.scene.cameras.main.scrollX - 100) {
            this.setActive(false);
            this.setVisible(false);
            return;
        }

        // Simple AI
        const player = this.scene.player;
        if (!player || !player.active) return;

        const distanceToPlayer = Phaser.Math.Distance.Between(
            this.x, this.y,
            player.x, player.y
        );

        if (distanceToPlayer < this.detectionRange) {
            this.state = 'chase';

            // Move toward player
            if (player.x < this.x) {
                this.setVelocityX(-this.speed);
                this.setFlipX(true);
            } else {
                this.setVelocityX(this.speed);
                this.setFlipX(false);
            }
        } else {
            this.state = 'patrol';
            this.setVelocityX(this.speed * this.patrolDirection);
        }

        // Turn around if hitting wall or edge
        if (this.body.blocked.left || this.body.blocked.right) {
            this.patrolDirection *= -1;
        }
    }

    takeDamage(amount) {
        this.health -= amount;

        // Flash red when hit
        this.setTint(0xff0000);
        this.scene.time.delayedCall(100, () => {
            this.clearTint();
        });

        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        // Death animation - simple explosion effect
        const particles = [];
        for (let i = 0; i < 8; i++) {
            const particle = this.scene.add.rectangle(
                this.x, this.y, 4, 4, 0xff0000
            );
            particles.push(particle);

            const angle = (Math.PI * 2 * i) / 8;
            const speed = 100;

            this.scene.tweens.add({
                targets: particle,
                x: this.x + Math.cos(angle) * 50,
                y: this.y + Math.sin(angle) * 50,
                alpha: 0,
                duration: 500,
                onComplete: () => particle.destroy()
            });
        }

        this.setActive(false);
        this.setVisible(false);
    }

    preUpdate(time, delta) {
        super.preUpdate(time, delta);
        this.update();
    }
}
