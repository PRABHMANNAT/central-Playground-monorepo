import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

// Evaluate the server-only URL builder in an isolated environment: never load
// credentials or contact an OAuth provider during this contract test.
function handoff(env: Record<string, string | undefined>) {
  const source = readFileSync("lib/workspace/founder-product.ts", "utf8");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports: Record<string, (a: boolean, b?: boolean) => string | null> = {};
  runInNewContext(code, { exports, process: { env }, URL, require: (id: string) => {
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
  expect(google.searchParams.get("next")).toBe("/founder/start?question=signup");
  expect(google.searchParams.get("next")).toBe(email.searchParams.get("next"));
});

test("local accounts never offer a disconnected Google action", () => {
  for (const env of [{}, { NODE_ENV: "development", LOCAL_FOUNDER_ACCOUNTS: "true", FOUNDER_PRODUCT_ORIGIN: "http://localhost:5189" }]) {
    const api = handoff(env);
    expect(api.productGoogleLogin(false)).toBeNull();
    expect(api.productLogin(false, false)).toBeNull();
  }
});
