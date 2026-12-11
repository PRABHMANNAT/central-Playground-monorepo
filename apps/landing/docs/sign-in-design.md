# Sign-in design

`/sign-in` uses the owner-supplied countryside meadow background, a compact white card, Playground branding, the existing Newsreader heading and forest-green controls. Email entry comes first. The form keeps visible labels, autocomplete, native validation, pending and error states, and keyboard focus. A short entrance animation respects reduced-motion preferences. Short screens and larger text retain natural scrolling.

The home, contact, privacy, terms and create-account links remain accessible. Password visibility has a keyboard-accessible toggle with an announced pressed state; it never submits the form or changes the stored field value. JavaScript-only controls are hidden when scripts are unavailable. Marketing navigation, footer and reading progress are hidden on entry routes, including before hydration and without JavaScript. `/join` keeps its existing design and demo question handoff.

## Authentication ownership

With `FOUNDER_PRODUCT_ORIGIN` configured, email continues to the product app's `/student/login` and Google starts at its `/auth/google`. Both retain the founder destination and demo question. Product auth creates the Supabase PKCE verifier on the product host and returns through `/auth/callback`. Its return paths are validated and responses are not cached.

Without that origin, or in development-only local founder mode, the existing local email form remains active. Sign-in does not show a Google action when there is no connected product destination. Local accounts remain separate from Supabase. Hosted local accounts require `WORKSPACE_DATABASE_URL`; the embedded database is for local development. A successful isolated test does not prove that a production provider or database has been provisioned.

## ChatGPT sign-in

OpenAI's [website sign-in guide](https://developers.openai.com/siwc/website) requires an approved OAuth client, exact registered callback URLs and a backend OpenID Connect flow with PKCE, state, nonce and verified ID tokens. Commercial identity sign-in is limited to approved partners. The owner confirmed on 11 December 2026 that Playground has no approved app yet. Neither app currently has a ChatGPT identity integration.

Use the [client registration instructions](https://developers.openai.com/siwc/request-client-id) and [interest form](https://openai.com/form/sign-in-with-chatgpt-interest/) to obtain access. A ChatGPT account login or an OpenAI API key does not register an OAuth client. Once access is granted, configure the integration in the app that owns the production session, register separate environments, and verify successful sign-in, cancellation, account linking, expired/replayed callbacks and sign-out before exposing the button. Do not substitute another application's client ID or automatically link accounts on an email claim.

No ChatGPT button or callback is exposed before that integration exists. This design release does not enable a provider or change production environment variables.

## Assets and checks

`public/auth/playground-meadow.webp` is an optimized copy of the background supplied by the owner. The 2.16 MB PNG becomes a 160 KB WebP. It is decorative and served through Next Image with responsive sizing. The previous garden asset is retained. Newsreader's license is in `public/fonts/Newsreader-OFL.txt`.

Run landing lint, build, type checks and the central isolated production browser runner. `tests/sign-in.spec.ts`, `tests/auth-handoff.spec.ts`, `tests/signup-layout.spec.ts` and `tests/workspace.spec.ts` cover responsive accessibility, navigation, context, email sessions and provider URL contracts. Production account and provider configuration must be verified separately.
