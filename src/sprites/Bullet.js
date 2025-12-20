class Bullet extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'bullet');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setActive(false);
        this.setVisible(false);

        this.speed = 400;
        this.damage = 1;
    }

    fire(x, y, facingRight) {
        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);

        // Set bullet velocity based on direction
        if (facingRight) {
            this.setVelocityX(this.speed);
        } else {
            this.setVelocityX(-this.speed);
        }

        this.setVelocityY(0);
    }

    update() {
        // Destroy bullet if it goes off screen
        if (this.x < this.scene.cameras.main.scrollX - 50 ||
            this.x > this.scene.cameras.main.scrollX + 850) {
            this.destroy();
        }
    }

    preUpdate(time, delta) {
        super.preUpdate(time, delta);
        this.update();
    }
}
