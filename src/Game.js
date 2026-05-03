import { Application, Graphics } from "pixi.js";
import { Snake } from "./Snake.js";
import { Food } from "./Food.js";

export class Game {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.app = new Application();
    this.cols = 20;
    this.rows = 20;
    this.cellSize = 30;
    this.moveTimer = 0;
    this.moveInterval = 150;
    this.score = 0;
    this.scoreElement = document.getElementById("current-score");
    this.bestScoreElement = document.getElementById("best-score");
    this.bestScore = localStorage.getItem("snakeBestScore") || 0;
    this.bestScoreElement.textContent = this.bestScore;
    this.isPlaying = false;
    this.btnPlay = document.getElementById("btn-play");
    this.btnExit = document.getElementById("btn-exit");
    this.btnMenu = document.getElementById("btn-menu");
    this.modesMenu = document.getElementById("modes-menu");
    this.walls = [];
    this.wallsGraphics = new Graphics();
  }

  async init() {
    await this.app.init({
      width: this.cols * this.cellSize,
      height: this.rows * this.cellSize,
      backgroundColor: 0x555555,
    });

    this.container.appendChild(this.app.canvas);
    this.setupControls();
    this.setupUI();
    this.app.ticker.add((ticker) => this.gameLoop(ticker));
  }

  setupControls() {
    window.addEventListener("keydown", (e) => {
      if (!this.isPlaying || !this.snake) return;

      if (e.code === "Space" || e.code.startsWith("Arrow")) {
        e.preventDefault();
      }

      switch (e.code) {
        case "ArrowUp":
        case "KeyW":
          this.snake.setDirection(0, -1);
          break;
        case "ArrowDown":
        case "KeyS":
          this.snake.setDirection(0, 1);
          break;
        case "ArrowLeft":
        case "KeyA":
          this.snake.setDirection(-1, 0);
          break;
        case "ArrowRight":
        case "KeyD":
          this.snake.setDirection(1, 0);
          break;
      }
    });
  }

  setupUI() {
    this.btnPlay.addEventListener("click", () => {
      if (this.snake && !this.isPlaying) {
        this.resumeGame();
      } else {
        this.startGame();
      }
    });

    this.btnMenu.addEventListener("click", () => {
      this.pauseGame();
    });

    this.btnExit.addEventListener("click", () => {
      this.resetToInitialState();
    });
  }

  pauseGame() {
    this.isPlaying = false;
    this.modesMenu.style.display = "flex";
    this.btnPlay.classList.remove("button--hidden");
    this.btnExit.classList.remove("button--hidden");
    this.btnMenu.classList.add("button--hidden");
  }

  resumeGame() {
    this.isPlaying = true;
    this.modesMenu.style.display = "none";
    this.btnPlay.classList.add("button--hidden");
    this.btnExit.classList.add("button--hidden");
    this.btnMenu.classList.remove("button--hidden");
  }

  clearField() {
    while (this.app.stage.children.length > 0) {
      const child = this.app.stage.children[0];
      this.app.stage.removeChild(child);
      child.destroy({ children: true });
    }

    this.snake = null;
    this.food = null;
    this.walls = [];
    this.wallsGraphics = new Graphics();
  }

  resetToInitialState() {
    this.isPlaying = false;
    this.score = 0;
    this.scoreElement.textContent = "0";
    this.clearField();
    this.modesMenu.style.display = "flex";
    this.btnPlay.classList.remove("button--hidden");
    this.btnExit.classList.remove("button--hidden");
    this.btnMenu.classList.add("button--hidden");
  }

  startGame() {
    this.isPlaying = true;
    this.score = 0;
    this.scoreElement.textContent = this.score;
    this.moveInterval = 150;

    const selectedRadio = document.querySelector('input[name="mode"]:checked');
    this.currentMode = selectedRadio ? selectedRadio.value : "classic";

    this.modesMenu.style.display = "none";
    this.btnPlay.classList.add("button--hidden");
    this.btnExit.classList.add("button--hidden");
    this.btnMenu.classList.remove("button--hidden");

    this.clearField();

    this.wallsGraphics = new Graphics();
    this.snake = new Snake(this.cellSize, 3);
    this.food = new Food(this.cols, this.rows, this.cellSize);

    this.app.stage.addChild(this.wallsGraphics);
    this.app.stage.addChild(this.snake.graphics);
    this.app.stage.addChild(this.food.graphics);

    const foodCount = this.currentMode === "portal" ? 2 : 1;
    this.food.spawn(this.snake.body, foodCount);
    this.snake.draw();
  }

  gameLoop(ticker) {
    if (!this.isPlaying) return;

    this.moveTimer += ticker.deltaMS;

    if (this.moveTimer >= this.moveInterval) {
      this.moveTimer = 0;
      this.snake.update();
      this.checkCollisions();

      if (this.isPlaying) {
        this.snake.draw();
      }
    }
  }

  spawnWall() {
    let newPosition;
    let isOccupied = true;

    const occupiedPositions = [
      ...this.snake.body,
      ...this.food.positions,
      ...this.walls,
    ];

    while (isOccupied) {
      newPosition = {
        x: Math.floor(Math.random() * this.cols),
        y: Math.floor(Math.random() * this.rows),
      };

      isOccupied = occupiedPositions.some(
        (pos) => pos.x === newPosition.x && pos.y === newPosition.y,
      );
    }

    this.walls.push(newPosition);
    this.drawWalls();
  }

  drawWalls() {
    this.wallsGraphics.clear();
    this.walls.forEach((wall) => {
      this.wallsGraphics.rect(
        wall.x * this.cellSize,
        wall.y * this.cellSize,
        this.cellSize,
        this.cellSize,
      );
      this.wallsGraphics.fill(0x8b4513);
    });
  }

  checkCollisions() {
    const head = this.snake.body[0];

    if (this.currentMode === "god") {
      if (head.x < 0) head.x = this.cols - 1;
      else if (head.x >= this.cols) head.x = 0;

      if (head.y < 0) head.y = this.rows - 1;
      else if (head.y >= this.rows) head.y = 0;
    } else {
      if (
        head.x < 0 ||
        head.x >= this.cols ||
        head.y < 0 ||
        head.y >= this.rows
      ) {
        this.gameOver();
        return;
      }
    }

    for (let i = 0; i < this.walls.length; i++) {
      if (head.x === this.walls[i].x && head.y === this.walls[i].y) {
        this.gameOver();
        return;
      }
    }

    if (this.currentMode !== "god") {
      for (let i = 1; i < this.snake.body.length; i++) {
        if (
          head.x === this.snake.body[i].x &&
          head.y === this.snake.body[i].y
        ) {
          this.gameOver();
          return;
        }
      }
    }

    let eatenFoodIndex = -1;
    for (let i = 0; i < this.food.positions.length; i++) {
      if (
        head.x === this.food.positions[i].x &&
        head.y === this.food.positions[i].y
      ) {
        eatenFoodIndex = i;
        break;
      }
    }

    if (eatenFoodIndex !== -1) {
      this.score += 10;
      this.scoreElement.textContent = this.score;
      this.snake.grow();

      if (this.currentMode === "portal") {
        const exitPortalIndex = eatenFoodIndex === 0 ? 1 : 0;
        const exitPortal = this.food.positions[exitPortalIndex];
        this.snake.forceHeadPosition(exitPortal.x, exitPortal.y);
      }

      if (this.currentMode === "walls") {
        this.spawnWall();
      }

      if (this.currentMode === "speed") {
        this.moveInterval = this.moveInterval * 0.9;
        if (this.moveInterval < 30) this.moveInterval = 30;
      }

      const occupied = [...this.snake.body, ...this.walls];
      const foodCount = this.currentMode === "portal" ? 2 : 1;
      this.food.spawn(occupied, foodCount);
    }
  }

  gameOver() {
    this.isPlaying = false;

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem("snakeBestScore", this.bestScore);
      this.bestScoreElement.textContent = this.bestScore;
    }

    this.clearField();
    this.modesMenu.style.display = "flex";
    this.btnPlay.classList.remove("button--hidden");
    this.btnExit.classList.remove("button--hidden");
    this.btnMenu.classList.add("button--hidden");
  }
}
