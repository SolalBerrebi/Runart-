import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { generateRoute } from './routes/generate.js';

const app = Fastify({ logger: true });

// public/ is next to src/ (and next to dist/ in prod) — resolve relative
// to this file so it works in both tsx and compiled modes.
const here = dirname(fileURLToPath(import.meta.url));
await app.register(fastifyStatic, {
  root: resolve(here, '..', 'public'),
  prefix: '/',
});

app.get('/health', async () => ({ ok: true }));
app.post('/generate', generateRoute);

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

app.listen({ port, host }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
