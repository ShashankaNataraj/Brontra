/* global Phaser */
'use strict';

/**
 * Stationary turret enemy.
 * The base sprite holds the physics body; the barrel image rotates
 * independently to track the player.
 */
class Turret extends Phaser.Physics.Arcade.Sprite {
    /**
     * @param {Phaser.Scene}                scene
     * @param {number}                      x
     * @param {number}                      y
     * @param {Phaser.Physics.Arcade.Group} bulletsGroup
     */
    constructor(scene, x, y, bulletsGroup) {
        super(scene, x, y, 'turret_base');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.body.allowGravity = false;
        this.body.immovable    = true;
        this.setDepth(16);

        // Rotatable barrel – visual only, no physics
        this.barrel = scene.add.image(x, y - 6, 'turret_barrel');
        this.barrel.setOrigin(0.28, 0.5); // pivot near mount end
        this.barrel.setDepth(17);

        this.maxHp     = 5;
        this.hp        = 5;
        this.shootRate = 1600;
        this.lastShot  = 0;
        this.scoreValue = 200;
        this.alive     = true;
        this.bullets   = bulletsGroup;
    }

    /**
     * AI tick.
     * @param {Player} player
     * @param {number} time
     */
    update(player, time) {
        if (!this.alive || !player || !player.alive) return;

        const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);

        // Rotate barrel toward player
        const angle = Phaser.Math.Angle.Between(this.x, this.y - 6, player.x, player.y);
        this.barrel.setRotation(angle);

        if (dist < 520 && time - this.lastShot > this.shootRate) {
            this.lastShot = time;
            this._shoot(player, angle);
        }
    }

    _shoot(player, angle) {
        const spawnDist = 22;
        const sx = this.x + Math.cos(angle) * spawnDist;
        const sy = (this.y - 6) + Math.sin(angle) * spawnDist;

        const bullet = this.bullets.get(sx, sy);
        if (!bullet) return;

        const speed = 330;
        bullet.fire(sx, sy,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            1, 0xff6600
        );
    }

    takeDamage(amount, bulletX) {
        if (!this.alive) return;

        this.hp -= (amount || 1);

        this.setTint(0xffffff);
        this.barrel.setTint(0xffffff);
        this.scene.time.delayedCall(100, () => {
            if (this.alive) { this.clearTint(); this.barrel.clearTint(); }
        });

        if (this.hp <= 0) this._die();
    }

    _die() {
        this.alive = false;
        this.scene.createExplosion(this.x, this.y, 'medium');
        this.scene.addScore(this.scoreValue);
        this.barrel.destroy();
        this.destroy();
    }
}
