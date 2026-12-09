# Illustrated sign-in

The sign-in and join routes share a focused white panel, a locally hosted Newsreader heading, forest-green controls and an original illustrated garden. Marketing navigation and footer are hidden only while the entry page is present. The logo, help, privacy and terms links remain available. The form retains visible labels, native validation, autocomplete, pending and error states, keyboard focus and the existing email account actions. The setup note and footer tagline were removed at the owner's request. Newsreader is distributed under the SIL Open Font License in `public/fonts/Newsreader-OFL.txt`; its Latin WOFF2 subset is loaded only by the entry component.

The entry logo uses a smaller forest-green mark and wordmark on a soft ivory surface, with a subtle translucent border and no drop shadow. Privacy/terms links also sit on a light surface. Both entry pages hide the reading-progress bar. Sign-in fits the 1050×724 reference viewport without scrolling; short screens and larger text retain natural scrolling so form controls remain reachable. Join uses the four-word heading “Test your next idea.” and a single-line optional research-question field that preserves the demo's question context.

## Authentication ownership

With `FOUNDER_PRODUCT_ORIGIN` configured, the landing page presents authentication choices instead of immediately redirecting. Google goes to the product app's `/auth/google`; email continues to its existing `/student/login`. Both preserve the founder destination and demo question. The product route creates the Supabase PKCE verifier on the product host and returns through its existing `/auth/callback`. It validates return paths, disables caching, and returns to product login on failure.

Without a product origin, or with development-only local founder accounts, the existing local email/password form remains active. The Google button is disabled in that mode; it never creates a local account or pretends to authenticate. Production Google login still requires the existing Supabase Google provider and callback allowlist. No provider credentials or deployment settings are changed by this UI update.

Deploy the product route before the landing change. A preview of the UI is not proof of a completed live Google login. The existing local email form requires JavaScript; a no-script notice replaces its submit action. The navigation and hosted provider links remain usable without it.

## Illustration

`public/auth/playground-garden.webp` was generated with the built-in image generation tool and optimized to WebP. It is decorative, has an empty alternative text, and is separate from the form.

Prompt: “Create an original premium editorial illustration for the full-screen background of Playground's sign-in page. Wide landscape composition 1536x1024. A playful hand-drawn pastel world of rolling mint and sage hills, little winding peach paths, a whimsical glass research greenhouse and oversized leafy trees at the far left and right margins, tiny lilac hot air balloon high right. Pale lavender and powder-blue sky with softly drawn textured white clouds. Elegant colored pencil outlines, tactile paper grain, sophisticated print illustration, restrained detail. Keep the central 45 percent very pale and open because an opaque white login panel will cover it. Arrange all interesting architecture and flora in outer quarters and along bottom. Friendly, imaginative, polished, not 3D, not photorealistic. No text, no letters, no logos, no buttons, no UI, no watermark.”

## Verification

Landing: `npm run lint`, `npm run build`, `npm run typecheck`, and the central production-browser runner. Focused tests are `tests/sign-in.spec.ts`, `tests/auth-handoff.spec.ts` and `tests/workspace.spec.ts`. They check responsive accessibility, navigation, demo context, email authentication and provider URL contracts.

On 9 December 2026, landing lint, build and type checks passed. The full production browser run passed 188 tests and exposed an ambiguous alert selector in the new invalid-credentials test. After scoping that selector to the form, all 10 focused entry, handoff and workspace tests passed. Screenshots at 1050px and 390px were reviewed; there were no page errors or mobile overflow. All nine product OAuth route tests passed.

Live Google consent was not completed. Automatic approval review blocked a configured local cross-app server, so the successful provider redirect is covered with isolated mocks; the unconfigured product route was also checked on a running production build. No production settings were changed.

Product: `corepack pnpm exec vitest run app/auth/google/route.test.ts` covers successful handoff, unsafe return paths, missing configuration and provider failures. `corepack pnpm run build` succeeds. Existing broader product checks are not clean: `pnpm run lint` lacks an installed ESLint dependency/configuration; `pnpm exec tsc --noEmit` reports errors in unchanged candidate, Forge and other legacy modules; `pnpm exec vitest run` fails four unchanged Forge expectations and attempts to treat `scripts/sherlock.test.mjs` as a Vitest suite. This change does not bypass those failures or change their source.
