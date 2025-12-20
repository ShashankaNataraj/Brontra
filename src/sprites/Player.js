class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'player');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Player properties
        this.setCollideWorldBounds(true);
        this.setBounce(0);
        this.setDrag(500, 0);

        // Player stats
        this.lives = 3;
        this.health = 3;
        this.maxHealth = 3;
        this.isInvulnerable = false;
        this.facingRight = true;

        // Movement - Contra-style
        this.speed = 180;  // Slightly slower for more control
        this.jumpPower = -380;
        this.canJump = true;
        this.isCrouching = false;
        this.isLaying = false; // Laying down (prone position)

        // 8-directional aiming
        this.aimDirection = { x: 1, y: 0 }; // Default: facing right
        this.aimAngle = 0;
        this.isAimingUp = false;
        this.isAimingDown = false;

        // Weapon
        this.weapon = new Weapon(scene, this);
        this.canShoot = true;
        this.shootCooldown = 150; // ms - Faster firing like Contra

        // Animation state
        this.currentState = 'idle';
    }

    update(cursors, shootKey, jumpKey, bulletsGroup) {
        // Reset aim direction
        this.isAimingUp = false;
        this.isAimingDown = false;

        // Laying down (Contra-style prone position)
        if (cursors.down.isDown && this.body.touching.down && cursors.left.isUp && cursors.right.isUp) {
            this.isCrouching = true;
            this.setVelocityX(0);
            this.currentState = 'crouch';
        } else {
            this.isCrouching = false;
        }

        // Horizontal movement (can't move while crouching in classic Contra)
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

        // Jump
        if (jumpKey.isDown && this.body.touching.down && this.canJump && !this.isCrouching) {
            this.setVelocityY(this.jumpPower);
            this.canJump = false;
            this.currentState = 'jump';
        }

        if (jumpKey.isUp) {
            this.canJump = true;
        }

        // Calculate 8-directional aiming based on arrow keys
        this.updateAimDirection(cursors);

        // Shoot with auto-fire (hold button)
        if (shootKey.isDown && this.canShoot) {
            this.shoot(bulletsGroup);
            this.canShoot = false;
            this.scene.time.delayedCall(this.shootCooldown, () => {
                this.canShoot = true;
            });
        }

        // Update sprite flip
        this.setFlipX(!this.facingRight);
    }

    updateAimDirection(cursors) {
        // Calculate aim direction based on 8 directions
        let dirX = 0;
        let dirY = 0;

        // Horizontal direction
        if (cursors.left.isDown) {
            dirX = -1;
        } else if (cursors.right.isDown) {
            dirX = 1;
        } else {
            // If not moving, aim in facing direction
            dirX = this.facingRight ? 1 : -1;
        }

        // Vertical direction
        if (cursors.up.isDown) {
            dirY = -1;
            this.isAimingUp = true;
        } else if (cursors.down.isDown && !this.body.touching.down) {
            // Can aim down while jumping
            dirY = 1;
            this.isAimingDown = true;
        } else if (this.isCrouching) {
            dirY = 0; // Shoot straight while crouching
        }

        // Special case: Aiming straight up
        if (cursors.up.isDown && !cursors.left.isDown && !cursors.right.isDown) {
            dirX = 0;
            dirY = -1;
        }

        // Store aim direction
        this.aimDirection.x = dirX;
        this.aimDirection.y = dirY;

        // Calculate angle for visual feedback (optional)
        this.aimAngle = Math.atan2(dirY, dirX);
    }

    shoot(bulletsGroup) {
        // Normalize direction
        const magnitude = Math.sqrt(
            this.aimDirection.x * this.aimDirection.x +
            this.aimDirection.y * this.aimDirection.y
        );

        let normX = this.aimDirection.x;
        let normY = this.aimDirection.y;

        if (magnitude > 0) {
            normX /= magnitude;
            normY /= magnitude;
        }

        // Calculate spawn position based on aim direction
        let offsetX = 20 * normX;
        let offsetY = 20 * normY;

        // Adjust for crouching
        if (this.isCrouching) {
            offsetY = 10;
            offsetX = this.facingRight ? 20 : -20;
        }

        // Special offsets for straight up
        if (normX === 0 && normY === -1) {
            offsetX = 0;
            offsetY = -20;
        }

        const bullet = bulletsGroup.get(this.x + offsetX, this.y + offsetY);
        if (bullet) {
            bullet.fire(this.x + offsetX, this.y + offsetY, normX, normY);
        }

        this.weapon.playShootEffect(offsetX, offsetY);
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

        // Flash effect
        const flashTween = this.scene.tweens.add({
            targets: this,
            alpha: 0.3,
            duration: 100,
            yoyo: true,
            repeat: 7
        });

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
