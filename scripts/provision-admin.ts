import { loadEnvConfig } from '@next/env';
import { store } from '../src/lib/db';
import { opaqueId } from '../src/lib/ids';
import { hashPassword } from '../src/lib/password';
import { credentials, displayName } from '../src/lib/schemas';

async function main() {
  loadEnvConfig(process.cwd(), true);
  const [usernameArg, nameArg] = process.argv.slice(2);
  const password = process.env.MEET_ADMIN_PASSWORD;
  if (!usernameArg || !password || password.length < 24)
    throw new Error('Provide a username and a generated password of at least 24 characters.');
  const parsed = credentials.safeParse({ username: usernameArg, password });
  if (!parsed.success || !parsed.data.username) throw new Error('Invalid admin credentials.');
  const username = parsed.data.username;
  const name = displayName.parse(nameArg ?? username);
  const hashed = await hashPassword(password);
  const database = await store();
  try {
    await database.transaction(async (db) => {
      await db.query('LOCK TABLE meet_admin IN EXCLUSIVE MODE');
      if ((await db.query('SELECT 1 FROM meet_admin')).rows.length)
        throw new Error('A Meet administrator already exists.');
      const id = opaqueId();
      const inserted = await db.query(
        'INSERT INTO people(id,name,username,password,account) VALUES($1,$2,$3,$4,TRUE) ON CONFLICT DO NOTHING RETURNING id',
        [id, name, username, hashed],
      );
      if (!inserted.rows.length)
        throw new Error(
          'That username already exists. Existing accounts are never promoted by this command.',
        );
      await db.query('INSERT INTO meet_admin(person) VALUES($1)', [id]);
    });
  } finally {
    await database.close();
  }
  console.log('Meet administrator created for ' + username + '.');
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Admin provisioning failed.');
  process.exitCode = 1;
});
