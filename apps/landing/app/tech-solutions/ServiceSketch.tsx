import { useId } from "react";

const drawings = {
  website: <><path d="m9 12 47 1-1 34-45-.4L9 12ZM11 23l43 .4M15 18h1m6 0h1m6 0h1M24 52l17 .4M32 47l-.3 5" /><path d="m23 31-6 5 6 5m18-10 6 5-6 5m-7-12-4 14" /></>,
  store: <><path d="m13 24 38-1 3 33-43-1 2-31ZM22 25l-.5-8c0-15 23-14 23 0l-.3 8" /><path d="m25 39 6 6 11-13M15 28l-.5 7M48 48l.2 4" /></>,
  software: <><path d="m8 20 24-12 25 12-24 13L8 20Zm1 0 1 27 23 12 23-12 1-27M33 33v26" /><path d="m24 18-5 3 5 3m17-7 6 3-6 4M28 39l-8-4m20 15 8-4" /></>,
  ai: <><path d="M16 21c0-5 5-8 9-8l19 .4c5 0 9 3 9 8l-.3 25c0 5-4 8-9 8l-21-.5c-5 0-8-3-8-8L16 21ZM15 28l-7 .3v14l7-.3M53 28l7 .3v14l-7-.4M34 13l-.3-7m-5 0h10" /><path d="m25 28-.2 8m17-8-.2 8M27 44c4 3 10 3 15-.2" /></>,
  voice: <><path d="M15 10c-3 0-8 8-6 17 4 17 19 29 34 29 8 0 14-6 13-10l-13-8-7 7c-10-4-15-10-18-19l6-6-9-10Z" /><path d="M37 10c9 1 16 8 17 17M37 18c5 0 8 4 9 9" /></>,
  automation: <><path d="m10 11 17 .4-.4 17-17-.4L10 11Zm29 25 18 .5-.5 18-18-.4.5-18ZM35 17l16 .4-.3 10M46 24l5 5 5-5M14 38l-.4 10 16 .2m-5-5 6 5-6 5" /><path d="m20 14-6 8h6l-2 5m25 16 4 4 6-7" /></>,
  dashboard: <><path d="m8 11 49 1-.5 43-48-.5L8 11ZM9 23l47 .2M14 17h1m5 0h1" /><path d="m16 31 11 .2-.2 15-11-.2L16 31Zm19 0h14M35 38l14-.2M35 46l10 .2" /></>,
  integration: <><path d="M19 8v14m20-14-.3 14M12 23l36 .3-.4 12c0 10-8 16-18 16S12 45 12 35V23ZM30 51l-.3 8" /><path d="m48 31 10-.2M7 30H3M20 35l5 5 12-12" /></>,
  portfolio: <><path d="m11 10 43 1-.5 44-43-.5L11 10ZM16 16l32 .4-.4 32-32-.5.4-32Z" /><path d="m18 43 9-13 8 9 7-8 5 12M38 23c0 5-7 5-7 0s7-5 7 0Z" /></>,
  growth: <><path d="m9 55 49-.5M15 49l-.2-13 9-.2.3 13M32 49l.2-22 9 .2-.2 22M48 49l.2-35 9 .3-.2 35" /><path d="m8 27 15-12 12 5L52 6m-10 0 11-.2-.2 10" /></>,
  mobile: <><path d="m22 7 24 .5c4 0 6 3 6 6l-.6 42c0 4-2 6-6 6l-23-.5c-4 0-6-2-6-6l.4-42c0-4 2-6 5-6ZM18 47l33 .3" /><path d="m28 13 12 .2M30 54l7 .2M26 32l5 5 12-13" /></>,
  design: <><path d="m11 51 5-17L43 7l13 13-28 27-17 4ZM17 35l11 12M37 13l13 13M12 51l9-3-6-6" /><path d="m42 43 11 .2m-5-6h12M12 10v12m-6-6h12" /></>,
};

export type CapabilityMarkName = keyof typeof drawings;

export default function ServiceSketch({ name }: { name: CapabilityMarkName }) {
  const filter = useId();
  return (
    <svg viewBox="0 0 68 64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <defs><filter id={filter} x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="8" result="grain" /><feDisplacementMap in="SourceGraphic" in2="grain" scale=".65" xChannelSelector="R" yChannelSelector="G" /></filter></defs>
      <g filter={`url(#${filter})`}>{drawings[name]}</g>
      <g opacity=".2" strokeWidth=".75" transform="translate(.65 -.4)">{drawings[name]}</g>
    </svg>
  );
}
