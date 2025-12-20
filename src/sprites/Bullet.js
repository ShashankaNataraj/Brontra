class Bullet extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'bullet');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setActive(false);
        this.setVisible(false);

        this.speed = 450;
        this.damage = 1;
        this.lifespan = 2000; // ms
        this.bornTime = 0;
    }

    fire(x, y, dirX, dirY) {
        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);
        this.bornTime = Date.now();
        this.clearTint(); // Clear any previous tint

        // Set bullet velocity based on direction (8-directional)
        this.setVelocity(dirX * this.speed, dirY * this.speed);

        // Rotate bullet sprite to match direction
        this.rotation = Math.atan2(dirY, dirX);
    }

    update() {
        if (!this.active) return;

        // Destroy bullet if it goes off screen or exceeds lifespan
        const camera = this.scene.cameras.main;
        const age = Date.now() - this.bornTime;

        if (age > this.lifespan ||
            this.x < camera.scrollX - 100 ||
            this.x > camera.scrollX + 900 ||
            this.y < -50 ||
            this.y > 650) {
            this.setActive(false);
            this.setVisible(false);
            this.clearTint(); // Clear any tints when deactivating
        }
    }

    preUpdate(time, delta) {
        super.preUpdate(time, delta);
        this.update();
    }
}
