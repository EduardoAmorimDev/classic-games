import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BALL_SPEED, H, PADDLE_H, PADDLE_SPEED, SPEEDUP, W,
  createGame, emptyInput, movePaddle, step,
} from './game.js';

const idle = () => ({ left: emptyInput(), right: emptyInput() });

test('paddle moves by speed * dt in the pressed direction', () => {
  assert.equal(movePaddle(100, { up: false, down: true }, 0.1), 100 + PADDLE_SPEED * 0.1);
  assert.equal(movePaddle(100, { up: true, down: false }, 0.1), 100 - PADDLE_SPEED * 0.1);
});

test('paddle stays still with both or no keys pressed', () => {
  assert.equal(movePaddle(100, { up: true, down: true }, 0.1), 100);
  assert.equal(movePaddle(100, emptyInput(), 0.1), 100);
});

test('paddle is clamped to the field', () => {
  assert.equal(movePaddle(5, { up: true, down: false }, 1), 0);
  assert.equal(movePaddle(H - PADDLE_H - 5, { up: false, down: true }, 1), H - PADDLE_H);
});

test('ball does not move while waiting for a second player', () => {
  const s = createGame();
  const before = { ...s.ball };
  step(s, idle(), 0.1, { ballActive: false });
  assert.deepEqual(s.ball, before);
});

test('ball bounces off the top wall', () => {
  const s = createGame();
  Object.assign(s.ball, { x: W / 2, y: 1, vx: 0, vy: -100 });
  step(s, idle(), 0.1);
  assert.equal(s.ball.y, 0);
  assert.ok(s.ball.vy > 0);
});

test('ball bounces off the bottom wall', () => {
  const s = createGame();
  Object.assign(s.ball, { x: W / 2, y: H - 1, vx: 0, vy: 100 });
  step(s, idle(), 0.1);
  assert.equal(s.ball.y, H);
  assert.ok(s.ball.vy < 0);
});

test('left paddle returns the ball and speeds it up', () => {
  const s = createGame();
  s.paddles.left = 200;
  Object.assign(s.ball, { x: 25, y: 240, vx: -100, vy: 0 });
  step(s, idle(), 0.1);
  assert.equal(s.ball.vx, 100 * SPEEDUP);
});

test('right paddle returns the ball', () => {
  const s = createGame();
  s.paddles.right = 200;
  Object.assign(s.ball, { x: W - 25, y: 240, vx: 100, vy: 0 });
  step(s, idle(), 0.1);
  assert.equal(s.ball.vx, -100 * SPEEDUP);
});

test('ball missing the left paddle scores for right and serves to the right', () => {
  const s = createGame();
  s.paddles.left = 0;
  Object.assign(s.ball, { x: 5, y: H - 10, vx: -100, vy: 0 });
  step(s, idle(), 0.1, { random: () => 0.5 });
  assert.deepEqual(s.score, { left: 0, right: 1 });
  assert.deepEqual(s.ball, { x: W / 2, y: H / 2, vx: BALL_SPEED, vy: 0 });
});

test('ball missing the right paddle scores for left and serves to the left', () => {
  const s = createGame();
  s.paddles.right = 0;
  Object.assign(s.ball, { x: W - 5, y: H - 10, vx: 100, vy: 0 });
  step(s, idle(), 0.1, { random: () => 0.5 });
  assert.deepEqual(s.score, { left: 1, right: 0 });
  assert.equal(s.ball.vx, -BALL_SPEED);
});
