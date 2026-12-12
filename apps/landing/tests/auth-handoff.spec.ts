import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

// Evaluate the server-only URL builder in an isolated environment: never load
// credentials or contact an OAuth provider during this contract test.
function handoff(env: Record<string, string | undefined>) {
  const source = readFileSync("lib/workspace/founder-product.ts", "utf8");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports: Record<string, (...args: (boolean | string)[]) => string | null> = {};
  runInNewContext(code, { exports, process: { env }, URL, URLSearchParams, require: (id: string) => {
    if (id !== "server-only") throw new Error("Unexpected dependency: " + id);
    return {};
  } });
  return exports;
}

test("Google and email entry retain the same founder destination", () => {
  const api = handoff({ FOUNDER_PRODUCT_ORIGIN: "https://app.example.org", NODE_ENV: "production" });
  const google = new URL(api.productGoogleLogin(true)!);
  const email = new URL(api.productLogin(true, true)!);
  expect(google.origin).toBe("https://app.example.org");
  expect(google.pathname).toBe("/auth/google");
  expect(email.pathname).toBe("/student/login");
  expect(email.searchParams.get("mode")).toBe("signup");
  expect(email.searchParams.get("workspace")).toBe("founder");
  expect(google.searchParams.get("next")).toBe("/setup?question=signup&join=founder");
  expect(google.searchParams.get("next")).toBe(email.searchParams.get("next"));
});

test("local accounts never offer a disconnected Google action", () => {
  for (const env of [{}, { NODE_ENV: "development", LOCAL_FOUNDER_ACCOUNTS: "true", FOUNDER_PRODUCT_ORIGIN: "http://localhost:5189" }]) {
    const api = handoff(env);
    expect(api.productGoogleLogin(false)).toBeNull();
    expect(api.productLogin(false, false)).toBeNull();
  }
});

test("tester invitations survive both login handoffs without assigning a returning account", () => {
  const api = handoff({ FOUNDER_PRODUCT_ORIGIN: "https://app.example.org", NODE_ENV: "production" });
  const ref = "0b2ea024-6abe-4222-b650-f71468957cc2";
  const next = "/tester/opportunities?topic=travel";
  const google = new URL(api.productGoogleLogin(false, true, "tester", next, ref)!);
  const email = new URL(api.productLogin(true, false, "tester", next, ref)!);
  expect(email.searchParams.get("next")).toBe(google.searchParams.get("next"));
  const setup = new URL(google.searchParams.get("next")!, google);
  expect(setup.searchParams.get("join")).toBe("tester");
  expect(setup.searchParams.get("ref")).toBe(ref);
  expect(setup.searchParams.get("next")).toBe(next);
  const returning = new URL(api.productLogin(false, false, "founder", next, ref)!);
  expect(returning.searchParams.has("workspace")).toBe(false);
  expect(returning.searchParams.get("next")).not.toContain("join=");
});
