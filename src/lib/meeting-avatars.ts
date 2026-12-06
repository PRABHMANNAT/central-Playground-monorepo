const collections = [
  { id: 'notion', label: 'Sketchbook', description: 'Clean ink portraits', count: 15 },
  { id: 'memo', label: 'Memo portraits', description: 'Expressive character faces', count: 35 },
  { id: '3d', label: '3D Studio', description: 'Soft sculpted characters', count: 5 },
  { id: 'vibrent', label: 'Vibrant color', description: 'Bold illustrated portraits', count: 27 },
  { id: 'teams', label: 'Team portraits', description: 'Friendly everyday faces', count: 9 },
  { id: 'toon', label: 'Toon characters', description: 'Playful cartoon personalities', count: 10 },
  {
    id: 'upstream',
    label: 'Modern portraits',
    description: 'Simple shapes and bright color',
    count: 22,
  },
] as const;

export type MeetingAvatar = `${(typeof collections)[number]['id'] | 'playground'}_${number}`;
export const meetingAvatarAttribute = 'meetingAvatar';

const vibrantPortraits = [
  { id: 'vibrent_29', label: 'Australian avatar' },
  { id: 'vibrent_30', label: 'British avatar' },
  { id: 'vibrent_31', label: 'Indian avatar' },
] as const satisfies readonly { id: MeetingAvatar; label: string }[];

const additions: Partial<
  Record<(typeof collections)[number]['id'], { id: MeetingAvatar; label: string }[]>
> = {
  notion: [
    { id: 'notion_16', label: 'Sikh sketch · Friendly wave' },
    { id: 'notion_17', label: 'Sikh sketch · Round glasses' },
  ],
  '3d': [
    { id: '3d_6', label: '3D portrait · Curls and coral' },
    { id: '3d_7', label: '3D portrait · Silver hair and glasses' },
    { id: '3d_8', label: 'Sikh 3D portrait · Indigo turban' },
    { id: '3d_9', label: 'Sikh 3D portrait · Saffron turban' },
  ],
  vibrent: [{ id: 'vibrent_28', label: 'Sikh color portrait' }],
};

export const avatarCollections = collections.map(({ id, label, description, count }) => ({
  id,
  label,
  description,
  options: [
    ...(id === 'vibrent' ? vibrantPortraits : []),
    ...Array.from({ length: count }, (_, index) => ({
      id: `${id}_${index + 1}` as MeetingAvatar,
      label: `${label} ${index + 1}`,
    })),
    ...(additions[id] ?? []),
  ],
}));

export const playgroundAvatarCollection = {
  id: 'playground',
  label: 'Playground logo',
  description: 'Admin collection',
  options: [
    { id: 'playground_1', label: 'Ink · Black logo on white' },
    { id: 'playground_2', label: 'Reverse · White logo on black' },
    { id: 'playground_3', label: 'Acid · Lime logo on forest green' },
    { id: 'playground_4', label: 'Field · Forest green logo on lime' },
    { id: 'playground_5', label: 'Onyx · 3D black logo' },
    { id: 'playground_6', label: 'Porcelain · 3D white logo' },
    { id: 'playground_7', label: 'Chrome · 3D silver logo' },
    { id: 'playground_8', label: 'Jade · 3D green logo' },
  ],
} as const satisfies {
  id: string;
  label: string;
  description: string;
  options: readonly { id: MeetingAvatar; label: string }[];
};

const playgroundAvatarIds = new Set<string>(playgroundAvatarCollection.options.map(({ id }) => id));
const avatarIds = new Set<string>(
  avatarCollections.flatMap(({ options }) => options.map(({ id }) => id)),
);

export function isPlaygroundAvatar(value: unknown): value is `playground_${number}` {
  return typeof value === 'string' && playgroundAvatarIds.has(value);
}

export function isMeetingAvatar(value: unknown): value is MeetingAvatar {
  return typeof value === 'string' && (avatarIds.has(value) || isPlaygroundAvatar(value));
}

export function meetingAvatarSrc(avatar: MeetingAvatar) {
  return `/meeting-avatars/${avatar}.png`;
}
