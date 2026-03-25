/* global Phaser */
'use strict';

/**
 * End-level boss with three escalating attack phases.
 *
 * Phase 1 (HP 100 → 67): slow aimed shots
 * Phase 2 (HP  67 → 34): spread bursts + faster movement
 * Phase 3 (HP  34 →  0): rapid fire + charge dash
 */
class Boss extends Phaser.Physics.Arcade.Sprite {
    /**
     * @param {Phaser.Scene}                scene
     * @param {number}                      x
     * @param {number}                      y
     * @param {Phaser.Physics.Arcade.Group} bulletsGroup
     */
    constructor(scene, x, y, bulletsGroup) {
        super(scene, x, y, 'boss');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.body.setSize(80, 72);
        this.body.setOffset(14, 6);
        this.setCollideWorldBounds(true);
        this.setDepth(22);

        this.maxHp    = 100;
        this.hp       = 100;
        this.alive    = false; // inactive until spawned
        this.bullets  = bulletsGroup;
        this.scoreValue = 2000;

        // Timers
        this.lastShot   = 0;
        this.lastMove   = 0;
        this.chargeTime = 0;
        this.charging   = false;
        this.moveDir    = -1; // start by moving left (toward player)

        // Phase thresholds
        this.PHASE2_HP = 67;
        this.PHASE3_HP = 34;

        // Shoot rates per phase (ms)
        this.SHOOT_RATES = [2000, 1400, 900];

        // HP bar (displayed above boss)
        this._hpBarBg  = scene.add.graphics().setDepth(30);
        this._hpBarFill = scene.add.graphics().setDepth(31);

        this.setActive(false).setVisible(false);
        this._hpBarBg.setVisible(false);
        this._hpBarFill.setVisible(false);
    }

    get phase() {
        if (this.hp > this.PHASE2_HP) return 1;
        if (this.hp > this.PHASE3_HP) return 2;
        return 3;
    }

    /** Activate boss at its current position. */
    spawn() {
        this.alive = true;
        this.setActive(true).setVisible(true);
        this._hpBarBg.setVisible(true);
        this._hpBarFill.setVisible(true);
        this.body.allowGravity = true;

        // Entrance: slide in from right
        this.setVelocityX(-120);
        this.scene.time.delayedCall(1200, () => { if (this.alive) this.setVelocityX(0); });
    }

    update(player, time, delta) {
        if (!this.alive || !this.active || !player || !player.alive) return;

        const ph = this.phase;

        // ----- Movement -----
        this._updateMovement(player, ph, time);

        // ----- Shooting -----
        const shootRate = this.SHOOT_RATES[ph - 1];
        if (time - this.lastShot > shootRate) {
            this.lastShot = time;
            this._shoot(player, ph);
        }

        // ----- Charge attack (phase 3 only) -----
        if (ph === 3) {
            this._updateCharge(player, time, delta);
        }

        // ----- HP bar -----
        this._drawHpBar();
    }

    _updateMovement(player, ph, time) {
        if (this.charging) return;

        const MOVE_SPEEDS    = [50, 80, 110];        // speed per phase index
        const MOVE_INTERVALS = [2200, 1800, 1400];   // ms between direction changes
        const speed        = MOVE_SPEEDS[ph - 1];
        const moveInterval = MOVE_INTERVALS[ph - 1];

        if (time - this.lastMove > moveInterval) {
            this.lastMove = time;
            // Move toward player on x-axis
            this.moveDir = player.x < this.x ? -1 : 1;
        }

        this.setVelocityX(speed * this.moveDir);
    }

    _shoot(player, ph) {
        const cx = this.x;
        const cy = this.y - 10;

        if (ph === 1) {
            this._fireBullet(cx, cy, player.x, player.y, 300, 2, 0xff2200);
        } else if (ph === 2) {
            // 5-way spread
            const base = Math.atan2(player.y - cy, player.x - cx);
            for (let i = -2; i <= 2; i++) {
                const ang = base + Phaser.Math.DegToRad(i * 18);
                this._fireBullet(cx, cy, cx + Math.cos(ang) * 100, cy + Math.sin(ang) * 100, 320, 1, 0xff4400);
            }
        } else {
            // Rapid 3-way
            const base = Math.atan2(player.y - cy, player.x - cx);
            for (let i = -1; i <= 1; i++) {
                const ang = base + Phaser.Math.DegToRad(i * 12);
                this._fireBullet(cx, cy, cx + Math.cos(ang) * 100, cy + Math.sin(ang) * 100, 420, 2, 0xff0022);
            }
        }
    }

    _fireBullet(sx, sy, tx, ty, speed, damage, color) {
        const bullet = this.bullets.get(sx, sy);
        if (!bullet) return;
        const angle = Math.atan2(ty - sy, tx - sx);
        bullet.fire(sx, sy, Math.cos(angle) * speed, Math.sin(angle) * speed, damage, color);
    }

    _updateCharge(player, time, delta) {
        if (!this.charging) {
            if (time - this.chargeTime > 4000) {
                this.chargeTime = time;
                this.charging   = true;
                this.setTint(0xff0000);
                this.setVelocityX((player.x < this.x ? -1 : 1) * 400);
                this.scene.time.delayedCall(600, () => {
                    this.charging = false;
                    this.clearTint();
                    this.setVelocityX(0);
                });
            }
        }
    }

    _drawHpBar() {
        const bx  = this.x - 50;
        const by  = this.y - this.height / 2 - 14;
        const bw  = 100;
        const bh  = 8;
        const pct = Math.max(0, this.hp / this.maxHp);
        const col = pct > 0.5 ? 0x00cc44 : pct > 0.25 ? 0xffaa00 : 0xff2200;

        this._hpBarBg.clear();
        this._hpBarBg.fillStyle(0x330000);
        this._hpBarBg.fillRect(bx, by, bw, bh);
        this._hpBarBg.lineStyle(1, 0xffffff, 0.6);
        this._hpBarBg.strokeRect(bx, by, bw, bh);

        this._hpBarFill.clear();
        this._hpBarFill.fillStyle(col);
        this._hpBarFill.fillRect(bx + 1, by + 1, (bw - 2) * pct, bh - 2);
    }

    takeDamage(amount) {
        if (!this.alive) return;

        this.hp -= (amount || 1);
        this.setTint(0xffffff);
        this.scene.time.delayedCall(80, () => { if (this.alive) this.clearTint(); });

        if (this.hp <= 0) this._die();
    }

    _die() {
        this.alive = false;
        this._hpBarBg.destroy();
        this._hpBarFill.destroy();

        // Spectacular death sequence
        let count = 0;
        const boom = this.scene.time.addEvent({
            delay: 120,
            repeat: 10,
            callback: () => {
                const ox = Phaser.Math.Between(-40, 40);
                const oy = Phaser.Math.Between(-30, 30);
                this.scene.createExplosion(this.x + ox, this.y + oy, 'large');
                count++;
                if (count >= 10) {
                    this.scene.cameras.main.shake(500, 0.025);
                    this.scene.addScore(this.scoreValue);
                    this.scene.time.delayedCall(500, () => this.scene.onBossDefeated());
                    this.setActive(false).setVisible(false);
                    boom.remove();
                }
            }
        });
    }
}
