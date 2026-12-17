import 'reflect-metadata';
import express from 'express';
import { createApp } from './app.factory';

/**
 * Vercel serverless handler. The Express instance (and therefore the
 * seeded in-memory store) is cached across warm invocations.
 */
const server = express();
let ready: Promise<unknown> | null = null;

export default async function handler(
  req: express.Request,
  res: express.Response,
): Promise<void> {
  if (!ready) ready = createApp(server);
  await ready;
  server(req, res);
}
