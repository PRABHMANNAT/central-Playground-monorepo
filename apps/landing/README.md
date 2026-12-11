# Playground

A Next.js marketing website and private founder workspace for product and market research. The public JobPitch walkthrough brings together market sources, an annotated screenshot, a scripted customer simulation, a participant brief and a decision board.

## Run locally

Use Node.js 22, install dependencies with `npm ci`, and run `npm run dev`. Open the URL printed by Next.js. A local workspace uses embedded PostgreSQL in the ignored `.workspace-data/` directory. Use a dedicated `WORKSPACE_DATA_DIR` for an isolated test instance. Each local database supports a single running application process.

## Connect the founder product locally

Use `http://localhost:5188` for this site and `http://localhost:5189` for the founder app. In this site's `.env.local`, set `FOUNDER_PRODUCT_ORIGIN=http://localhost:5189` and `LOCAL_FOUNDER_ACCOUNTS=true`. In the founder app's `.env.local`, set `PLAYGROUND_LOCAL_LANDING_ORIGIN=http://localhost:5188` in a development environment without Supabase. Run `npm run dev -- --port 5188` here and start the founder app on 5189. Use the hostname `localhost` consistently so both ports receive the local session cookie.

Join from the homepage, answer the startup questions and open the founder dashboard. This mode saves each account's answers in the landing database. On deployment, set `FOUNDER_PRODUCT_ORIGIN` to the founder application's HTTPS origin. Join and Sign in then use the founder app's Supabase authentication and context store. The local account database is independent of Supabase.

## Deploy to your existing Vercel project

1. Import this Next.js directory or deploy it from the Vercel project assigned to `tryplayground.net`. Use the Node.js 22 runtime.
2. Set **WORKSPACE_DATABASE_URL** to a dedicated PostgreSQL connection string with the provider’s TLS settings. The app creates its namespaced workspace tables on first use. Use a separate database for previews. On Vercel, signup requires the hosted database.
3. Set **CRON_SECRET** to a generated private value to enable the daily pricing check in `vercel.json`. It checks watched sources at 07:00 UTC. Manual checks use the same refresh interval. A failed read preserves the last successful observation.
4. Keep the existing Gmail variables for study requests, the pilot waitlist, tester applications and contact messages. See [Gmail configuration](docs/gmail-waitlist.md). The forms report successful delivery only after the configured transport accepts the message.
5. Build with `npm run build`. Verify a fresh account, a separate account, sign-out and sign-in, the demo, and a test message through the configured intake before assigning the production domain. The canonical origin defaults to `https://tryplayground.net`. Use `NEXT_PUBLIC_SITE_URL` to change it.

On a self-hosted HTTPS deployment, set `WORKSPACE_SECURE_COOKIES=true`. Vercel uses Secure cookies automatically. Use the hosted PostgreSQL connection for all multi-instance deployments.

## Public experience

- `/`, `/product`, `/pricing` explain the workspace and study model.
- `/demo` is an ungated JobPitch walkthrough. Link directly to `/demo?finding=signup-label` or `/demo?view=decisions`.
- `/market-research`, `/simulation-theatre`, `/human-research` explain the three research methods and link to the existing product experiences.
- `/startup-graveyard` contains searchable sourced case files. The methodology identifies the 300,000-story archive target.
- `/join`, `/sign-in`, `/workspace` and `/workspace/watchlist` provide accounts, saved questions, decisions and price observations. Private pages require a valid server-side session. Passwords use salted scrypt. Only a digest of the random session token is stored.
- `/run-a-test`, `/waitlist` and `/become-a-tester` preserve the existing intake routes. `/contact` handles general, correction and privacy requests. `/schedule-project` sends a preferred time for a discovery call to the same contact inbox for confirmation.
- `/about`, `/trust`, `/privacy`, `/terms` and `/cookies` describe the supporting service. Public discovery uses `/sitemap.xml`, `/robots.txt` and `/llms.txt`.

The live watchlist checks **published price text** at the supported source URLs. Review the source for changes to billing periods or currency. The demo’s browser walkthrough uses an existing annotated capture and scripted scenes. Human recruitment starts with a study brief. Receiving a brief does not book an interview or begin billing.

## Checks

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. To test a running local app, set `PLAYWRIGHT_BASE_URL` to its address. Workspace tests create synthetic accounts in that instance. Use a local or dedicated QA database. Intake tests use mocked mail transports.

