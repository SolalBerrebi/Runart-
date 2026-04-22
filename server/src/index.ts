import 'dotenv/config';
import Fastify from 'fastify';
import { generateRoute } from './routes/generate.js';

const app = Fastify({ logger: true });

app.get('/health', async () => ({ ok: true }));
app.post('/generate', generateRoute);

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

app.listen({ port, host }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
