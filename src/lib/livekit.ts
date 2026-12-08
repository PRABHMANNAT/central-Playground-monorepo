import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import { HttpError } from './errors';
import { meetingAvatarAttribute, type MeetingAvatar } from './meeting-avatars';
export function mediaConfig() {
  const url = process.env.LIVEKIT_URL,
    key = process.env.LIVEKIT_API_KEY,
    secret = process.env.LIVEKIT_API_SECRET;
  if (!url || !key || !secret)
    throw new HttpError(
      503,
      'Calling is not configured yet. Ask your administrator to connect LiveKit.',
    );
  if (
    process.env.NODE_ENV === 'production' &&
    (!url.startsWith('wss://') || secret === 'secret' || key === 'devkey')
  )
    throw new HttpError(503, 'Production calling needs secure LiveKit credentials.');
  return { url, key, secret };
}
export function roomService(requestTimeout?: number) {
  const { url, key, secret } = mediaConfig();
  return new RoomServiceClient(roomServiceUrl(url), key, secret, { requestTimeout });
}

function roomServiceUrl(url: string) {
  return process.env.LIVEKIT_INTERNAL_URL || url.replace(/^ws/, 'http');
}

export function localMediaServerStopped(error: unknown) {
  if (process.env.NODE_ENV === 'production' || !(error instanceof Error)) return false;
  const cause = error.cause;
  if (!cause || typeof cause !== 'object' || !('code' in cause) || cause.code !== 'ECONNREFUSED')
    return false;

  // A refused direct loopback connection means the server that hosts local calls is stopped.
  // A remote server or a separate control endpoint might still have connected participants.
  const url = process.env.LIVEKIT_URL;
  if (!url) return false;
  const publicEndpoint = URL.parse(url.replace(/^ws/, 'http'));
  const controlEndpoint = URL.parse(roomServiceUrl(url));
  return (
    !!publicEndpoint &&
    ['localhost', '127.0.0.1', '[::1]'].includes(publicEndpoint.hostname) &&
    publicEndpoint.origin === controlEndpoint?.origin
  );
}
export async function mediaToken(
  room: string,
  identity: string,
  name: string,
  avatar?: MeetingAvatar,
) {
  const { url, key, secret } = mediaConfig();
  const token = new AccessToken(key, secret, {
    identity,
    name,
    ttl: '2m',
    attributes: avatar ? { [meetingAvatarAttribute]: avatar } : undefined,
  });
  token.addGrant({
    room,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: false,
    canUpdateOwnMetadata: false,
  });
  return { token: await token.toJwt(), url };
}
