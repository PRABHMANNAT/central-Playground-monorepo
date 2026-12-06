export const productOrigin = new URL(
  process.env.NEXT_PUBLIC_PRODUCT_URL || "https://market-research-five-pi.vercel.app",
).origin;

export const meetUrl = new URL(
  "/", process.env.NEXT_PUBLIC_MEET_URL || "https://playground-meet.vercel.app",
).href;
