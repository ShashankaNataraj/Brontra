/* global Phaser */
'use strict';

/**
 * Poolable bullet sprite used by player, enemies, turrets, and boss.
 * Created and managed by Phaser physics groups (classType pattern).
 */
class Bullet extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'bullet');
        this.born   = 0;
        this.damage = 1;
    }

    /**
     * Activate this bullet from the pool with the given parameters.
     * @param {number} x      Spawn x
     * @param {number} y      Spawn y
     * @param {number} vx     Horizontal velocity
     * @param {number} vy     Vertical velocity
     * @param {number} damage Damage dealt on hit
     * @param {number} tint   0xRRGGBB colour tint
     */
    fire(x, y, vx, vy, damage, tint) {
        this.setActive(true).setVisible(true);
        this.body.reset(x, y);
        this.body.allowGravity = false;
        this.setVelocity(vx, vy);
        this.damage = damage || 1;
        this.clearTint();
        this.setTint(tint || 0xffff44);
        this.born = 0;
    }

    /** Return bullet to pool. */
    kill() {
        this.setActive(false).setVisible(false);
        this.body.stop();
    }
}
