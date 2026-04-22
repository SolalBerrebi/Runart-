import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { generateWithRetries } from '../engine/index.js';
import { pickProvider } from '../providers/index.js';

const Body = z.object({
  shape: z.string().min(1),
  center: z.object({ lat: z.number(), lng: z.number() }),
  targetKm: z.number().min(1).max(50),
  mode: z.enum(['running', 'cycling', 'walking']),
});

export async function generateRoute(req: FastifyRequest, reply: FastifyReply) {
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) {
    return reply.status(400).send({ error: parsed.error.flatten() });
  }
  const provider = pickProvider();
  const result = await generateWithRetries(parsed.data, provider);
  return reply.send(result);
}
