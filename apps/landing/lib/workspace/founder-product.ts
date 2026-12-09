import "server-only";

const origin = process.env.FOUNDER_PRODUCT_ORIGIN;
export const localFounderMode = process.env.NODE_ENV === "development"
  && process.env.LOCAL_FOUNDER_ACCOUNTS === "true" && /^http:\/\/localhost:\d+$/.test(origin ?? "");
export const founderStart = origin ? new URL("/founder/start", origin).toString() : null;

export function productLogin(join: boolean, fromDemo: boolean) {
  if (!origin || localFounderMode) return null;
  const target = new URL("/student/login", origin);
  target.searchParams.set("workspace", "founder");
  target.searchParams.set("next", "/founder/start" + (fromDemo ? "?question=signup" : ""));
  if (join) target.searchParams.set("mode", "signup");
  return target.toString();
}

export function productGoogleLogin(fromDemo: boolean) {
  if (!origin || localFounderMode) return null;
  const target = new URL("/auth/google", origin);
  target.searchParams.set("next", "/founder/start" + (fromDemo ? "?question=signup" : ""));
  return target.toString();
}
