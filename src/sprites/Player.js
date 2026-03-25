/* global Phaser, Weapon */
'use strict';

/** Player character with 8-directional aiming and weapon system. */
class Player extends Phaser.Physics.Arcade.Sprite {
    /**
     * @param {Phaser.Scene}                scene
     * @param {number}                      x
     * @param {number}                      y
     * @param {Phaser.Physics.Arcade.Group} bulletsGroup
     */
    constructor(scene, x, y, bulletsGroup) {
        super(scene, x, y, 'player');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Hitbox (slightly smaller than sprite)
        this.body.setSize(18, 36);
        this.body.setOffset(7, 4);
        this.setCollideWorldBounds(true);
        this.setDepth(20);

        // Movement stats
        this.speed       = 185;
        this.jumpVel     = -650;
        this.speedBoost  = 1.0;
        this.facingRight = true;
        this.crouching   = false;

        // Health / lives
        this.maxHp = 3;
        this.hp    = 3;

        // State flags
        this.alive          = true;
        this.invincible     = false;
        this.invincibleTimer = 0;
        this.INVINCIBLE_MS  = 1800;

        this.weapon     = new Weapon(scene, bulletsGroup);
        this._blinkTween = null;
    }

    /**
     * Called every frame from GameScene.
     * @param {Phaser.Types.Input.Keyboard.CursorKeys} cursors
     * @param {Phaser.Input.Keyboard.Key}              fireKey
     * @param {number}                                 time
     * @param {number}                                 delta
     */
    update(cursors, fireKey, time, delta) {
        if (!this.alive) return;

        // ----- Invincibility frames -----
        if (this.invincible) {
            this.invincibleTimer += delta;
            if (this.invincibleTimer >= this.INVINCIBLE_MS) {
                this.invincible      = false;
                this.invincibleTimer = 0;
                this.clearTint();
                this.setAlpha(1);
                if (this._blinkTween) { this._blinkTween.stop(); this._blinkTween = null; }
            }
        }

        const onGround = this.body.blocked.down;

        // ----- Crouching -----
        this.crouching = (cursors.down.isDown && onGround);
        if (this.crouching) {
            this.body.setSize(18, 22);
            this.body.setOffset(7, 18);
        } else {
            this.body.setSize(18, 36);
            this.body.setOffset(7, 4);
        }

        // ----- Horizontal movement -----
        if (!this.crouching) {
            if (cursors.left.isDown) {
                this.setVelocityX(-this.speed * this.speedBoost);
                this.facingRight = false;
                this.setFlipX(true);
            } else if (cursors.right.isDown) {
                this.setVelocityX(this.speed * this.speedBoost);
                this.facingRight = true;
                this.setFlipX(false);
            } else {
                this.setVelocityX(0);
            }
        } else {
            this.setVelocityX(0);
        }

        // ----- Jump -----
        if (cursors.up.isDown && onGround && !this.crouching) {
            this.setVelocityY(this.jumpVel);
        }

        // ----- Shoot -----
        if (fireKey.isDown) {
            const dir  = this._aimDir(cursors);
            const gunX = this.x + (this.facingRight ? 14 : -14);
            const gunY = this.y - 2 + (dir.y * 6);
            this.weapon.fire(gunX, gunY, dir.x, dir.y, time);
        }
    }

    /** Compute normalised aim direction from cursor state. */
    _aimDir(cursors) {
        const left    = cursors.left.isDown;
        const right   = cursors.right.isDown;
        const up      = cursors.up.isDown;
        const down    = cursors.down.isDown;
        const inAir   = !this.body.blocked.down;

        let dx = this.facingRight ? 1 : -1;
        let dy = 0;

        if (right)      dx =  1;
        else if (left)  dx = -1;

        if (up)              dy = -1;
        else if (down && inAir) dy = 1;

        // Straight up: only when no horizontal key pressed
        if (up && !left && !right) dx = 0;

        const len = Math.sqrt(dx * dx + dy * dy);
        return len > 0 ? { x: dx / len, y: dy / len } : { x: this.facingRight ? 1 : -1, y: 0 };
    }

    /**
     * Reduce HP and trigger invincibility / death.
     * @param {number} amount  Damage points (default 1)
     */
    takeDamage(amount) {
        if (this.invincible || !this.alive) return;

        this.hp -= (amount || 1);
        this.invincible      = true;
        this.invincibleTimer = 0;

        this.setTint(0xff2200);
        this.scene.cameras.main.shake(180, 0.012);

        this.scene.time.delayedCall(220, () => {
            if (!this.alive) return;
            this.clearTint();
            this._blinkTween = this.scene.tweens.add({
                targets: this, alpha: 0, duration: 90, yoyo: true, repeat: -1
            });
        });

        if (this.hp <= 0) this._die();
    }

    _die() {
        this.alive = false;
        this.setActive(false).setVisible(false);
        this.setVelocity(0, 0);
        this.scene.onPlayerDeath();
    }

    /**
     * Restore the player to full health at (x, y).
     * @param {number} x
     * @param {number} y
     */
    respawn(x, y) {
        this.setPosition(x, y);
        this.setActive(true).setVisible(true);
        this.setVelocity(0, 0);
        this.hp          = this.maxHp;
        this.alive       = true;
        this.invincible  = false;
        this.invincibleTimer = 0;
        this.speedBoost  = 1.0;
        this.crouching   = false;
        this.facingRight = true;
        this.setFlipX(false);
        this.clearTint();
        this.setAlpha(1);
        this.weapon.setType('RIFLE');
        if (this._blinkTween) { this._blinkTween.stop(); this._blinkTween = null; }
    }
}
