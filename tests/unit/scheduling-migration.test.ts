import { test, expect } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { schema } from '../../src/lib/schema';

test('scheduling migrates existing rooms without losing data and can run repeatedly', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      CREATE TABLE people(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT UNIQUE,password TEXT,account BOOLEAN NOT NULL DEFAULT FALSE);
      CREATE TABLE rooms(id TEXT PRIMARY KEY,title TEXT NOT NULL,host TEXT NOT NULL REFERENCES people(id),created BIGINT NOT NULL,ended BOOLEAN NOT NULL DEFAULT FALSE,locked BOOLEAN NOT NULL DEFAULT FALSE,lobby BOOLEAN NOT NULL DEFAULT TRUE,revision INTEGER NOT NULL DEFAULT 0,state JSONB NOT NULL);
      INSERT INTO people(id,name) VALUES('host','Host');
      INSERT INTO rooms(id,title,host,created,state) VALUES('existing','Existing meeting','host',1,'{}');
    `);
    await db.exec(schema);
    await db.exec(schema);
    expect((await db.query('SELECT title,scheduled_at FROM rooms')).rows).toEqual([
      { title: 'Existing meeting', scheduled_at: null },
    ]);
    const scheduledAt = Date.now() + 3600000;
    await db.query('UPDATE rooms SET scheduled_at=$1 WHERE id=$2', [scheduledAt, 'existing']);
    expect(
      Number(
        (await db.query<{ scheduled_at: number }>('SELECT scheduled_at FROM rooms')).rows[0]
          .scheduled_at,
      ),
    ).toBe(scheduledAt);
  } finally {
    await db.close();
  }
});
