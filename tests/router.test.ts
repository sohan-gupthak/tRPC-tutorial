import { describe, it, expect, beforeEach } from 'bun:test';
import { appRouter } from '../src/router';
import { db } from '../db/db';

const caller = appRouter.createCaller({});

type UserRecord = { id: number; name: string; email: string };

const resetDatabase = () => {
  db.prepare('DELETE FROM users').run();
};

describe('tRPC API Tests', () => {
  beforeEach(() => {
    resetDatabase();
  });

  it('greetings query returns hello message', async () => {
    const res = await caller.greetings();
    expect(res).toBe('Hello from tRPC!');
  });

  it('hello mutation returns personalized greeting', async () => {
    const res = await caller.hello({ name: 'Sohan' });
    expect(res).toEqual({ greeting: 'Hello, Sohan!' });
  });

  it('createUser creates a new user', async () => {
    const user = await caller.createUser({
      name: 'sohan',
      email: 'sohan@example.com',
    });

    expect(user).toHaveProperty('id');
    expect(user.email).toBe('sohan@example.com');
  });

  it('getUsers returns all users', async () => {
    await caller.createUser({
      name: 'sohan',
      email: 'sohan@example.com',
    });

    const users = await caller.getUsers();
    expect(users.length).toBe(1);
  });

  it('getUserById returns a single user', async () => {
    const created = await caller.createUser({
      name: 'sohan',
      email: 'sohan@example.com',
    });

    const user = (await caller.getUserById({
      id: Number(created.id),
    })) as UserRecord;

    expect(user.name).toBe('sohan');
  });

  it('getUserById returns null for non-existing user', async () => {
    const user = await caller.getUserById({ id: 99999 });
    expect(user).toBeNull();
  });

  it('updateUser updates name and email', async () => {
    const created = await caller.createUser({
      name: 'Old Name',
      email: 'old@example.com',
    });

    await caller.updateUser({
      id: Number(created.id),
      name: 'New Name',
      email: 'new@example.com',
    });

    const updated = (await caller.getUserById({
      id: Number(created.id),
    })) as UserRecord;

    expect(updated.name).toBe('New Name');
  });

  it('updateUser throws if nothing is provided', async () => {
    const created = await caller.createUser({
      name: 'No Update',
      email: 'noupdate@example.com',
    });

    await expect(caller.updateUser({ id: Number(created.id) } as any)).rejects.toThrow(
      'Nothing to update',
    );
  });

  it('deleteUser deletes a user', async () => {
    const created = await caller.createUser({
      name: 'Delete Me',
      email: 'delete@example.com',
    });

    await caller.deleteUser({ id: Number(created.id) });

    const deleted = await caller.getUserById({
      id: Number(created.id),
    });

    expect(deleted).toBeNull();
  });
});
