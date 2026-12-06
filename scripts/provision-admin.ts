import { loadEnvConfig } from '@next/env';
import { store } from '../src/lib/db';
import { opaqueId } from '../src/lib/ids';
import { appOrigin } from '../src/lib/app-url';
import { hashPassword, verifyPassword } from '../src/lib/password';
import { loginCredentials, displayName } from '../src/lib/schemas';

async function main() {
  loadEnvConfig(process.cwd(), true);
  const args = process.argv.slice(2);
  const [usernameArg, nameArg] = args.filter((arg) => !arg.startsWith('--'));
  const local = args.includes('--local');
  const localDatabase =
    !process.env.DATABASE_URL &&
    process.env.VERCEL !== '1' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(new URL(appOrigin()).hostname);
  if (local && !localDatabase)
    throw new Error('--local requires a loopback app and embedded database.');
  const minimum = local ? 11 : 24;
  const password = process.env.MEET_ADMIN_PASSWORD;
  if (!usernameArg || !password || password.length < minimum)
    throw new Error(`Provide a username and a password of at least ${minimum} characters.`);
  const parsed = loginCredentials.safeParse({ username: usernameArg, password });
  if (!parsed.success || !parsed.data.username) throw new Error('Invalid admin credentials.');
  const username = parsed.data.username;
  const name = displayName.parse(nameArg ?? username);
  const hashed = await hashPassword(password);
  const database = await store();
  try {
    await database.transaction(async (db) => {
      await db.query('LOCK TABLE meet_admin IN EXCLUSIVE MODE');
      if (args.includes('--update-password')) {
        const [admin] = (
          await db.query<{ id: string; password: string | null }>(
            'SELECT p.id,p.password FROM people p JOIN meet_admin a ON a.person=p.id WHERE lower(p.username)=$1 FOR UPDATE OF p',
            [username],
          )
        ).rows;
        if (!admin) throw new Error('No administrator has that username.');
        if (!(await verifyPassword(password, admin.password ?? ''))) {
          await db.query('UPDATE people SET password=$1 WHERE id=$2', [hashed, admin.id]);
          await db.query('DELETE FROM sessions WHERE person=$1', [admin.id]);
        }
        return;
      }
      const id = opaqueId();
      const inserted = await db.query(
        'INSERT INTO people(id,name,username,password,account) VALUES($1,$2,$3,$4,TRUE) ON CONFLICT DO NOTHING RETURNING id',
        [id, name, username, hashed],
      );
      if (!inserted.rows.length)
        throw new Error(
          'That username already exists. Existing accounts are never promoted by this command.',
        );
      await db.query(
        'INSERT INTO meet_admin(person,playground_sso_owner) VALUES($1,NOT EXISTS(SELECT 1 FROM meet_admin))',
        [id],
      );
    });
  } finally {
    await database.close();
  }
  console.log('Meet administrator credentials set for ' + username + '.');
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Admin provisioning failed.');
  process.exitCode = 1;
});
