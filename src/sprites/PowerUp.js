/* global Phaser */
'use strict';

/** Collectible power-up item with floating animation. */
class PowerUp extends Phaser.Physics.Arcade.Sprite {
    /**
     * @param {Phaser.Scene} scene
     * @param {number}       x
     * @param {number}       y
     * @param {string}       type  Key of PowerUp.TYPES
     */
    constructor(scene, x, y, type) {
        const cfg = PowerUp.TYPES[type] || PowerUp.TYPES.HEALTH;
        super(scene, x, y, cfg.key);

        this.puType = type;
        this.cfg    = cfg;

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.body.allowGravity = false;
        this.body.immovable    = true;
        this.setDepth(10);

        // Gentle float
        scene.tweens.add({
            targets:  this,
            y:        y - 10,
            duration: 900,
            yoyo:     true,
            repeat:   -1,
            ease:     'Sine.easeInOut'
        });

        // Slow spin
        scene.tweens.add({
            targets:  this,
            angle:    360,
            duration: 3500,
            repeat:   -1
        });
    }

    /** Apply effect to player and remove this item from the world. */
    collect(player) {
        this.cfg.apply(player);
        player.scene.addScore(50);
        this.scene.cameras.main.flash(120, 255, 255, 255);
        this.destroy();
    }
}

PowerUp.TYPES = {
    SPREAD: {
        key: 'pu_spread',
        label: 'SPREAD GUN',
        apply: (p) => p.weapon.setType('SPREAD')
    },
    LASER: {
        key: 'pu_laser',
        label: 'LASER',
        apply: (p) => p.weapon.setType('LASER')
    },
    ROCKET: {
        key: 'pu_rocket',
        label: 'ROCKET',
        apply: (p) => p.weapon.setType('ROCKET')
    },
    MACHINE: {
        key: 'pu_machine',
        label: 'MACHINE GUN',
        apply: (p) => p.weapon.setType('MACHINE')
    },
    HEALTH: {
        key: 'pu_health',
        label: 'HEALTH UP',
        apply: (p) => { p.hp = Math.min(p.maxHp, p.hp + 2); }
    },
    SPEED: {
        key: 'pu_speed',
        label: 'SPEED UP',
        apply: (p) => {
            p.speedBoost = 1.6;
            p.scene.time.delayedCall(8000, () => { p.speedBoost = 1.0; });
        }
    }
};
