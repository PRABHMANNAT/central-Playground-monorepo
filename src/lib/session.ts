import { cookies } from 'next/headers';
import { query } from './db';
import { opaqueId, digest } from './ids';
import { HttpError } from './errors';
import type { Person } from './types';
const cookie = 'pg_meet_session';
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
     FROM people p JOIN sessions s ON s.person=p.id WHERE s.hash=$1 AND s.expires>$2`,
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
  await query('INSERT INTO sessions(hash,person,expires,admin_password) VALUES($1,$2,$3,$4)', [
    digest(raw),
    person,
    expires,
    adminPassword,
  ]);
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
