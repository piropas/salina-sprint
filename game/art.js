'use strict';

const menuArt = new Image();
menuArt.src = 'assets/salina-menu.png';
const spriteArt = new Image();
spriteArt.src = 'assets/salina-atlas.png';

function drawSprite(ctx, column, row, x, y, size) {
  if (!spriteArt.complete || !spriteArt.naturalWidth) return false;
  const cell = 192;
  ctx.drawImage(spriteArt, column * cell, row * cell, cell, cell,
    x - size / 2, y - size / 2, size, size);
  return true;
}
