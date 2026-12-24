import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import { Server } from 'socket.io';
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from '../../shared/types.js';
import { ALL_CATEGORIES, ALL_WORDS } from './data/words.js';
import { createSocketController } from './socketHandlers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';

const app = express();
app.use(compression());
app.use(cors());
app.use(express.json());

const httpServer = http.createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: true,
    credentials: true,
  },
  pingInterval: 10000,
  pingTimeout: 20000,
});

const manager = createSocketController(io);

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    rooms: manager.getRoomCount(),
    words: ALL_WORDS.length,
    categories: ALL_CATEGORIES.length,
  });
});

app.get('/api/meta', (_req, res) => {
  res.json({
    wordCount: ALL_WORDS.length,
    categories: ALL_CATEGORIES,
  });
});

// Serve built client assets when available (production & Fly.io)
const candidateClientDirs = [
  path.resolve(__dirname, '../../../client/dist'), // dist/server/src -> client/dist
  path.resolve(__dirname, '../../client/dist'),    // server/src -> client/dist
  path.resolve(process.cwd(), 'client/dist'),
];

const clientDistDir = candidateClientDirs.find((dir) =>
  fs.existsSync(path.join(dir, 'index.html'))
);

if (clientDistDir) {
  app.use(express.static(clientDistDir, { maxAge: '1h' }));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

httpServer.listen(PORT, HOST, () => {
  console.log(
    `Imposter server running on http://${HOST}:${PORT} (${ALL_WORDS.length} words across ${ALL_CATEGORIES.length} categories)`
  );
});

const shutdown = () => {
  manager.stopCleanupLoop();
  io.close(() => {
    httpServer.close(() => process.exit(0));
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