`lib/analytics.ts` dispatches provider-neutral browser events, including demo completion, signup and first saved question. The default build sends no interaction data to a third-party analytics provider.

The Software Solutions portfolio previews, capability artwork and reels are from the [Webstell Studio source repository](https://github.com/PRABHMANNAT/webstell). Project images are presented as studio concepts. The project dialog follows Webstell’s three-option flow and uses Playground’s contact inbox and the supplied Australian WhatsApp number.

## Homepage presentation

The homepage uses an original paper-and-cloud composition, a light research board, four dimensional product icons, and a Sherlock recruitment demonstration. Marketing headings use a system serif; product interfaces retain the local Manrope font. The Tech Solutions route shares the homepage paper colours, serif headings, navigation and footer. It presents eight service areas and an interactive problem selector, with service coverage informed by https://easy-tech-two.vercel.app/. Its existing enquiry form still uses the confirmed-delivery contact endpoint.

- `app/HeroShowcase.tsx` presents an interactive JobPitch study. Visitors can explore source-linked comparisons, try a persistent signup label, filter illustrative participants and use a decision checklist. Selecting a view or focusing its controls pauses the tour; the playback control resumes it. The example does not run agents, send invitations or save account data. Its links open the corresponding view in the full public demo.
- `app/SherlockDemo.tsx` adapts the product app's profile-scanning sequence. `app/SherlockPress.tsx` reuses its conveyor artwork in blue and peach. Profiles are illustrative; the homepage does not run searches or send invitations.
- `app/useAutoplay.ts` suspends both loops offscreen, in hidden tabs, when paused, or under reduced motion. Sherlock displays completed example matches when reduced motion is requested.
- `public/research/avatars/` contains the existing product demo's Alohe illustrations and their MIT license. They are not customer photographs.
- The Anne Thompson testimonial uses owner-supplied attribution and permission to draft the wording. The owner supplied `public/research/testimonial-portrait.png` as a temporary image for the attribution slot, to be replaced with her own approved portrait. It does not establish the pictured person's identity.
- `app/AtlasQuote.tsx` uses owner-approved wording and attribution for Oliver Bennett, with an owner-supplied portrait. The image does not independently establish the pictured person's identity.
- `app/WorkflowQuote.tsx` uses the placeholder name James Mitchell, draft comparison copy and the owner-supplied `public/research/workflow-portrait.png`. The image does not establish the pictured person's identity. The visible draft label remains until an actual customer approves their attribution and statement.
- The Startup Graveyard's 300,000-story figure is an archive target, not a claim about the number of records currently published.

The hero sky, clouds, paper grain and dimensional icons are native SVG/CSS assets. The earlier generated garden and research-studio illustrations are preserved. No Craft logos, awards or copy are included.

The FAQ uses the owner-requested Craft cloud, green brushwork and paper texture. Original source URLs are recorded in `public/research/faq/SOURCES.md`; the existing questions and native details controls are unchanged.

Run `tests/hero.spec.ts` and `tests/sherlock-home.spec.ts` for playback, pause and reduced-motion coverage. `tests/site.spec.ts` covers responsive homepage layouts, keyboard navigation, accessibility and link destinations. The central landing check runs these against a production build with an isolated test database.

## Policy pages

`/trust`, `/privacy`, `/terms` and `/cookies` share compact illustrated heroes, a policy selector, a single paper document panel. Titles and introductions remain live text. About keeps its existing layout.

The reading area follows the Craft About page's layered white paper layout: a 672px sheet, 48px desktop padding, near-black text, 42px document titles and 30px section headings. The document sits directly beneath the policy selector, without a second introduction or contents dropdown. The font stacks name Untitled Serif and Untitled Sans, but their licensed webfont files are not bundled. The included OFL Newsreader font and system Arial provide the current rendering; exact Craft typography requires separately licensed font files.

The four background illustrations were regenerated with the built-in image tool from owner-supplied references and optimized to 1920px-wide WebP files. [Artwork and generation prompts](public/policies/SOURCES.md) are stored beside the assets. The policy sections and their existing links are preserved.

`tests/policy-pages.spec.ts` checks the four routes on desktop and mobile, image loading, active policy navigation, direct section links, contrast and navigation without JavaScript. The central landing check also runs the production browser suite against isolated storage.
