import { Graphics } from "pixi.js";

export class Food {
  constructor(cols, rows, cellSize) {
    this.cols = cols;
    this.rows = rows;
    this.cellSize = cellSize;
    this.graphics = new Graphics();
    this.positions = [];
  }

  spawn(occupiedPositions = [], count = 1) {
    this.positions = [];

    for (let i = 0; i < count; i++) {
      let newPosition;
      let isOccupied = true;

      while (isOccupied) {
        newPosition = {
          x: Math.floor(Math.random() * this.cols),
          y: Math.floor(Math.random() * this.rows),
        };

        const allOccupied = occupiedPositions.concat(this.positions);
        isOccupied = allOccupied.some(
          (p) => p.x === newPosition.x && p.y === newPosition.y,
        );
      }
      this.positions.push(newPosition);
    }
    this.draw();
  }

  draw() {
    this.graphics.clear();

    this.positions.forEach((pos) => {
      this.graphics.rect(
        pos.x * this.cellSize + 2,
        pos.y * this.cellSize + 2,
        this.cellSize - 4,
        this.cellSize - 4,
      );
      this.graphics.fill(0xff4500);
    });
  }
}
