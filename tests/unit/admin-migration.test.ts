import { PGlite } from '@electric-sql/pglite';
import { expect, test } from 'vitest';
import { schema } from '../../src/lib/schema';

test('preserves administrator memberships and requires a fresh password login for older sessions', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      CREATE TABLE people(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT UNIQUE,password TEXT,account BOOLEAN NOT NULL DEFAULT FALSE);
      CREATE TABLE meet_admin(singleton BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK(singleton),person TEXT UNIQUE NOT NULL REFERENCES people(id));
      CREATE TABLE sessions(hash TEXT PRIMARY KEY,person TEXT NOT NULL REFERENCES people(id),expires BIGINT NOT NULL);
      INSERT INTO people(id,name,account) VALUES('legacy','Original Admin',TRUE),('second','Second Admin',TRUE),('third','Third Admin',TRUE);
      INSERT INTO meet_admin(person) VALUES('legacy');
      INSERT INTO sessions VALUES('old-session','legacy',9999999999999);
    `);
    await db.exec(schema);
    await db.exec("INSERT INTO meet_admin(person) VALUES('second'),('third')");
    await db.exec(schema);
    const { rows } = await db.query('SELECT * FROM meet_admin ORDER BY person');
    expect(rows).toEqual([{ person: 'legacy' }, { person: 'second' }, { person: 'third' }]);
    expect((await db.query('SELECT admin_password FROM sessions')).rows).toEqual([
      { admin_password: false },
    ]);
  } finally {
    await db.close();
  }
});
