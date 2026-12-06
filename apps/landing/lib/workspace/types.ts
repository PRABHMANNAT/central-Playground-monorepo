export const stages = ["To investigate", "Testing", "Decided"] as const;
export const outcomes = [
  "Build",
  "Change direction",
  "Stop",
  "Need more evidence",
] as const;
export type Stage = (typeof stages)[number];
export type Question = {
  id: string;
  title: string;
  stage: Stage;
  evidence: string;
  review_date: string | null;
  outcome: string;
  reason: string;
};
export type FormReply = { error?: string; saved?: boolean; first?: boolean };
export const signupQuestion = "Can a first-time visitor get through signup?";
