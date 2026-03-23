export const GRID_SIZE = 16;
export const TICK_MS = 140;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITES = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createInitialState(random = Math.random) {
  const snake = [
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 },
  ];

  return {
    snake,
    direction: "right",
    queuedDirection: "right",
    food: placeFood(snake, random),
    score: 0,
    status: "ready",
  };
}

export function queueDirection(currentDirection, nextDirection) {
  if (!DIRECTIONS[nextDirection]) {
    return currentDirection;
  }

  if (OPPOSITES[currentDirection] === nextDirection) {
    return currentDirection;
  }

  return nextDirection;
}

export function stepGame(state, random = Math.random) {
  if (state.status === "game-over") {
    return state;
  }

  const direction = state.queuedDirection;
  const nextHead = getNextHead(state.snake[0], direction);
  const ateFood = positionsMatch(nextHead, state.food);
  const collisionBody = ateFood ? state.snake : state.snake.slice(0, -1);

  if (hitsBoundary(nextHead) || hitsSnake(nextHead, collisionBody)) {
    return {
      ...state,
      direction,
      status: "game-over",
    };
  }

  const nextSnake = [nextHead, ...state.snake];

  if (!ateFood) {
    nextSnake.pop();
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    queuedDirection: direction,
    food: ateFood ? placeFood(nextSnake, random) : state.food,
    score: ateFood ? state.score + 1 : state.score,
    status: "running",
  };
}

export function getNextHead(head, direction) {
  const delta = DIRECTIONS[direction];

  return {
    x: head.x + delta.x,
    y: head.y + delta.y,
  };
}

export function hitsBoundary(position) {
  return (
    position.x < 0 ||
    position.x >= GRID_SIZE ||
    position.y < 0 ||
    position.y >= GRID_SIZE
  );
}

export function hitsSnake(position, snake) {
  return snake.some((segment) => positionsMatch(segment, position));
}

export function placeFood(snake, random = Math.random) {
  const openCells = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!hitsSnake({ x, y }, snake)) {
        openCells.push({ x, y });
      }
    }
  }

  if (openCells.length === 0) {
    return null;
  }

  const index = Math.floor(random() * openCells.length);
  return openCells[index];
}

export function positionsMatch(first, second) {
  if (!first || !second) {
    return false;
  }

  return first.x === second.x && first.y === second.y;
}