/* global Phaser, Bullet */
'use strict';

/** Weapon definitions and per-owner bullet firing logic. */
class Weapon {
    /**
     * @param {Phaser.Scene}                   scene
     * @param {Phaser.Physics.Arcade.Group}    bulletsGroup  Shared bullet pool
     */
    constructor(scene, bulletsGroup) {
        this.scene   = scene;
        this.bullets = bulletsGroup;

        this.TYPES = {
            RIFLE:   { label: 'RIFLE',       color: 0xffff44, speed: 700,  damage: 1, rate: 150, spread: 0,  count: 1 },
            SPREAD:  { label: 'SPREAD GUN',  color: 0xff8800, speed: 500,  damage: 1, rate: 280, spread: 22, count: 3 },
            LASER:   { label: 'LASER',       color: 0x00ffff, speed: 1000, damage: 2, rate: 75,  spread: 0,  count: 1 },
            ROCKET:  { label: 'ROCKET',      color: 0xff2200, speed: 380,  damage: 5, rate: 700, spread: 0,  count: 1 },
            MACHINE: { label: 'MACHINE GUN', color: 0xff44ff, speed: 720,  damage: 1, rate: 70,  spread: 8,  count: 2 }
        };

        this.currentType = 'RIFLE';
        this.lastFired   = 0;
    }

    setType(type) {
        if (this.TYPES[type]) {
            this.currentType = type;
            this.lastFired   = 0; // allow instant first shot after pickup
        }
    }

    getLabel() { return this.TYPES[this.currentType].label; }

    /**
     * Attempt to fire a bullet from position (x, y) in direction (dirX, dirY).
     * @param {number} x
     * @param {number} y
     * @param {number} dirX  Normalised X component
     * @param {number} dirY  Normalised Y component
     * @param {number} now   scene.time.now
     * @returns {boolean}    Whether a bullet was fired
     */
    fire(x, y, dirX, dirY, now) {
        const cfg = this.TYPES[this.currentType];
        if (now - this.lastFired < cfg.rate) return false;
        this.lastFired = now;

        // Avoid sqrt for the common zero-vector guard
        if (dirX === 0 && dirY === 0) return false;
        const len = Math.sqrt(dirX * dirX + dirY * dirY);
        dirX /= len;
        dirY /= len;

        const baseAngle = Math.atan2(dirY, dirX);

        for (let i = 0; i < cfg.count; i++) {
            const bullet = this.bullets.get(x, y);
            if (!bullet) continue;

            let angle = baseAngle;
            if (cfg.count > 1) {
                const halfSpread = Phaser.Math.DegToRad(cfg.spread);
                angle = baseAngle + halfSpread * (i - (cfg.count - 1) / 2);
            }

            bullet.fire(x, y,
                Math.cos(angle) * cfg.speed,
                Math.sin(angle) * cfg.speed,
                cfg.damage, cfg.color);
        }

        this._muzzleFlash(x, y);
        return true;
    }

    _muzzleFlash(x, y) {
        const flash = this.scene.add.graphics();
        flash.fillStyle(0xffffff, 1);
        flash.fillCircle(0, 0, 5);
        flash.setPosition(x, y);
        flash.setDepth(50);
        this.scene.tweens.add({
            targets: flash,
            alpha: 0, scaleX: 2.5, scaleY: 2.5,
            duration: 70,
            onComplete: () => flash.destroy()
        });
    }
}
