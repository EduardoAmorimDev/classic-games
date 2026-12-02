import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { WebSocketServer } from 'ws';
import { createGame, emptyInput, step } from './game.js';

const PORT = Number(process.env.PORT) || 3000;
const TICK_MS = 1000 / 60;

const STATIC = {
  '/': ['index.html', 'text/html'],
  '/game.js': ['game.js', 'text/javascript'],
};

const http = createServer(async (req, res) => {
  const entry = STATIC[req.url];
  if (!entry) {
    res.writeHead(404).end();
    return;
  }
  try {
    const body = await readFile(new URL(entry[0], import.meta.url));
    res.writeHead(200, { 'Content-Type': entry[1] }).end(body);
  } catch {
    res.writeHead(500).end();
  }
});

const wss = new WebSocketServer({ server: http });

const state = createGame();
const players = { left: null, right: null };
const inputs = { left: emptyInput(), right: emptyInput() };

wss.on('connection', (ws) => {
  // invariant: first free seat wins; extra connections only watch
  const side = !players.left ? 'left' : !players.right ? 'right' : null;
  if (side) players[side] = ws;
  ws.send(JSON.stringify({ type: 'welcome', side }));

  ws.on('message', (raw) => {
    if (!side) return;
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (msg?.type === 'input') inputs[side] = { up: !!msg.up, down: !!msg.down };
  });

  ws.on('close', () => {
    if (!side) return;
    players[side] = null;
    inputs[side] = emptyInput();
  });
});

setInterval(() => {
  step(state, inputs, TICK_MS / 1000, { ballActive: Boolean(players.left && players.right) });
  const msg = JSON.stringify({ type: 'state', ...state });
  for (const client of wss.clients) {
    if (client.readyState === client.OPEN) client.send(msg);
  }
}, TICK_MS);

http.listen(PORT, () => {
  process.stdout.write(`Pong online em http://localhost:${PORT}\n`);
});
