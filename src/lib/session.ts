import { cookies } from 'next/headers';
import { query, transaction } from './db';
import { opaqueId, digest } from './ids';
import { HttpError } from './errors';
import type { Person } from './types';
const cookie = 'pg_meet_session';
export async function sessionHash() {
  const value = (await cookies()).get(cookie)?.value;
  return value ? digest(value) : null;
}
const playgroundAvatarAccounts = ['playgroundprabh', 'playgroundveer', 'playgroundadi'];
export async function currentPerson(): Promise<Person | null> {
  const value = (await cookies()).get(cookie)?.value;
  if (!value) return null;
  const [person] = await query<{
    id: string;
    name: string;
    account: boolean;
    admin: boolean;
    playgroundAvatarAccount: boolean;
  }>(
    `SELECT p.id,p.name,p.account,
      s.admin_password AND EXISTS(SELECT 1 FROM meet_admin a WHERE a.person=p.id) AS admin,
      lower(p.username)=ANY($3::text[]) AS "playgroundAvatarAccount"
     FROM people p JOIN sessions s ON s.person=p.id WHERE s.hash=$1 AND s.expires>$2 AND p.suspended_at IS NULL`,
    [digest(value), Date.now(), playgroundAvatarAccounts],
  );
  if (!person) return null;
  const { id, name, account, admin, playgroundAvatarAccount } = person;
  return {
    id,
    name,
    account,
    ...(admin && { admin: true }),
    ...(admin && playgroundAvatarAccount && { playgroundAvatars: true }),
  };
}
export async function requirePerson() {
  const person = await currentPerson();
  if (!person) throw new HttpError(401, 'Please enter your name to continue.');
  return person;
}
export async function createSession(person: string, adminPassword = false) {
  const raw = opaqueId();
  const expires = Date.now() + 7 * 86400000;
  await transaction(async (db) => {
    const result = await db.query<{ account: boolean }>(
      'SELECT account FROM people WHERE id=$1 AND suspended_at IS NULL FOR UPDATE',
      [person],
    );
    if (!result.rows.length) throw new HttpError(403, 'This account is suspended.');
    await db.query('INSERT INTO sessions(hash,person,expires,admin_password) VALUES($1,$2,$3,$4)', [
      digest(raw),
      person,
      expires,
      adminPassword,
    ]);
    if (result.rows[0].account) {
      await db.query('UPDATE people SET last_sign_in=$2 WHERE id=$1', [person, Date.now()]);
    }
  });
  (await cookies()).set(cookie, raw, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 86400,
  });
}
export async function revokeSession() {
  const jar = await cookies();
  const raw = jar.get(cookie)?.value;
  if (raw) await query('DELETE FROM sessions WHERE hash=$1', [digest(raw)]);
  jar.delete(cookie);
}
