import { Graphics } from 'pixi.js';

export class Snake {
  constructor(cellSize, startLength = 3) {
    this.cellSize = cellSize;
    this.graphics = new Graphics();
    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };
    this.body = [];
    
    for (let i = 0; i < startLength; i++) {
      this.body.push({ x: 10 - i, y: 10 });
    }
    
    this.forcedNextHead = null;
  }

  setDirection(dx, dy) {
    if (this.direction.x === -dx && this.direction.y === -dy) return;
    this.nextDirection = { x: dx, y: dy };
  }

  grow() {
    const tail = this.body[this.body.length - 1];
    this.body.push({ x: tail.x, y: tail.y });
  }

  forceHeadPosition(x, y) {
    this.forcedNextHead = { x, y };
  }

  update() {
    this.direction.x = this.nextDirection.x;
    this.direction.y = this.nextDirection.y;

    let newHead;

    if (this.forcedNextHead) {
      newHead = this.forcedNextHead;
      this.forcedNextHead = null;
    } else {
      const head = this.body[0];
      newHead = {
        x: head.x + this.direction.x,
        y: head.y + this.direction.y
      };
    }

    this.body.unshift(newHead);
    this.body.pop();
  }

  draw() {
    this.graphics.clear();

    this.body.forEach((segment, i) => {
      const color = i === 0 ? 0x2e8b57 : 0x3cb371;
      this.graphics.rect(
        segment.x * this.cellSize + 1,
        segment.y * this.cellSize + 1,
        this.cellSize - 2,
        this.cellSize - 2
      );
      this.graphics.fill(color);
    });
  }

  destroy() {
    this.graphics.clear();
    this.graphics.destroy();
  }
}