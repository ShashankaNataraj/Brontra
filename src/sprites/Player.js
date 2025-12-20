class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'player');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Player properties
        this.setCollideWorldBounds(true);
        this.setBounce(0.1);
        this.setDrag(400, 0);

        // Player stats
        this.lives = 3;
        this.health = 3;
        this.maxHealth = 3;
        this.isInvulnerable = false;
        this.facingRight = true;

        // Movement
        this.speed = 200;
        this.jumpPower = -400;
        this.canJump = true;
        this.isCrouching = false;

        // Weapon
        this.weapon = new Weapon(scene, this);
        this.canShoot = true;
        this.shootCooldown = 200; // ms

        // Animation state
        this.currentState = 'idle';
    }

    update(cursors, shootKey, jumpKey, bulletsGroup) {
        // Horizontal movement
        if (!this.isCrouching) {
            if (cursors.left.isDown) {
                this.setVelocityX(-this.speed);
                this.facingRight = false;
                this.currentState = 'run';
            } else if (cursors.right.isDown) {
                this.setVelocityX(this.speed);
                this.facingRight = true;
                this.currentState = 'run';
            } else {
                this.setVelocityX(0);
                this.currentState = 'idle';
            }
        }

        // Crouch
        if (cursors.down.isDown && this.body.touching.down) {
            this.isCrouching = true;
            this.setVelocityX(0);
            this.currentState = 'crouch';
        } else {
            this.isCrouching = false;
        }

        // Jump
        if (jumpKey.isDown && this.body.touching.down && this.canJump && !this.isCrouching) {
            this.setVelocityY(this.jumpPower);
            this.canJump = false;
            this.currentState = 'jump';
        }

        if (jumpKey.isUp) {
            this.canJump = true;
        }

        // Shoot
        if (shootKey.isDown && this.canShoot) {
            this.shoot(bulletsGroup);
            this.canShoot = false;
            this.scene.time.delayedCall(this.shootCooldown, () => {
                this.canShoot = true;
            });
        }

        // Update sprite flip
        if (!this.facingRight) {
            this.setFlipX(true);
        } else {
            this.setFlipX(false);
        }
    }

    shoot(bulletsGroup) {
        const offsetX = this.facingRight ? 20 : -20;
        const offsetY = this.isCrouching ? 10 : 0;

        const bullet = bulletsGroup.get(this.x + offsetX, this.y + offsetY);
        if (bullet) {
            bullet.fire(this.x + offsetX, this.y + offsetY, this.facingRight);
        }

        this.weapon.playShootEffect();
    }

    takeDamage() {
        if (this.isInvulnerable) return;

        this.health--;

        if (this.health <= 0) {
            this.health = this.maxHealth;
            this.lives--;
        }

        // Invulnerability frames
        this.isInvulnerable = true;
        this.setAlpha(0.5);

        // Knockback
        const knockbackX = this.facingRight ? -150 : 150;
        this.setVelocity(knockbackX, -200);

        this.scene.time.delayedCall(1500, () => {
            this.isInvulnerable = false;
            this.setAlpha(1);
        });
    }

    destroy() {
        if (this.weapon) {
            this.weapon.destroy();
        }
        super.destroy();
    }
}
