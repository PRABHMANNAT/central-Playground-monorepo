/** Original pen drawings for the homepage's research activities. */
const drawings = {
  compass: <>
    <path d="M34 7C19 6 8 17 8.5 32c.4 15 12 25 26 25 14-.3 25-12 24-26C57.5 17 48 7.5 34 7ZM43 22l-6 17-16 5 6-17 16-5Z" />
    <path d="m28 28 8 9M34 11l-.2 4M13 32h4m17 19v-4m20-15-4 .3" />
  </>,
  interview: <>
    <path d="m8 14 35 .7-.8 29-34-.6L8 14ZM43 24l15-8-.5 28-15-9M14 49l22 .5M24 44l-.3 5" />
    <path d="M16 23c1-6 12-6 12 1s-12 8-12-1ZM12 37c1-8 19-8 20 .2" />
  </>,
  archive: <>
    <path d="m7 14 50-1 1 11-50 1-1-11ZM12 25l2 30 38-1 2-30M26 33l15-.3.2 7-15 .3-.2-7Z" />
    <path d="m12 9 40-.5M19 49l27-1" />
  </>,
  workspace: <>
    <path d="m8 11 48 .5 1 43-49-.5V11ZM8 22l48-.5M22 23l-.5 30" />
    <path d="m14 16 1 .2m5-.2 1 .1m5-.1 1 .2M29 32l18-.3m-18 7 13 .5m-13 7 18 .1M13 30l3 .2m-3 7 3-.1" />
  </>,
  audience: <>
    <path d="M22 28c-6 .7-10-3.8-9.5-9.3.6-6.3 5.8-9.5 11.1-8 5.4 1.6 7.2 7.7 4.8 12.3-1.3 2.6-3.4 4.2-6.4 5ZM6 53c.6-11.9 6.1-18.1 16-17.8 10 .2 15.1 6.7 15.7 17.1M40 31c5.5-.8 9 3.8 8.3 8.4M43 45c7.4-.4 12.5 3.7 13.3 10" />
    <path d="m36 8 20 1-.7 16-7.2-.3-6.1 5 .4-5.5-6.9-.6.5-15.6ZM41 15l9 .5m-9 4 5 .4" />
  </>,
  market: <>
    <path d="M37 8C25 5 14 12 13.1 23.8c-.9 11.6 7.4 20.3 18.5 19.8 11.7-.5 20-9.5 18.3-20.6-.9-6.3-5.3-12.1-12.9-15ZM45 39l12 14c1.7 2-.8 5.6-3.2 3.6L41.7 43" />
    <path d="m22 32 .3-7.8m8 8 .1-13.8m8.2 13-.3-10.5M20 18c2-3.4 5.5-5 9-5.1M5 18l3 1M40 3l1-2" />
  </>,
  test: <>
    <path d="m24 7 17 .5m-14 1 .3 13.2L12 47.3c-2.5 4.4.2 8.4 5.4 8.2l31-.4c5.1-.1 7.2-4.7 4.4-8.7L37.5 22l.1-13.3M22 33c8 3 12-2.6 21 .5" />
    <path d="m24 44 6 5 11-12M13 10l-1.5 4.5L7 16l4.8 1.5 1.8 4.7 1.2-4.8 4.3-1.7-4.6-1.2L13 10ZM48 11l3-3m0 12 4 1" />
  </>,
  pilot: <>
    <path d="m8 27 48-17-14 44-11-19-23-8ZM31 35l25-25M23 32l-2 13 9-9M8 46l-3 5m10-2-4 8" />
    <path d="m15 26 18-6m9 22 4-13" />
  </>,
  next: <>
    <path d="M8 52c-5-8 6-15 16-12 12 4 16-1 13-7-3.5-7-20-4-17-14 1.5-5 6-6.4 15-6M29 6l9 6-8 7M47 56l.7-29m0 1c6-4 9 4 15 .3l-1 12c-6 3-9-4-14 .2" />
    <path d="m7 58 3 .3m4-2 2-1M43 57l10-.2" />
  </>,
};

export function SketchIcon({ kind }: { kind: keyof typeof drawings }) {
  const texture = `pen-${kind}`;
  return <svg viewBox="0 0 68 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <defs><filter id={texture} x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="8" result="grain" /><feDisplacementMap in="SourceGraphic" in2="grain" scale=".65" xChannelSelector="R" yChannelSelector="G" /></filter></defs>
    <g filter={`url(#${texture})`}>{drawings[kind]}</g>
    <g opacity=".2" strokeWidth=".75" transform="translate(.65 -.4)">{drawings[kind]}</g>
  </svg>;
}
