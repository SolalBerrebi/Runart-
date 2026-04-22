import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import Fastify from 'fastify';
import { generateRoute } from './routes/generate.js';

const app = Fastify({ logger: true });

// public/ sits next to src/ (and next to dist/ in prod). Read once at
// boot — the file is tiny and this avoids a static-file plugin dep.
const here = dirname(fileURLToPath(import.meta.url));
const indexHtml = readFileSync(resolve(here, '..', 'public', 'index.html'), 'utf8');

app.get('/', async (_req, reply) => reply.type('text/html').send(indexHtml));
app.get('/health', async () => ({ ok: true }));
app.post('/generate', generateRoute);

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

app.listen({ port, host }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
