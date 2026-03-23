import {
  GRID_SIZE,
  TICK_MS,
  createInitialState,
  queueDirection,
  stepGame,
  positionsMatch,
} from "./game.js";

const board = document.querySelector("#board");
const scoreValue = document.querySelector("#score");
const stateValue = document.querySelector("#game-state");
const startButton = document.querySelector("#start-button");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const directionButtons = document.querySelectorAll("[data-direction]");

let gameState = createInitialState();
let loopId = null;

buildBoard();
render();

startButton.addEventListener("click", () => {
  if (gameState.status === "game-over") {
    gameState = createInitialState();
  }

  gameState = {
    ...gameState,
    status: "running",
  };

  startLoop();
  render();
});

pauseButton.addEventListener("click", () => {
  togglePause();
});

restartButton.addEventListener("click", () => {
  gameState = createInitialState();
  stopLoop();
  render();
});

directionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    updateDirection(button.dataset.direction);
  });
});

window.addEventListener("keydown", (event) => {
  const nextDirection = mapKeyToDirection(event.key);

  if (event.code === "Space") {
    event.preventDefault();
    togglePause();
    return;
  }

  if (!nextDirection) {
    return;
  }

  event.preventDefault();

  if (gameState.status === "ready") {
    gameState = {
      ...gameState,
      status: "running",
    };
    startLoop();
  }

  updateDirection(nextDirection);
});

function buildBoard() {
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("role", "gridcell");
    fragment.appendChild(cell);
  }

  board.appendChild(fragment);
}

function render() {
  const cells = board.children;

  for (let index = 0; index < cells.length; index += 1) {
    cells[index].className = "cell";
  }

  gameState.snake.forEach((segment, index) => {
    const cellIndex = toIndex(segment.x, segment.y);
    cells[cellIndex].classList.add("snake");

    if (index === 0) {
      cells[cellIndex].classList.add("head");
    }
  });

  if (gameState.food) {
    const foodIndex = toIndex(gameState.food.x, gameState.food.y);
    cells[foodIndex].classList.add("food");
  }

  scoreValue.textContent = String(gameState.score);
  stateValue.textContent = formatStatus(gameState.status);
  pauseButton.textContent = gameState.status === "paused" ? "Resume" : "Pause";
}

function tick() {
  if (gameState.status !== "running") {
    return;
  }

  gameState = stepGame(gameState);
  render();

  if (gameState.status === "game-over") {
    stopLoop();
  }
}

function startLoop() {
  if (loopId !== null) {
    return;
  }

  loopId = window.setInterval(tick, TICK_MS);
}

function stopLoop() {
  if (loopId === null) {
    return;
  }

  window.clearInterval(loopId);
  loopId = null;
}

function togglePause() {
  if (gameState.status === "ready") {
    return;
  }

  if (gameState.status === "paused") {
    gameState = {
      ...gameState,
      status: "running",
    };
    startLoop();
    render();
    return;
  }

  if (gameState.status === "running") {
    gameState = {
      ...gameState,
      status: "paused",
    };
    stopLoop();
    render();
  }
}

function updateDirection(nextDirection) {
  const directionSource =
    gameState.status === "ready" ? gameState.direction : gameState.queuedDirection;

  const queuedDirection = queueDirection(directionSource, nextDirection);

  gameState = {
    ...gameState,
    queuedDirection,
  };

  render();
}

function toIndex(x, y) {
  return y * GRID_SIZE + x;
}

function mapKeyToDirection(key) {
  const lowered = key.toLowerCase();

  switch (lowered) {
    case "arrowup":
    case "w":
      return "up";
    case "arrowdown":
    case "s":
      return "down";
    case "arrowleft":
    case "a":
      return "left";
    case "arrowright":
    case "d":
      return "right";
    default:
      return null;
  }
}

function formatStatus(status) {
  switch (status) {
    case "running":
      return "Running";
    case "paused":
      return "Paused";
    case "game-over":
      return "Game Over";
    default:
      return "Ready";
  }
}