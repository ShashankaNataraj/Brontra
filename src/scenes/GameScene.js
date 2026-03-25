/* global Phaser, Bullet, Player, Enemy, Turret, Boss, PowerUp */
'use strict';

// ─── World constants ────────────────────────────────────────────────────────
const WORLD_W  = 4000;
const WORLD_H  = 480;
const GROUND_Y = 432; // y of the ground surface (top of ground tiles)

// ─── Helpers ────────────────────────────────────────────────────────────────
/** Player spawn / respawn position */
const SPAWN_X = 120;
const SPAWN_Y = GROUND_Y - 22; // player centre when standing on ground

/** x trigger for boss to spawn */
const BOSS_TRIGGER_X = 3100;
const BOSS_SPAWN_X   = 3780;

class GameScene extends Phaser.Scene {
    constructor() { super({ key: 'GameScene' }); }

    // ─── Lifecycle ────────────────────────────────────────────────────────────

    init() {
        this.score       = 0;
        this.lives       = 3;
        this.bossSpawned = false;
        this.ended       = false;
    }

    create() {
        this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);

        // ----- Background -----
        this._createBackground();

        // ----- Platforms / ground -----
        this.platforms = this.physics.add.staticGroup();
        this._createLevel();

        // ----- Bullet pools -----
        this.playerBullets = this.physics.add.group({
            classType:      Bullet,
            maxSize:        60,
            allowGravity:   false
        });
        this.enemyBullets = this.physics.add.group({
            classType:      Bullet,
            maxSize:        120,
            allowGravity:   false
        });

        // ----- Player -----
        this.player = new Player(this, SPAWN_X, SPAWN_Y, this.playerBullets);

        // ----- Enemies / turrets / power-ups (arrays for overlap) -----
        this.enemyList  = [];
        this.turretList = [];
        this._spawnEnemies();
        this._spawnTurrets();
        this._spawnPowerUps();

        // ----- Boss (inactive until trigger) -----
        this.boss = new Boss(this, BOSS_SPAWN_X, GROUND_Y - 40, this.enemyBullets);

        // ----- Camera -----
        this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
        this.cameras.main.startFollow(this.player, true, 0.10, 0.10);

        // ----- Physics colliders -----
        this._setupColliders();

