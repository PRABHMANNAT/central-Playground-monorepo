export const meetUrl = new URL(
  "/", process.env.NEXT_PUBLIC_MEET_URL || "https://playground-meet.vercel.app",
).href;
