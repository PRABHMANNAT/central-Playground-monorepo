import { test, expect } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { schema } from '../../src/lib/schema';
test('username migration preserves email accounts and enforces case-insensitive uniqueness', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      CREATE TABLE people(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT UNIQUE,password TEXT,account BOOLEAN NOT NULL DEFAULT FALSE);
      INSERT INTO people(id,name,email,password,account) VALUES('legacy','Legacy','legacy@example.test','existing-hash',TRUE);
    `);
    await db.exec(schema);
    await db.exec(schema);
    expect((await db.query('SELECT email,password,username FROM people')).rows).toEqual([
      { email: 'legacy@example.test', password: 'existing-hash', username: null },
    ]);
    await db.query('INSERT INTO people(id,name,username) VALUES($1,$2,$3)', ['one', 'One', 'sam']);
    await expect(
      db.query('INSERT INTO people(id,name,username) VALUES($1,$2,$3)', ['two', 'Two', 'SAM']),
    ).rejects.toMatchObject({ code: '23505' });
    expect((await db.query('SELECT id FROM people')).rows).toHaveLength(2);
  } finally {
    await db.close();
  }
});