        // ----- Input -----
        this.cursors  = this.input.keyboard.createCursorKeys();
        this.fireKey  = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.restartKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);

        // ----- HUD (fixed to camera) -----
        this._createHUD();
    }

    update(time, delta) {
        if (this.ended) {
            if (Phaser.Input.Keyboard.JustDown(this.restartKey)) this.scene.restart();
            return;
        }

        // Player
        this.player.update(this.cursors, this.fireKey, time, delta);

        // Enemies
        this.enemyList.forEach(e => { if (e && e.alive) e.update(this.player, time, delta); });

        // Turrets
        this.turretList.forEach(t => { if (t && t.alive) t.update(this.player, time); });

        // Boss
        if (this.boss && this.boss.alive) this.boss.update(this.player, time, delta);

        // Boss trigger
        if (!this.bossSpawned && this.player.x > BOSS_TRIGGER_X) {
            this.bossSpawned = true;
            this.boss.spawn();
            this._showBossWarning();
        }

        // Tick active bullets (lifespan + world-bounds cleanup)
        this._tickBullets(delta);

        // Parallax
        this._updateParallax();

        // HUD
        this._updateHUD();
    }

    // ─── Background ────────────────────────────────────────────────────────────

    _createBackground() {
        // Sky – fixed, no scroll
        this.bgSky = this.add.image(400, 240, 'bg_sky').setScrollFactor(0).setDepth(-10);

        // Parallax layers (tileSprite + manual tilePositionX in update)
        this.bgMountains = this.add.tileSprite(400, 140, 800, 220, 'bg_mountains')
            .setScrollFactor(0).setDepth(-9).setOrigin(0.5, 0);

        this.bgHills = this.add.tileSprite(400, 300, 800, 180, 'bg_hills')
            .setScrollFactor(0).setDepth(-8).setOrigin(0.5, 0);
    }

    _updateParallax() {
        const camX = this.cameras.main.scrollX;
        this.bgMountains.tilePositionX = camX * 0.15;
        this.bgHills.tilePositionX     = camX * 0.30;
    }

    // ─── Level construction ─────────────────────────────────────────────────────

    /**
     * Tile ground or a raised platform.
     * @param {number} x1       Left edge (world x)
     * @param {number} x2       Right edge (world x)
     * @param {number} surfaceY Top surface y (player/enemy stands here)
     * @param {string} [key]    Texture key – defaults to 'platform'
     */
    _tiles(x1, x2, surfaceY, key) {
        const k  = key || 'platform';
        const th = (k === 'ground') ? 40 : 16;
        const cy = surfaceY + th / 2;
        for (let x = x1; x < x2; x += 40) {
            this.platforms.create(x + 20, cy, k).refreshBody();
        }
    }

    _createLevel() {
        // ── Ground (full world width) ──
        this._tiles(0, WORLD_W, GROUND_Y, 'ground');

        // ── Section 2 platforms (x 800–1600) ──
        this._tiles(920,  1080, 360); // Plat A
        this._tiles(1140, 1320, 280); // Plat B  ← SPREAD gun above it
        this._tiles(1380, 1560, 360); // Plat C

        // ── Section 3 platforms (x 1600–2400) ──
        this._tiles(1720, 1920, 340); // Plat D
        this._tiles(2000, 2200, 250); // Plat E  ← LASER gun above it
        this._tiles(2280, 2440, 340); // Plat F

        // ── Section 4 staircase (x 2400–3200) ──
        this._tiles(2500, 2640, 380); // Plat G low
        this._tiles(2700, 2860, 330); // Plat H mid
        this._tiles(2920, 3100, 270); // Plat I high ← ROCKET above
        this._tiles(3120, 3200, 220); // Plat J peak

        // ── Boss arena covers (x 3200–4000) ──
        this._tiles(3300, 3440, 375); // Cover L
        this._tiles(3540, 3680, 375); // Cover R

        // ── Boss arena wall decoration ──
        this._tiles(3840, 4000, 380); // far right ledge
    }

    // ─── Enemy / turret / powerup spawning ─────────────────────────────────────

    _spawnEnemies() {
        const defs = [
            // Section 1 – tutorial
            { x: 360,  y: SPAWN_Y },
            { x: 620,  y: SPAWN_Y },

            // Section 2 – platforms
            { x: 950,  y: SPAWN_Y },
            { x: 1160, y: SPAWN_Y },
            { x: 1430, y: SPAWN_Y },
            { x: 1520, y: SPAWN_Y },

            // Section 3 – tighter
            { x: 1740, y: SPAWN_Y },
            { x: 1960, y: SPAWN_Y },
            { x: 2220, y: SPAWN_Y, cfg: { hp: 4, speed: 90 } },

            // Section 4 – hardest before boss
            { x: 2530, y: SPAWN_Y },
            { x: 2720, y: SPAWN_Y },
            { x: 2940, y: SPAWN_Y, cfg: { hp: 4, shootRate: 1800 } },
            { x: 3120, y: SPAWN_Y },

            // Boss intro guard
            { x: 3280, y: SPAWN_Y, cfg: { hp: 5, speed: 95, score: 150 } }
        ];

        defs.forEach(d => {
            const e = new Enemy(this, d.x, d.y, this.enemyBullets, d.cfg);
            this.enemyList.push(e);
        });
    }

    _spawnTurrets() {
        const ty = GROUND_Y - 18; // turret centre y on ground
        const xs = [740, 1570, 1660, 2350, 2480, 3000, 3200];

        xs.forEach(x => {
            const t = new Turret(this, x, ty, this.enemyBullets);
            this.turretList.push(t);
        });
    }

    _spawnPowerUps() {
        // [x, surfaceY_of_platform, type]
        // Power-ups float 30 px above the platform surface
        const defs = [
            { x: 1220, y: 280 - 34, type: 'SPREAD'  },
            { x: 2090, y: 250 - 34, type: 'LASER'   },
            { x: 3000, y: 270 - 34, type: 'ROCKET'  },
            { x: 3160, y: SPAWN_Y,  type: 'HEALTH'  },
            { x: 3380, y: 375 - 34, type: 'MACHINE' },
            { x: 1470, y: SPAWN_Y,  type: 'HEALTH'  },
            { x: 2510, y: SPAWN_Y,  type: 'SPEED'   }
        ];

        this.powerUpList = defs.map(d => new PowerUp(this, d.x, d.y, d.type));
    }

    // ─── Physics colliders ──────────────────────────────────────────────────────

    _setupColliders() {
        const pl  = this.player;
        const plb = this.playerBullets;
        const eb  = this.enemyBullets;

        // Standing / walking
        this.physics.add.collider(pl, this.platforms);
        this.physics.add.collider(this.enemyList, this.platforms);
        this.physics.add.collider(this.boss,      this.platforms);

        // ── Callback argument order note ──────────────────────────────────────
        // When overlap(ArcadeGroup, target, cb) is called, Phaser internally
        // dispatches via collideSpriteVsGroup(target_sprite, group, cb).
        // The callback therefore always receives (target_sprite, group_member).
        // Concretely: the non-Group argument (enemy/turret/boss/player) is cb[0]
        // and the bullet (Group member) is cb[1].  Reversing the names causes a
        // runtime "xxx.kill is not a function" error.
        // ─────────────────────────────────────────────────────────────────────

        // Player bullets → enemies
        this.physics.add.overlap(plb, this.enemyList, (enemy, bullet) => {
            bullet.kill();
            if (enemy.alive) enemy.takeDamage(bullet.damage, bullet.x);
        });

        // Player bullets → turrets
        this.physics.add.overlap(plb, this.turretList, (turret, bullet) => {
            bullet.kill();
            if (turret.alive) turret.takeDamage(bullet.damage, bullet.x);
        });

        // Player bullets → boss
        this.physics.add.overlap(plb, this.boss, (boss, bullet) => {
            bullet.kill();
            if (boss.alive) boss.takeDamage(bullet.damage);
        });

        // Enemy bullets → player  (eb is the Group, pl is the sprite)
        this.physics.add.overlap(eb, pl, (player, bullet) => {
            bullet.kill();
            player.takeDamage(bullet.damage);
        });

        // Power-ups → player  (both non-Group sprites: callback order matches arg order)
        this.physics.add.overlap(pl, this.powerUpList, (player, pu) => {
            pu.collect(player);
        });
    }

    // ─── Bullet lifecycle ──────────────────────────────────────────────────────

    _tickBullets(delta) {
        const groups = [this.playerBullets, this.enemyBullets];
        groups.forEach(grp => {
            grp.getChildren().forEach(b => {
                if (!b.active) return;
                b.born += delta;
                if (b.born > 2600 ||
                    b.x < -200 || b.x > WORLD_W + 200 ||
                    b.y < -200 || b.y > WORLD_H + 200) {
                    b.kill();
                }
            });
        });
    }

    // ─── Callbacks ──────────────────────────────────────────────────────────────

    /** Called by Player._die() */
    onPlayerDeath() {
        this.lives--;
        this.createExplosion(this.player.x, this.player.y, 'medium');

        if (this.lives <= 0) {
            this._gameOver();
        } else {
            this._showMessage(`LIFE LOST  (${this.lives} left)`, 0xff4422);
            this.time.delayedCall(1800, () => this.player.respawn(SPAWN_X, SPAWN_Y));
        }
    }

    /** Called by Boss._die() */
    onBossDefeated() {
        this._victory();
    }

    // ─── Score ──────────────────────────────────────────────────────────────────

    addScore(pts) { this.score += pts; }

    // ─── Visual effects ──────────────────────────────────────────────────────────

    createExplosion(x, y, size) {
        const r = size === 'large' ? 40 : size === 'medium' ? 24 : 14;
        const g = this.add.graphics();
        g.setDepth(40);

        g.fillStyle(0xff6600, 1);
        g.fillCircle(0, 0, r);
        g.fillStyle(0xffcc00, 0.9);
        g.fillCircle(0, 0, r * 0.65);
        g.fillStyle(0xffffff, 0.7);
        g.fillCircle(0, 0, r * 0.3);
        g.setPosition(x, y);

        this.tweens.add({
            targets: g,
            scaleX: 2.2, scaleY: 2.2, alpha: 0,
            duration: 280,
            ease: 'Quad.easeOut',
            onComplete: () => g.destroy()
        });

        if (size === 'large') this.cameras.main.shake(280, 0.018);
    }

    // ─── HUD ────────────────────────────────────────────────────────────────────

    _createHUD() {
        const sd = 0; // scrollFactor depth shorthand

        const textCfg = (size, color, stroke) => ({
            fontSize: `${size}px`, fontFamily: 'monospace',
            color, stroke: stroke || '#000000', strokeThickness: 3
        });

        // Score
        this.scoreText = this.add.text(12, 10, 'Score: 0', textCfg(17, '#ffffff'))
            .setScrollFactor(0).setDepth(100);

        // Lives
        this.livesText = this.add.text(12, 34, 'Lives: 3', textCfg(15, '#ff6644'))
            .setScrollFactor(0).setDepth(100);

        // HP hearts
        this.hpText = this.add.text(788, 10, '♥♥♥', textCfg(22, '#ff2244'))
            .setScrollFactor(0).setDepth(100).setOrigin(1, 0);

        // Weapon badge
        this.weaponText = this.add.text(12, 458, 'RIFLE', {
            ...textCfg(14, '#ffff44'),
            backgroundColor: '#00000099',
            padding: { x: 5, y: 3 }
        }).setScrollFactor(0).setDepth(100);

        // Boss HP bar (bottom-centre, hidden until boss spawns)
        this.bossBarBg   = this.add.graphics().setScrollFactor(0).setDepth(99);
        this.bossBarFill = this.add.graphics().setScrollFactor(0).setDepth(99);
        this.bossLabel   = this.add.text(400, 448, '-- BOSS --', textCfg(13, '#ff4444'))
            .setScrollFactor(0).setDepth(99).setOrigin(0.5, 1).setVisible(false);
    }

    _updateHUD() {
        this.scoreText.setText(`Score: ${this.score}`);
        this.livesText.setText(`Lives: ${this.lives}`);

        const filled = Math.max(0, this.player.hp);
        const empty  = Math.max(0, this.player.maxHp - filled);
        this.hpText.setText('♥'.repeat(filled) + '♡'.repeat(empty));

        this.weaponText.setText(this.player.weapon.getLabel());

        // Boss bar
        if (this.bossSpawned && this.boss && this.boss.alive) {
            const pct = Math.max(0, this.boss.hp / this.boss.maxHp);
            const col = pct > 0.55 ? 0x00cc44 : pct > 0.28 ? 0xffaa00 : 0xff2200;

            this.bossBarBg.clear();
            this.bossBarBg.fillStyle(0x330000);
            this.bossBarBg.fillRect(160, 453, 480, 18);
            this.bossBarBg.lineStyle(1, 0xffffff, 0.5);
            this.bossBarBg.strokeRect(160, 453, 480, 18);

            this.bossBarFill.clear();
            this.bossBarFill.fillStyle(col);
            this.bossBarFill.fillRect(161, 454, (478) * pct, 16);

            this.bossLabel.setVisible(true);
        }
    }

    // ─── Game-state overlays ────────────────────────────────────────────────────

    _showMessage(msg, color, subMsg) {
        const panel = this.add.graphics().setScrollFactor(0).setDepth(200);
        panel.fillStyle(0x000000, 0.7);
        panel.fillRect(150, 180, 500, 100);

        const t = this.add.text(400, 220, msg, {
            fontSize: '32px', fontFamily: 'monospace',
            color: `#${(color || 0xffffff).toString(16).padStart(6, '0')}`,
            stroke: '#000000', strokeThickness: 3
        }).setScrollFactor(0).setDepth(201).setOrigin(0.5);

        let sub;
        if (subMsg) {
            sub = this.add.text(400, 260, subMsg, {
                fontSize: '16px', fontFamily: 'monospace', color: '#aaaaaa',
                stroke: '#000000', strokeThickness: 2
            }).setScrollFactor(0).setDepth(201).setOrigin(0.5);
        }

        this.time.delayedCall(2200, () => {
            t.destroy(); panel.destroy();
            if (sub) sub.destroy();
        });
    }

    _showBossWarning() {
        const panel = this.add.graphics().setScrollFactor(0).setDepth(200);
        panel.fillStyle(0x330000, 0.85);
        panel.fillRect(100, 160, 600, 120);
        panel.lineStyle(2, 0xff2200);
        panel.strokeRect(100, 160, 600, 120);

        const t1 = this.add.text(400, 200, '⚠  WARNING  ⚠', {
            fontSize: '30px', fontFamily: 'monospace', color: '#ff2200',
            stroke: '#ffffff', strokeThickness: 2
        }).setScrollFactor(0).setDepth(201).setOrigin(0.5);

        const t2 = this.add.text(400, 248, 'BOSS APPROACHING', {
            fontSize: '20px', fontFamily: 'monospace', color: '#ffaa00'
        }).setScrollFactor(0).setDepth(201).setOrigin(0.5);

        this.cameras.main.shake(300, 0.02);
        this.time.delayedCall(2500, () => { t1.destroy(); t2.destroy(); panel.destroy(); });
    }

    _gameOver() {
        this.ended = true;
        this.cameras.main.shake(400, 0.025);

        this.time.delayedCall(600, () => {
            const ov = this.add.graphics().setScrollFactor(0).setDepth(210);
            ov.fillStyle(0x000000, 0.78);
            ov.fillRect(0, 0, 800, 480);

            this.add.text(400, 155, 'GAME OVER', {
                fontSize: '56px', fontFamily: '"Arial Black", sans-serif',
                color: '#ff2200', stroke: '#ffffff', strokeThickness: 3
            }).setScrollFactor(0).setDepth(211).setOrigin(0.5);

            this.add.text(400, 235, `Final Score: ${this.score}`, {
                fontSize: '24px', fontFamily: 'monospace', color: '#ffff88'
            }).setScrollFactor(0).setDepth(211).setOrigin(0.5);

            const blink = this.add.text(400, 310, 'Press  R  to Restart', {
                fontSize: '20px', fontFamily: 'monospace', color: '#ffffff'
            }).setScrollFactor(0).setDepth(211).setOrigin(0.5);

            this.tweens.add({ targets: blink, alpha: 0, duration: 600, yoyo: true, repeat: -1 });
        });
    }

    _victory() {
        this.ended = true;

        this.time.delayedCall(800, () => {
            const ov = this.add.graphics().setScrollFactor(0).setDepth(210);
            ov.fillStyle(0x000011, 0.8);
            ov.fillRect(0, 0, 800, 480);

            this.add.text(400, 130, 'VICTORY!', {
                fontSize: '62px', fontFamily: '"Arial Black", sans-serif',
                color: '#ffdd00',
                stroke: '#ffffff', strokeThickness: 3,
                shadow: { offsetX: 4, offsetY: 4, color: '#ff6600', fill: true }
            }).setScrollFactor(0).setDepth(211).setOrigin(0.5);

            this.add.text(400, 215, 'The enemy is defeated!', {
                fontSize: '22px', fontFamily: 'monospace', color: '#aaddff'
            }).setScrollFactor(0).setDepth(211).setOrigin(0.5);

            this.add.text(400, 260, `Final Score: ${this.score}`, {
                fontSize: '26px', fontFamily: 'monospace', color: '#ffff88'
            }).setScrollFactor(0).setDepth(211).setOrigin(0.5);

            const blink = this.add.text(400, 340, 'Press  R  to Play Again', {
                fontSize: '20px', fontFamily: 'monospace', color: '#ffffff'
            }).setScrollFactor(0).setDepth(211).setOrigin(0.5);

            this.tweens.add({ targets: blink, alpha: 0, duration: 600, yoyo: true, repeat: -1 });

            // Fireworks
            this._startFireworks();
        });
    }

    _startFireworks() {
        let fwCount = 0;
        const fw = this.time.addEvent({
            delay: 350,
            repeat: 20,
            callback: () => {
                const fx = Phaser.Math.Between(100, 700);
                const fy = Phaser.Math.Between(80,  360);
                this.createExplosion(fx, fy, fwCount % 3 === 0 ? 'large' : 'medium');
                fwCount++;
                if (fwCount >= 20) fw.remove();
            }
        });
    }
}
