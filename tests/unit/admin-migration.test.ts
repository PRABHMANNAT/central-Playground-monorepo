import { PGlite } from '@electric-sql/pglite';
import { expect, test } from 'vitest';
import { schema } from '../../src/lib/schema';

test('adds multiple administrators while preserving the original Playground SSO owner', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      CREATE TABLE people(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT UNIQUE,password TEXT,account BOOLEAN NOT NULL DEFAULT FALSE);
      CREATE TABLE meet_admin(singleton BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK(singleton),person TEXT UNIQUE NOT NULL REFERENCES people(id));
      INSERT INTO people(id,name,account) VALUES('legacy','Original Admin',TRUE),('second','Second Admin',TRUE),('third','Third Admin',TRUE);
      INSERT INTO meet_admin(person) VALUES('legacy');
    `);
    await db.exec(schema);
    await db.exec("INSERT INTO meet_admin(person) VALUES('second'),('third')");
    await db.exec(schema);
    const { rows } = await db.query('SELECT * FROM meet_admin ORDER BY person');
    expect(rows).toEqual([
      { person: 'legacy', playground_sso_owner: true },
      { person: 'second', playground_sso_owner: false },
      { person: 'third', playground_sso_owner: false },
    ]);
    await expect(
      db.query("UPDATE meet_admin SET playground_sso_owner=TRUE WHERE person='second'"),
    ).rejects.toMatchObject({ code: '23505' });
  } finally {
    await db.close();
  }
});
