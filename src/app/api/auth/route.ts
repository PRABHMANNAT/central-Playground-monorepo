import { api, body, sameOrigin } from '@/lib/http';
import { credentials, loginCredentials } from '@/lib/schemas';
import { hashPassword, verifyPassword } from '@/lib/password';
import { createSession, revokeSession, currentPerson } from '@/lib/session';
import { query, transaction } from '@/lib/db';
import { opaqueId, digest } from '@/lib/ids';
import { limit } from '@/lib/rate-limit';
import { invariant } from '@/lib/errors';
export const POST = (req: Request) =>
  api(async () => {
    sameOrigin(req);
    const raw = await body(req);
    const input = (raw.mode === 'register' ? credentials : loginCredentials).parse(raw);
    const identifier = input.username ?? input.email!;
    await limit('auth:' + digest(identifier), 10);
    await limit('auth-global', 200);
    if (raw.mode === 'register') {
      const name = input.name ?? input.username;
      invariant(name, 400, 'Enter your name.');
      const previous = await currentPerson();
      const id = previous && !previous.account ? previous.id : opaqueId();
      const hash = await hashPassword(input.password);
      try {
        await transaction(async (db) => {
          if (previous && !previous.account) {
            const result = await db.query(
              'UPDATE people SET email=$1,username=$2,password=$3,name=$4,account=TRUE WHERE id=$5 AND NOT account RETURNING id',
              [input.email ?? null, input.username ?? null, hash, name, id],
            );
            invariant(result.rows.length, 409, 'This account was already created. Try signing in.');
          } else {
            await db.query(
              'INSERT INTO people(id,name,email,username,password,account) VALUES($1,$2,$3,$4,$5,TRUE)',
              [id, name, input.email ?? null, input.username ?? null, hash],
            );
          }
        });
      } catch (error) {
        if (error && typeof error === 'object' && 'code' in error && error.code === '23505')
          invariant(false, 409, 'That username or email is already in use. Try signing in.');
        throw error;
      }
      await revokeSession();
      await createSession(id);
      return { person: { id, name, account: true } };
    }
    const [user] = await query<{ id: string; name: string; password: string; admin: boolean }>(
      `SELECT p.id,p.name,p.password,EXISTS(SELECT 1 FROM meet_admin a WHERE a.person=p.id) AS admin
       FROM people p WHERE ${input.username ? 'lower(p.username)' : 'p.email'}=$1`,
      [identifier],
    );
    invariant(
      user && (await verifyPassword(input.password, user.password || '')),
      401,
      'Username or password is incorrect.',
    );
    const admin = Boolean(user.admin && input.username);
    invariant(
      raw.adminOnly !== true || admin,
      403,
      'This account does not have administrator access.',
    );
    await revokeSession();
    await createSession(user.id, admin);
    return {
      person: { id: user.id, name: user.name, account: true, ...(admin && { admin: true }) },
    };
  });
