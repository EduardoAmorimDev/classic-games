export const W = 800;
export const H = 500;
export const PADDLE_W = 10;
export const PADDLE_H = 80;
export const PADDLE_MARGIN = 10;
export const BALL_SIZE = 10;
export const PADDLE_SPEED = 400;
export const BALL_SPEED = 300;
export const SPEEDUP = 1.05;

export const SIDES = ['left', 'right'];

export function emptyInput() {
  return { up: false, down: false };
}

export function createGame() {
  return {
    paddles: { left: H / 2 - PADDLE_H / 2, right: H / 2 - PADDLE_H / 2 },
    ball: { x: W / 2, y: H / 2, vx: BALL_SPEED, vy: BALL_SPEED / 2 },
    score: { left: 0, right: 0 },
  };
}

export function movePaddle(y, input, dt) {
  const dir = Number(input.down) - Number(input.up);
  const next = y + dir * PADDLE_SPEED * dt;
  return Math.max(0, Math.min(H - PADDLE_H, next));
}

function hitsPaddle(paddleY, ballY) {
  return ballY > paddleY && ballY < paddleY + PADDLE_H;
}

export function resetBall(ball, dir, random = Math.random) {
  Object.assign(ball, {
    x: W / 2,
    y: H / 2,
    vx: BALL_SPEED * dir,
    vy: (random() - 0.5) * BALL_SPEED,
  });
}

/**
 * Advances the game by `dt` seconds, mutating `state`.
 * @param {ReturnType<typeof createGame>} state
 * @param {{left: {up: boolean, down: boolean}, right: {up: boolean, down: boolean}}} inputs
 * @param {number} dt seconds
 * @param {{ballActive?: boolean, random?: () => number}} [opts]
 */
export function step(state, inputs, dt, { ballActive = true, random = Math.random } = {}) {
  for (const side of SIDES) {
    state.paddles[side] = movePaddle(state.paddles[side], inputs[side], dt);
  }
  if (!ballActive) return;

  const b = state.ball;
  b.x += b.vx * dt;
  b.y += b.vy * dt;

  if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); }
  if (b.y > H) { b.y = H; b.vy = -Math.abs(b.vy); }

  const leftFace = PADDLE_MARGIN + PADDLE_W;
  const rightFace = W - PADDLE_MARGIN - PADDLE_W;
  // why: checking the direction stops a ball inside the paddle from flipping back and forth every tick
  if (b.vx < 0 && b.x < leftFace && hitsPaddle(state.paddles.left, b.y)) b.vx = -b.vx * SPEEDUP;
  if (b.vx > 0 && b.x > rightFace && hitsPaddle(state.paddles.right, b.y)) b.vx = -b.vx * SPEEDUP;

  if (b.x < 0) { state.score.right++; resetBall(b, 1, random); }
  if (b.x > W) { state.score.left++; resetBall(b, -1, random); }
}
