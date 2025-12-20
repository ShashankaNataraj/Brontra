class Weapon {
    constructor(scene, owner) {
        this.scene = scene;
        this.owner = owner;
        this.type = 'rifle';
        this.damage = 1;
        this.fireRate = 200; // ms between shots
        this.bulletSpeed = 400;
    }

    playShootEffect() {
        // Create muzzle flash effect
        const offsetX = this.owner.facingRight ? 25 : -25;
        const offsetY = this.owner.isCrouching ? 10 : 0;

        const flash = this.scene.add.circle(
            this.owner.x + offsetX,
            this.owner.y + offsetY,
            6,
            0xffff00,
            0.8
        );

        this.scene.tweens.add({
            targets: flash,
            alpha: 0,
            scale: 1.5,
            duration: 100,
            onComplete: () => flash.destroy()
        });
    }

    upgrade(type) {
        this.type = type;
        switch(type) {
            case 'spread':
                this.damage = 1;
                this.fireRate = 300;
                break;
            case 'laser':
                this.damage = 2;
                this.fireRate = 100;
                break;
            case 'rocket':
                this.damage = 5;
                this.fireRate = 800;
                this.bulletSpeed = 300;
                break;
            default:
                this.damage = 1;
                this.fireRate = 200;
        }
    }

    destroy() {
        // Clean up if needed
    }
}
