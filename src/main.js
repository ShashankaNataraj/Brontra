/* global Phaser, BootScene, GameScene */
'use strict';

const game = new Phaser.Game({ // eslint-disable-line no-unused-vars
    type: Phaser.AUTO,
    width: 800,
    height: 480,
    backgroundColor: '#000011',
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 800 }, debug: false }
    },
    scene: [BootScene, GameScene]
});
