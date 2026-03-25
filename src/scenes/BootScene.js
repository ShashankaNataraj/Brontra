/* global Phaser */
'use strict';

/**
 * BootScene – procedurally generates all game textures and
 * shows the title screen before starting GameScene.
 */
class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }

    create() {
        // Generate all textures before starting the game
        this._makePlayerTex();
        this._makeEnemyTex();
        this._makeTurretBaseTex();
        this._makeTurretBarrelTex();
        this._makeBossTex();
        this._makeBulletTex();
        this._makePowerupTextures();
        this._makePlatformTex();
        this._makeGroundTex();
        this._makeSkyTex();
        this._makeMountainsTex();
        this._makeHillsTex();

        this._showTitleScreen();
    }

    // ─────────────────────────────────────────────────────────────────
    //  Sprite textures
    // ─────────────────────────────────────────────────────────────────

    _makePlayerTex() {
        const g = this.make.graphics({ add: false });

        // Boots
        g.fillStyle(0x1a1a1a);
        g.fillRect(1, 36, 10, 6);
        g.fillRect(15, 36, 10, 6);

        // Legs
        g.fillStyle(0x1a3a6a);
        g.fillRect(2, 26, 9, 12);
        g.fillRect(15, 26, 9, 12);

        // Belt
        g.fillStyle(0x7a5230);
        g.fillRect(2, 24, 22, 3);

        // Torso
        g.fillStyle(0x2a6aaa);
        g.fillRect(2, 12, 22, 14);

        // Neck
        g.fillStyle(0xd4a27a);
        g.fillRect(11, 9, 6, 4);

        // Head
        g.fillStyle(0xd4a27a);
        g.fillRect(8, 2, 12, 10);

        // Helmet
        g.fillStyle(0x1a3a6a);
        g.fillRect(7, 0, 14, 7);
        g.fillRect(6, 4, 16, 3);

        // Eyes
        g.fillStyle(0x000000);
        g.fillRect(10, 5, 3, 2);
        g.fillRect(15, 5, 3, 2);

        // Right arm + gun
        g.fillStyle(0x2a6aaa);
        g.fillRect(24, 14, 5, 6);

        // Gun body
        g.fillStyle(0x2a2a2a);
        g.fillRect(25, 13, 4, 7);

        // Gun barrel
        g.fillStyle(0x111111);
        g.fillRect(27, 15, 5, 3);

        g.generateTexture('player', 32, 42);
        g.destroy();
    }

    _makeEnemyTex() {
        const g = this.make.graphics({ add: false });

        // Boots
        g.fillStyle(0x1a1a1a);
        g.fillRect(1, 36, 10, 6);
        g.fillRect(15, 36, 10, 6);

        // Legs
        g.fillStyle(0x5a1a1a);
        g.fillRect(2, 26, 9, 12);
        g.fillRect(15, 26, 9, 12);

        // Belt
        g.fillStyle(0x7a5230);
        g.fillRect(2, 24, 22, 3);

        // Torso
        g.fillStyle(0x8a2222);
        g.fillRect(2, 12, 22, 14);

        // Neck
        g.fillStyle(0xd4a27a);
        g.fillRect(11, 9, 6, 4);

        // Head
        g.fillStyle(0xd4a27a);
        g.fillRect(8, 2, 12, 10);

        // Helmet
        g.fillStyle(0x3a3a3a);
        g.fillRect(7, 0, 14, 7);
        g.fillRect(6, 4, 16, 3);

        // Glowing red eyes
        g.fillStyle(0xff2200);
        g.fillRect(10, 5, 3, 2);
        g.fillRect(15, 5, 3, 2);

        // Left arm + gun (barrel faces left)
        g.fillStyle(0x8a2222);
        g.fillRect(1, 14, 5, 6);

        // Gun
        g.fillStyle(0x2a2a2a);
        g.fillRect(0, 13, 4, 7);
        g.fillStyle(0x111111);
        g.fillRect(0, 15, 4, 3);

        g.generateTexture('enemy', 32, 42);
        g.destroy();
    }

    _makeTurretBaseTex() {
        const g = this.make.graphics({ add: false });

        // Tracks
        g.fillStyle(0x222222);
        g.fillRect(0, 24, 48, 12);
        g.fillStyle(0x3a3a3a);
        for (let i = 0; i < 6; i++) g.fillRect(3 + i * 8, 25, 5, 10);

        // Body
        g.fillStyle(0x556677);
        g.fillRect(6, 8, 36, 18);

        // Dome
        g.fillStyle(0x667788);
        g.fillEllipse(24, 14, 30, 22);

        // Visor
        g.fillStyle(0xff2200);
        g.fillRect(16, 10, 16, 6);
        g.fillStyle(0xff8800, 0.7);
        g.fillRect(17, 11, 14, 4);

        // Hull bolts
        g.fillStyle(0x445566);
        g.fillRect(7, 9, 3, 3);
        g.fillRect(38, 9, 3, 3);
        g.fillRect(8, 17, 3, 3);
        g.fillRect(37, 17, 3, 3);

        g.generateTexture('turret_base', 48, 36);
        g.destroy();
    }

    _makeTurretBarrelTex() {
        const g = this.make.graphics({ add: false });

        // Mount
        g.fillStyle(0x445566);
        g.fillRect(0, 3, 14, 10);

        // Tube
        g.fillStyle(0x334455);
        g.fillRect(12, 5, 20, 6);

        // Muzzle
        g.fillStyle(0x223344);
        g.fillRect(30, 4, 4, 8);

        // Highlight
        g.fillStyle(0x556677);
        g.fillRect(4, 4, 4, 8);

        g.generateTexture('turret_barrel', 36, 16);
        g.destroy();
    }

    _makeBossTex() {
        const g = this.make.graphics({ add: false });

        // Legs
        g.fillStyle(0x334466);
        g.fillRect(6,  56, 26, 24);
        g.fillRect(64, 56, 26, 24);
        g.fillStyle(0x445577);
        g.fillRect(10, 60, 18, 16);
        g.fillRect(68, 60, 18, 16);
        // Feet
        g.fillStyle(0x223355);
        g.fillRect(2,  72, 30, 8);
        g.fillRect(64, 72, 30, 8);

        // Body
        g.fillStyle(0x334488);
        g.fillRect(10, 18, 76, 44);
        g.fillStyle(0x2233aa);
        g.fillRect(10, 18, 76, 8);
        g.fillRect(10, 54, 76, 8);

        // Shoulder pads
        g.fillStyle(0x2244bb);
        g.fillRect(0,  20, 14, 30);
        g.fillRect(82, 20, 14, 30);

        // Head
        g.fillStyle(0x445599);
        g.fillRect(22, 0, 52, 22);
        g.fillStyle(0x3344aa);
        g.fillRect(30, 0, 36, 4);

        // Eyes
        g.fillStyle(0xff0000);
        g.fillRect(28, 6, 16, 10);
        g.fillRect(52, 6, 16, 10);
        g.fillStyle(0xff5500);
        g.fillRect(31, 8, 10, 6);
        g.fillRect(55, 8, 10, 6);
        g.fillStyle(0xffaa00);
        g.fillRect(34, 9, 4, 4);
        g.fillRect(58, 9, 4, 4);

        // Chest core
        g.fillStyle(0x0088cc);
        g.fillCircle(48, 38, 18);
        g.fillStyle(0x00ccff);
        g.fillCircle(48, 38, 12);
        g.fillStyle(0xaaeeff);
        g.fillCircle(48, 38, 6);
        g.fillStyle(0xffffff);
        g.fillCircle(48, 38, 3);

        // Arms
        g.fillStyle(0x334488);
        g.fillRect(-4,  22, 10, 32);
        g.fillRect(90,  22, 10, 32);

        // Cannons
        g.fillStyle(0x223366);
        g.fillRect(-14, 30, 12, 8);
        g.fillRect(98,  30, 12, 8);

        // Details
        g.fillStyle(0x6677aa);
        g.fillRect(14, 22, 3, 3);
        g.fillRect(79, 22, 3, 3);
        g.fillRect(40, 56, 16, 3);

        g.generateTexture('boss', 106, 80);
        g.destroy();
    }

    _makeBulletTex() {
        const g = this.make.graphics({ add: false });
        g.fillStyle(0xffff44);
        g.fillRect(0, 0, 10, 4);
        g.fillStyle(0xffffff);
        g.fillRect(0, 1, 3, 2);
        g.generateTexture('bullet', 10, 4);
        g.destroy();
    }

    _makePowerupTextures() {
        const defs = [
            { key: 'pu_spread',  fill: 0xff8800, ring: 0xffcc00 },
            { key: 'pu_laser',   fill: 0x0088ff, ring: 0x00ffff },
            { key: 'pu_rocket',  fill: 0xff2200, ring: 0xff6600 },
            { key: 'pu_health',  fill: 0x00bb44, ring: 0x44ff88 },
            { key: 'pu_speed',   fill: 0xdddd00, ring: 0xffffff },
            { key: 'pu_machine', fill: 0xbb00ee, ring: 0xff44ff }
        ];

        defs.forEach(d => {
            const g  = this.make.graphics({ add: false });
            const cx = 14, cy = 14, r = 12;

            g.fillStyle(d.fill, 0.9);
            g.fillCircle(cx, cy, r);

            g.lineStyle(2, d.ring, 1);
            g.strokeCircle(cx, cy, r);

            // Shine highlight
            g.fillStyle(0xffffff, 0.35);
            g.fillCircle(cx - 3, cy - 3, 5);

            // Inner marker
            g.fillStyle(d.ring, 0.9);
            g.fillCircle(cx, cy, 4);

            g.generateTexture(d.key, 28, 28);
            g.destroy();
        });
    }

    _makePlatformTex() {
        const g = this.make.graphics({ add: false });

        g.fillStyle(0x7a5c3c);
        g.fillRect(0, 0, 40, 16);

        // Top highlight
        g.fillStyle(0x9a7c5c);
        g.fillRect(0, 0, 40, 4);

        // Block dividers
        g.fillStyle(0x5a3c1c);
        g.fillRect(0, 4, 1, 12);
        g.fillRect(20, 4, 1, 12);
        g.fillRect(39, 4, 1, 12);
        g.fillRect(0, 13, 40, 3);

        // Texture details
        g.fillStyle(0x6a4c2c);
        g.fillRect(5,  5, 4, 3);
        g.fillRect(25, 7, 4, 3);
        g.fillRect(14, 6, 3, 3);

        g.generateTexture('platform', 40, 16);
        g.destroy();
    }

    _makeGroundTex() {
        const g = this.make.graphics({ add: false });

        // Grass
        g.fillStyle(0x2d7a1e);
        g.fillRect(0, 0, 40, 8);
        g.fillStyle(0x3d9a2e);
        g.fillRect(3,  0, 3, 5);
        g.fillRect(10, 0, 2, 6);
        g.fillRect(18, 0, 4, 4);
        g.fillRect(27, 0, 3, 5);
        g.fillRect(34, 0, 3, 6);

        // Dirt
        g.fillStyle(0x7a5230);
        g.fillRect(0, 8, 40, 32);
        g.fillStyle(0x8a6240);
        g.fillRect(4,  12, 6, 4);
        g.fillRect(16, 18, 8, 3);
        g.fillRect(28, 14, 6, 5);
        g.fillRect(8,  26, 5, 4);
        g.fillRect(22, 28, 7, 3);

        // Dark base
        g.fillStyle(0x5a3210);
        g.fillRect(0, 36, 40, 4);

        g.generateTexture('ground', 40, 40);
        g.destroy();
    }

    // ─────────────────────────────────────────────────────────────────
    //  Background textures
    // ─────────────────────────────────────────────────────────────────

    _makeSkyTex() {
        const g = this.make.graphics({ add: false });

        // Gradient bands
        g.fillStyle(0x050520);
        g.fillRect(0, 0, 800, 160);
        g.fillStyle(0x0a0a35);
        g.fillRect(0, 160, 800, 160);
        g.fillStyle(0x0e1245);
        g.fillRect(0, 320, 800, 160);

        // Fixed star field
        const stars = [
            [30,20],[80,50],[150,10],[220,80],[310,30],[380,15],[420,70],
            [500,25],[580,55],[650,15],[720,45],[780,20],[50,100],[130,130],
            [200,110],[280,90],[360,145],[440,105],[520,125],[600,90],
            [680,140],[750,100],[100,60],[240,140],[400,35],[540,80],
            [680,25],[760,75],[170,40],[460,150],[90,175],[340,180],
            [490,165],[630,170],[720,190]
        ];
        g.fillStyle(0xffffff);
        stars.forEach(([sx, sy]) => g.fillRect(sx, sy, 2, 2));

        // Bright accent stars
        g.fillStyle(0xffffaa);
        g.fillRect(320, 55, 3, 3);
        g.fillRect(605, 30, 3, 3);
        g.fillRect(145, 85, 3, 3);

        g.generateTexture('bg_sky', 800, 480);
        g.destroy();
    }

    _makeMountainsTex() {
        const g = this.make.graphics({ add: false });

        // Mountain silhouettes
        g.fillStyle(0x1a2a3a);
        g.fillTriangle(0,   220, 120, 40,  240, 220);
        g.fillTriangle(130, 220, 290, 10,  440, 220);
        g.fillTriangle(340, 220, 500, 50,  640, 220);
        g.fillTriangle(540, 220, 700, 20,  800, 220);
        g.fillTriangle(700, 220, 840, 60,  900, 220); // bleed for tiling

        // Lit left faces
        g.fillStyle(0x253545);
        g.fillTriangle(0,   220, 120, 40,  70,  220);
        g.fillTriangle(130, 220, 290, 10,  200, 220);
        g.fillTriangle(340, 220, 500, 50,  420, 220);
        g.fillTriangle(540, 220, 700, 20,  620, 220);

        // Snow caps
        g.fillStyle(0xbbd0e0);
        g.fillTriangle(100, 60,  120, 40,  140, 60);
        g.fillTriangle(268, 30,  290, 10,  312, 30);
        g.fillTriangle(478, 70,  500, 50,  522, 70);
        g.fillTriangle(678, 40,  700, 20,  722, 40);

        g.generateTexture('bg_mountains', 800, 220);
        g.destroy();
    }

    _makeHillsTex() {
        const g = this.make.graphics({ add: false });

        // Rolling hills
        g.fillStyle(0x1a3a1a);
        g.fillEllipse(0,   180, 280, 200);
        g.fillEllipse(200, 180, 320, 180);
        g.fillEllipse(460, 180, 300, 200);
        g.fillEllipse(700, 180, 280, 180);
        g.fillEllipse(900, 180, 300, 200);

        // Dark bushes
        g.fillStyle(0x0d2a0d);
        g.fillEllipse(80,  150, 60, 40);
        g.fillEllipse(350, 155, 80, 45);
        g.fillEllipse(580, 150, 60, 40);

        // Pine trees
        g.fillStyle(0x0a220a);
        // Tree 1
        g.fillTriangle(120, 110, 140, 60,  160, 110);
        g.fillTriangle(125, 85,  140, 44,  155, 85);
        g.fillRect(136, 110, 8, 18);
        // Tree 2
        g.fillTriangle(310, 110, 330, 55,  350, 110);
        g.fillTriangle(315, 85,  330, 40,  345, 85);
        g.fillRect(326, 110, 8, 18);
        // Tree 3
        g.fillTriangle(590, 110, 610, 60,  630, 110);
        g.fillTriangle(595, 85,  610, 45,  625, 85);
        g.fillRect(606, 110, 8, 18);

        g.generateTexture('bg_hills', 800, 180);
        g.destroy();
    }

    // ─────────────────────────────────────────────────────────────────
    //  Title screen
    // ─────────────────────────────────────────────────────────────────

    _showTitleScreen() {
        // Full-screen background using generated sky texture
        this.add.image(400, 240, 'bg_sky');

        // Title
        this.add.text(400, 100, 'BRONTRA', {
            fontSize: '72px',
            fontFamily: '"Arial Black", Gadget, sans-serif',
            color:     '#ff4422',
            stroke:    '#ffffff',
            strokeThickness: 3,
            shadow: { offsetX: 4, offsetY: 4, color: '#000000', fill: true }
        }).setOrigin(0.5);

        this.add.text(400, 175, 'A Contra-Style Side-Scrolling Action Game', {
            fontSize: '16px', fontFamily: 'monospace', color: '#aaccff'
        }).setOrigin(0.5);

        // Controls panel
        const panel = this.add.graphics();
        panel.fillStyle(0x000000, 0.65);
        panel.fillRoundedRect(160, 210, 480, 170, 12);
        panel.lineStyle(1, 0x4466aa, 0.8);
        panel.strokeRoundedRect(160, 210, 480, 170, 12);

        this.add.text(400, 228, 'CONTROLS', {
            fontSize: '15px', fontFamily: 'monospace', color: '#ffff88'
        }).setOrigin(0.5);

        const lines = [
            '← / → Arrow Keys  :  Move left / right',
            '↑ Arrow Key        :  Jump',
            '↓ Arrow Key        :  Crouch  (hold while airborne = aim down)',
            'SPACE              :  Shoot   (hold for auto-fire)',
            'Combine ↑/↓ + ← / → while shooting for diagonal aim'
        ];
        lines.forEach((line, i) => {
            this.add.text(400, 252 + i * 22, line, {
                fontSize: '13px', fontFamily: 'monospace', color: '#ccddff'
            }).setOrigin(0.5);
        });

        // Objectives note
        this.add.text(400, 368, 'Collect weapon power-ups · Survive three boss phases · Win!', {
            fontSize: '13px', fontFamily: 'monospace', color: '#88aadd'
        }).setOrigin(0.5);

        // Blink prompt
        const prompt = this.add.text(400, 430, '[ PRESS ANY KEY OR CLICK TO START ]', {
            fontSize: '17px', fontFamily: 'monospace', color: '#ffff44',
            stroke: '#000000', strokeThickness: 2
        }).setOrigin(0.5);

        this.tweens.add({ targets: prompt, alpha: 0, duration: 550, yoyo: true, repeat: -1 });

        this.input.keyboard.once('keydown',   () => this.scene.start('GameScene'));
        this.input.once('pointerdown', () => this.scene.start('GameScene'));
    }
}
