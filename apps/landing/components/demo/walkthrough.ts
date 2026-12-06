import { productOrigin } from "@/lib/application-links";
export const views = ["market", "theatre", "people", "decisions"] as const;
export type DemoView = typeof views[number];
export const findings = ["signup-label", "signup-handoff"] as const;
export type FindingId = typeof findings[number];

export function parseView(value?: string): DemoView {
  return views.find((view) => view === value) ?? "theatre";
}

export function parseFinding(value?: string): FindingId {
  return value === "signup-handoff" ? value : "signup-label";
}

export const viewCopy = {
  market: {
    label: "Market research",
    title: "Market comparison",
    question: "What else do job seekers use to prepare for an interview?",
    answer: "I compared two public product pages. Both help people prepare an answer. The difference is where the practice begins.",
  },
  theatre: {
    label: "Simulation Theatre",
    title: "Website findings",
    question: "Can a first-time visitor get through signup?",
    answer: "I found two points worth checking. Select a finding to see where it appears on the signup page.",
  },
  people: {
    label: "Human research",
    title: "Interview brief",
    question: "Who could tell us whether that matters?",
    answer: "Start with people preparing for an interview who recently bought or tried a career tool. Ask them to show you what they do.",
  },
  decisions: {
    label: "Decision board",
    title: "This week’s decisions",
    question: "What should we do before the next pilot?",
    answer: "Keep the field labels visible, then watch someone try the form. The test stays open until you have evidence from a customer.",
  },
} as const;

export const evidence = {
  "signup-label": {
    short: "Field labels disappear",
    title: "Signup field labels disappear on entry",
    aria: "Inspect signup label",
    observation: "The name, email and password fields use placeholders. Once a value is entered, the visible reminder of what belongs there disappears.",
    action: "Keep a visible label beside each field and check the form after autofill.",
    at: 8,
  },
  "signup-handoff": {
    short: "Selected pass is missing",
    title: "Signup loses the selected pass",
    aria: "Inspect offer handoff",
    observation: "The paid offers lead to the same signup screen. The destination doesn’t name the pass the visitor chose.",
    action: "Carry the selected pass through to signup and show its duration before account creation.",
    at: 14,
  },
} as const;

export const captureDate = "2 December 2026";
export const reviewSource = `${productOrigin}/founder/research`;
export const signupSource = "https://jobpitch.studio/login?mode=signup&next=/onboard/upload";
