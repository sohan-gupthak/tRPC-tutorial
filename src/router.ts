import { z } from 'zod';
import { router, publicProcedure } from './trpc';
import { db } from '../db/db';
import { createUserSchema, updateUserSchema } from '../schemas/user';

export const appRouter = router({
  // ------- Test Endpoints -------
  greetings: publicProcedure.query(() => {
    return 'Hello from tRPC!';
  }),

  hello: publicProcedure.input(z.object({ name: z.string() })).mutation(({ input }) => {
    const userName = input.name ?? 'world';

    return {
      greeting: `Hello, ${userName}!`,
    };
  }),

  // ------- CRUD Endpoints -------
  createUser: publicProcedure.input(createUserSchema).mutation(({ input }) => {
    const { name, email } = input;

    const stmt = db.prepare('INSERT INTO users (name, email) VALUES (?, ?)');
    const result = stmt.run(name, email);

    return {
      id: result.lastInsertRowid,
      name,
      email,
    };
  }),

  getUsers: publicProcedure.query(() => {
    const stmt = db.prepare('SELECT * FROM users');
    const users = stmt.all();

    return users;
  }),

  getUserById: publicProcedure.input(z.object({ id: z.number() })).query(({ input }) => {
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    const user = stmt.get(input.id);

    return user;
  }),

  updateUser: publicProcedure.input(updateUserSchema).mutation(({ input }) => {
    const { id, name, email } = input;
    const fields = [];
    const values: any[] = [];

    if (name) {
      fields.push('name = ?');
      values.push(name);
    }
    if (email) {
      fields.push('email = ?');
      values.push(email);
    }

    if (fields.length === 0) {
      throw new Error('Nothing to update');
    }

    values.push(id);

    const stmt = db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`);

    stmt.run(...values);

    return { success: true };
  }),

  deleteUser: publicProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => {
    const stmt = db.prepare('DELETE FROM users WHERE id = ?');
    stmt.run(input.id);

    return { success: true };
  }),
});

export type AppRouter = typeof appRouter;
