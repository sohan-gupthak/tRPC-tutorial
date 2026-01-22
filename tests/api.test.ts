import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { z } from 'zod';

let server: ReturnType<typeof Bun.serve>;
const baseUrl = 'http://localhost:3000';

beforeAll(() => {
  server = Bun.serve({
    port: 3000,
    fetch(req) {
      const url = new URL(req.url);

      if (req.method === 'GET' && url.pathname === '/trpc/greetings') {
        return Response.json({ greeting: 'Hello from tRPC!' });
      }

      if (req.method === 'POST' && url.pathname === '/trpc/hello') {
        return req.json().then((raw) => {
          const body = helloSchema.safeParse(raw);

          const name = body.success ? body.data.input.name : 'Guest';
          return Response.json({ greeting: `Hello, ${name}!` });
        });
      }

      return new Response('Not Found', { status: 404 });
    },
  });
});

afterAll(() => {
  server.stop();
});

const greetingSchema = z.object({
  greeting: z.string(),
});

const helloSchema = z.object({
  input: z.object({ name: z.string() }),
});

describe('GET /trpc/greetings', () => {
  it('should return greeting message', async () => {
    const res = await fetch(`${baseUrl}/trpc/greetings`);
    const json = greetingSchema.parse(await res.json());

    expect(res.status).toBe(200);
    expect(json.greeting).toBe('Hello from tRPC!');
  });
});

describe('POST /trpc/hello', () => {
  it('should return personalized greeting message', async () => {
    const res = await fetch(`${baseUrl}/trpc/hello`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ input: { name: 'Sohan' } }),
    });
    const json = greetingSchema.parse(await res.json());

    expect(res.status).toBe(200);
    expect(json.greeting).toBe('Hello, Sohan!');
  });
});
