# Vercel performance audit

The public marketing pages remain statically rendered. Account pages, submissions and private workspace responses retain their existing authentication and cache boundaries.

- Vercel function tracing excludes the development-only PGlite package. The runtime already rejects embedded storage on Vercel; hosted workspace storage continues to use PostgreSQL. Local production builds and isolated tests still support PGlite.
- Footer links and the header account links no longer start speculative route renders when entering the viewport. Navigation still works normally when clicked. Primary product navigation keeps its existing prefetch behavior.
- The local Windows trace union decreased from approximately 31.8 MB to 11.0 MB. This is a packaging comparison, not a measurement of Vercel billing or compressed deployment size.

Validation: production build with VERCEL=1, ESLint, TypeScript and the isolated 198-test Playwright suite. The suite covers local account persistence, sign-in, study forms, mail failure handling, accessibility and marketing navigation. Deployed trace packaging should contain no PGlite WASM or data files.
