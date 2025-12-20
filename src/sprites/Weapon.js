class Weapon {
    constructor(scene, owner) {
        this.scene = scene;
        this.owner = owner;
        this.type = 'rifle';
        this.damage = 1;
        this.fireRate = 150; // ms between shots
        this.bulletSpeed = 450;
    }

    playShootEffect(offsetX = 0, offsetY = 0) {
        // Create muzzle flash effect at the bullet spawn position
        const flash = this.scene.add.circle(
            this.owner.x + offsetX,
            this.owner.y + offsetY,
            5,
            0xffff00,
            0.9
        );

        this.scene.tweens.add({
            targets: flash,
            alpha: 0,
            scale: 1.8,
            duration: 80,
            onComplete: () => flash.destroy()
        });

        // Add bullet shell particle effect for more Contra feel
        const shell = this.scene.add.rectangle(
            this.owner.x,
            this.owner.y - 10,
            3, 3,
            0xccaa00
        );

        this.scene.tweens.add({
            targets: shell,
            x: shell.x + (this.owner.facingRight ? -15 : 15),
            y: shell.y + 20,
            alpha: 0,
            duration: 300,
            ease: 'Cubic.easeOut',
            onComplete: () => shell.destroy()
        });
    }

    upgrade(type) {
        this.type = type;
        switch(type) {
            case 'spread':
                this.damage = 1;
                this.fireRate = 250;
                this.bulletSpeed = 400;
                break;
            case 'laser':
                this.damage = 2;
                this.fireRate = 80;
                this.bulletSpeed = 600;
                break;
            case 'rocket':
                this.damage = 5;
                this.fireRate = 600;
                this.bulletSpeed = 350;
                break;
            case 'machinegun':
                this.damage = 1;
                this.fireRate = 100;
                this.bulletSpeed = 500;
                break;
            default:
                this.damage = 1;
                this.fireRate = 150;
                this.bulletSpeed = 450;
        }
    }

    destroy() {
        // Clean up if needed
    }
}
