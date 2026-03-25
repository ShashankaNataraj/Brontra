/* global Phaser */
'use strict';

/** Soldier enemy with patrol/chase AI and basic shooting. */
class Enemy extends Phaser.Physics.Arcade.Sprite {
    /**
     * @param {Phaser.Scene}                scene
     * @param {number}                      x
     * @param {number}                      y
     * @param {Phaser.Physics.Arcade.Group} bulletsGroup
     * @param {object}                      [cfg]  Override defaults
     */
    constructor(scene, x, y, bulletsGroup, cfg) {
        super(scene, x, y, 'enemy');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.body.setSize(18, 36);
        this.body.setOffset(7, 4);
        this.setCollideWorldBounds(true);
        this.setDepth(18);

        const c = cfg || {};
        this.maxHp         = c.hp         || 3;
        this.hp            = this.maxHp;
        this.moveSpeed     = c.speed      || 75;
        this.detectRange   = c.detect     || 320;
        this.shootRange    = c.shootRange || 380;
        this.shootRate     = c.shootRate  || 2200;
        this.bulletSpeed   = c.bSpeed     || 270;
        this.bulletDamage  = c.bDamage    || 1;
        this.scoreValue    = c.score      || 100;
        this.patrolRadius  = c.patrol     || 120;

        this.startX      = x;
        this.patrolDir   = 1;
        this.patrolTimer = 0;
        this.lastShot    = 0;
        this.alive       = true;
        this.bullets     = bulletsGroup;
    }

    /**
     * AI tick – called from GameScene.update().
     * @param {Player} player
     * @param {number} time
     * @param {number} delta
     */
    update(player, time, delta) {
        if (!this.alive || !this.active || !player || !player.alive) return;

        const dx   = player.x - this.x;
        const dist = Math.abs(dx);

        if (dist < this.detectRange) {
            this._chase(dx);
        } else {
            this._patrol(delta);
        }

        // Shoot when close enough and roughly on the same height
        if (dist < this.shootRange && Math.abs(player.y - this.y) < 80) {
            if (time - this.lastShot > this.shootRate) {
                this.lastShot = time;
                this._shoot(player);
            }
        }
    }

    _chase(dx) {
        if (dx > 0) {
            this.setVelocityX(this.moveSpeed);
            this.setFlipX(false);
        } else {
            this.setVelocityX(-this.moveSpeed);
            this.setFlipX(true);
        }
    }

    _patrol(delta) {
        this.setVelocityX(this.moveSpeed * this.patrolDir);
        this.setFlipX(this.patrolDir < 0);
        this.patrolTimer += delta;

        const pastEdge = Math.abs(this.x - this.startX) > this.patrolRadius;
        if (this.patrolTimer > 2200 || pastEdge) {
            this.patrolDir  *= -1;
            this.patrolTimer = 0;
        }
    }

    _shoot(player) {
        const bullet = this.bullets.get(this.x, this.y - 6);
        if (!bullet) return;

        const angle = Math.atan2(player.y - this.y, player.x - this.x);
        bullet.fire(
            this.x, this.y - 6,
            Math.cos(angle) * this.bulletSpeed,
            Math.sin(angle) * this.bulletSpeed,
            this.bulletDamage, 0xff4422
        );
    }

    /**
     * @param {number} amount    Damage points
     * @param {number} bulletX   Source x, used for knockback direction
     */
    takeDamage(amount, bulletX) {
        if (!this.alive) return;

        this.hp -= (amount || 1);

        // Brief white flash
        this.setTint(0xffffff);
        this.scene.time.delayedCall(80, () => { if (this.alive) this.clearTint(); });

        // Knockback
        const kbDir = (bulletX !== undefined && bulletX < this.x) ? 1 : -1;
        this.setVelocityX(kbDir * 120);

        if (this.hp <= 0) this._die();
    }

    _die() {
        this.alive = false;
        this.scene.createExplosion(this.x, this.y, 'small');
        this.scene.addScore(this.scoreValue);
        this.destroy();
    }
}
