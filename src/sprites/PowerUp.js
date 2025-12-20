class PowerUp extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'powerup');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setActive(false);
        this.setVisible(false);

        this.types = ['spread', 'laser', 'rocket', 'health', 'speed'];
        this.currentType = 'spread';

        this.setBounce(0.3);
        this.setCollideWorldBounds(true);
    }

    spawn(x, y, type = null) {
        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);

        // Random type if not specified
        if (type) {
            this.currentType = type;
        } else {
            this.currentType = Phaser.Utils.Array.GetRandom(this.types);
        }

        // Set color based on type
        this.setColorByType();

        // Floating animation
        this.scene.tweens.add({
            targets: this,
            y: this.y - 10,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Rotation animation
        this.scene.tweens.add({
            targets: this,
            angle: 360,
            duration: 2000,
            repeat: -1,
            ease: 'Linear'
        });
    }

    setColorByType() {
        switch(this.currentType) {
            case 'spread':
                this.setTint(0xff8800); // Orange
                break;
            case 'laser':
                this.setTint(0x0088ff); // Blue
                break;
            case 'rocket':
                this.setTint(0xff0000); // Red
                break;
            case 'health':
                this.setTint(0x00ff00); // Green
                break;
            case 'speed':
                this.setTint(0xffff00); // Yellow
                break;
        }
    }

    collect(player) {
        // Apply power-up effect
        switch(this.currentType) {
            case 'spread':
            case 'laser':
            case 'rocket':
                player.weapon.upgrade(this.currentType);
                player.scene.weaponText.setText('Weapon: ' + this.currentType.toUpperCase());
                break;
            case 'health':
                player.health = Math.min(player.health + 1, player.maxHealth);
                break;
            case 'speed':
                player.speed = 300;
                player.scene.time.delayedCall(10000, () => {
                    player.speed = 200;
                });
                break;
        }

        // Visual feedback
        const text = this.scene.add.text(this.x, this.y - 30, this.currentType.toUpperCase(), {
            fontSize: '16px',
            fill: '#fff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.scene.tweens.add({
            targets: text,
            y: text.y - 50,
            alpha: 0,
            duration: 1000,
            onComplete: () => text.destroy()
        });

        // Destroy power-up
        this.setActive(false);
        this.setVisible(false);
    }
}
