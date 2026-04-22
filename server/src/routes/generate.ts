import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { generateWithRescaling } from '../engine/index.js';
import { pickProvider } from '../providers/index.js';

const ShapeInput = z.discriminatedUnion('type', [
  z.object({ type: z.literal('preset'), name: z.string().min(1) }),
  z.object({ type: z.literal('text'), text: z.string().min(1).max(40) }),
]);

const Zone = z.object({
  center: z.object({ lat: z.number(), lng: z.number() }),
  radiusKm: z.number().min(0.1).max(50),
});

const Body = z.object({
  shape: ShapeInput,
  zone: Zone,
  targetKm: z.number().min(0.5).max(200).optional(),
  letterHeightKm: z.number().min(0.1).max(10).optional(),
  mode: z.enum(['running', 'cycling', 'walking']),
});

export async function generateRoute(req: FastifyRequest, reply: FastifyReply) {
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) {
    return reply.status(400).send({ error: parsed.error.flatten() });
  }
  if (parsed.data.shape.type === 'text' && !parsed.data.letterHeightKm && !parsed.data.targetKm) {
    return reply
      .status(400)
      .send({ error: 'For text shapes, provide letterHeightKm or targetKm.' });
  }
  const provider = pickProvider();
  const result = await generateWithRescaling(parsed.data, provider);
  return reply.send(result);
}
