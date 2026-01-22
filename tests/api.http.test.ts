/// <reference lib="dom" />
import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import type { AppRouter } from '../src/router';
import { appRouter } from '../src/router';

let server: ReturnType<typeof Bun.serve>;
let trpc: ReturnType<typeof createTRPCProxyClient<AppRouter>>;
const baseUrl = 'http://localhost:3000';

beforeAll(() => {
  server = Bun.serve({
    port: 3000,
    fetch(req) {
      const url = new URL(req.url);

      if (url.pathname.startsWith('/trpc')) {
        return fetchRequestHandler({
          endpoint: '/trpc',
          req,
          router: appRouter,
          createContext: () => ({}),
        });
      }

      return new Response('Not Found', { status: 404 });
    },
  });

  trpc = createTRPCProxyClient<AppRouter>({
    links: [httpBatchLink({ url: `${baseUrl}/trpc`, fetch: fetch as any })],
  });
});

afterAll(() => {
  server.stop();
});

describe('tRPC test endpoints', () => {
  it('GET /trpc/greetings returns greeting', async () => {
    const res = await trpc.greetings.query();

    expect(res).toBe('Hello from tRPC!');
  });

  it('POST /trpc/hello returns personalized greeting', async () => {
    const res = await trpc.hello.mutate({ name: 'Sohan' });

    expect(res.greeting).toBe('Hello, Sohan!');
  });
});

describe('tRPC CRUD endpoints', () => {
  let userId: number;
  type UserRecord = { id: number; name: string; email: string };

  it('creates a user', async () => {
    const res = await trpc.createUser.mutate({
      name: 'Sohan',
      email: `sohan+${Date.now()}@example.com`,
    });

    userId = Number(res.id);

    expect(userId).toBeGreaterThan(0);
    expect(res.name).toBe('Sohan');
  });

  it('returns all users', async () => {
    const res = (await trpc.getUsers.query()) as unknown as UserRecord[];

    expect(Array.isArray(res)).toBe(true);
    expect(res.some((u) => Number(u.id) === userId)).toBe(true);
  });

  it('returns a user by id', async () => {
    const res = (await trpc.getUserById.query({ id: userId })) as UserRecord | undefined;

    expect(res).toBeTruthy();
    expect(res?.id).toBe(userId);
    expect(res?.name).toBe('Sohan');
  });

  it('updates a user', async () => {
    const updatedEmail = `sohan.updated+${Date.now()}@example.com`;
    const updateRes = await trpc.updateUser.mutate({
      id: userId,
      name: 'Sohan Updated',
      email: updatedEmail,
    });

    expect(updateRes.success).toBe(true);

    const user = (await trpc.getUserById.query({ id: userId })) as UserRecord | undefined;
    expect(user?.name).toBe('Sohan Updated');
    expect(user?.email).toBe(updatedEmail);
  });

  it('deletes a user', async () => {
    const res = await trpc.deleteUser.mutate({ id: userId });

    expect(res.success).toBe(true);

    const user = (await trpc.getUserById.query({ id: userId })) as UserRecord | undefined;
    expect(user).toBeNull();
  });
});
