import "server-only";

const origin = process.env.FOUNDER_PRODUCT_ORIGIN;
export const localFounderMode = process.env.NODE_ENV === "development"
  && process.env.LOCAL_FOUNDER_ACCOUNTS === "true" && /^http:\/\/localhost:\d+$/.test(origin ?? "");
export type JoinRole = "founder" | "tester";
export const connected = Boolean(origin);

export function setupPath(fromDemo: boolean, next = "", role?: JoinRole, referral = "") {
  const params = new URLSearchParams();
  if (fromDemo) params.set("question", "signup");
  if (next) params.set("next", next);
  if (referral) params.set("ref", referral);
  if (role) params.set("join", role);
  return "/setup" + (params.size ? "?" + params : "");
}

export function localStart(fromDemo: boolean, next = "") {
  return localFounderMode ? new URL(setupPath(fromDemo, next), origin).href : null;
}

function handoff(path: string, join: boolean, fromDemo: boolean, role: JoinRole, next: string, referral: string) {
  if (!origin || localFounderMode) return null;
  const target = new URL(path, origin);
  target.searchParams.set("next", setupPath(fromDemo, next, join ? role : undefined, referral));
  if (join) {
    target.searchParams.set("workspace", role);
    target.searchParams.set("mode", "signup");
  }
  return target.href;
}

export function productLogin(join: boolean, fromDemo: boolean, role: JoinRole = "founder", next = "", referral = "") {
  return handoff("/student/login", join, fromDemo, role, next, referral);
}

export function productGoogleLogin(fromDemo: boolean, join = true, role: JoinRole = "founder", next = "", referral = "") {
  return handoff("/auth/google", join, fromDemo, role, next, referral);
}
