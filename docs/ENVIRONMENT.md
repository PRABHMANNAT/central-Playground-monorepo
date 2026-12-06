# Environment inventory

Values stay in the owning provider. Scopes below reflect the project metadata visible on 7 December 2026. An unlisted setting can be optional, inherited, supplied by a different service, or used only locally. Apply a setting only to the environment that runs its feature. Use separate preview and development databases, queues, storage, accounts and callbacks. Public client variables are embedded during builds.

The new landing project reported zero project-level environment variables. The product project query returned no visible project-level keys. Application templates and runtime code establish possible dependencies; check inherited team settings and enabled features before configuring production. Meet and CRM returned project-specific scope metadata.

## Changes for an approved domain cutover

| App | Production change to review |
| --- | --- |
| Landing | Set NEXT_PUBLIC_SITE_URL to https://tryplayground.net for canonical metadata and sitemap. Set FOUNDER_PRODUCT_ORIGIN and NEXT_PUBLIC_PRODUCT_URL to https://app.tryplayground.net once the product callback and sign-in work. NEXT_PUBLIC_MEET_URL selects https://meet.tryplayground.net. |
| Product | Set NEXT_PUBLIC_MEET_URL for calendar/evidence links. Add meet.tryplayground.net to SHERLOCK_MEET_HOSTS while retaining the working old host. Review SHERLOCK_WORKSPACE_URL only if it names the old workspace. In Supabase Auth, review Site URL and allow the exact /auth/callback on the new host. Keep existing redirect URLs during transition. |
| Meet | Set production APP_URL to https://meet.tryplayground.net to generate invitations, bookings and OAuth redirects. Register https://meet.tryplayground.net/api/auth/google/callback with the existing Google OAuth client before testing. Check calendar links, approved web origins and any LiveKit origin policy. Preserve LIVEKIT_URL, credentials, RTC and database endpoints. |
| CRM | Review APP_BASE_URL, FRONTEND_BASE_URL and CORS_ALLOWED_ORIGINS against https://crm.tryplayground.net. VITE_MEET_URL selects the Meet link at build time. Keep the API same-origin where already routed by Vercel. Verify allowed OAuth return paths and email links for configured integrations. Preserve strict cookies, workspace membership, role checks and private storage. |

Existing values were not decrypted. Apply a change only if the present value or provider allowlist requires it. Keep host-only cookies separate. Check both old and new origins with isolated test users. Retain preview-specific callback settings. Rebuilding a public client setting affects only its app and should be coordinated with its release.

## Local setup

Use the relevant .env.example as a key catalogue. Store local settings in an ignored file inside that app. With verified Vercel access, open only the app directory and use `vercel link --project <existing-project> --scope <verified-team>`, then `vercel env pull .env.local --environment=development`. Confirm the project ID first and use the application's documented loader (CRM backend normally reads .env). Check the Development scope points to non-production services before pulling. Keep .vercel/project.json app-local and ignored. Never copy production credentials into the workspace for tests.

## Variable catalogue

Source declarations include committed templates and direct environment references. Provider scope metadata is names-only and may be incomplete. Feature-specific keys apply only when that integration is enabled. Deployment internals such as VERCEL_URL are supplied by the runtime.

### Landing

| Variable | Purpose | Observed Vercel scopes |
| --- | --- | --- |
| `AWS_LAMBDA_FUNCTION_NAME` | Aws lambda function name. | Source only / confirm per environment |
| `CRON_SECRET` | Cron secret. | Source only / confirm per environment |
| `FOUNDER_PRODUCT_ORIGIN` | Server-side founder sign-in destination. | Source only / confirm per environment |
| `GMAIL_APP_PASSWORD` | Gmail app password. | Source only / confirm per environment |
| `GMAIL_SENDER_EMAIL` | Gmail sender email. | Source only / confirm per environment |
| `GOOGLE_CLIENT_ID` | Google client id. | Source only / confirm per environment |
| `GOOGLE_CLIENT_SECRET` | Google client secret. | Source only / confirm per environment |
| `GOOGLE_REFRESH_TOKEN` | Google refresh token. | Source only / confirm per environment |
| `LOCAL_FOUNDER_ACCOUNTS` | Development-only founder login switch. | Source only / confirm per environment |
| `NEXT_PUBLIC_MEET_URL` | Meet destination embedded in browser links. | Source only / confirm per environment |
| `NEXT_PUBLIC_PRODUCT_URL` | Product destination embedded in browser links. | Source only / confirm per environment |
| `NEXT_PUBLIC_SITE_URL` | Public canonical site origin. | Source only / confirm per environment |
| `NODE_ENV` | Node env. | Source only / confirm per environment |
| `PLAYWRIGHT_BASE_URL` | Playwright base url. | Source only / confirm per environment |
| `VERCEL` | Vercel. | Source only / confirm per environment |
| `WAITLIST_NOTIFY_EMAIL` | Waitlist notify email. | Source only / confirm per environment |
| `WORKSPACE_DATABASE_URL` | Hosted landing workspace PostgreSQL connection. | Source only / confirm per environment |
| `WORKSPACE_DATA_DIR` | Workspace data dir. | Source only / confirm per environment |
| `WORKSPACE_SECURE_COOKIES` | Workspace secure cookies. | Source only / confirm per environment |

### Product

| Variable | Purpose | Observed Vercel scopes |
| --- | --- | --- |
| `AI_DAILY_BUDGET_USD` | Ai daily budget usd. | Source only / confirm per environment |
| `AI_MONTHLY_BUDGET_USD` | Ai monthly budget usd. | Source only / confirm per environment |
| `BRAVE_SEARCH_API_KEY` | Brave search api key. | Source only / confirm per environment |
| `DAILY_CHAT_LIMIT_PER_USER` | Daily chat limit per user. | Source only / confirm per environment |
| `DAILY_SEARCH_LIMIT_PER_USER` | Daily search limit per user. | Source only / confirm per environment |
| `FORGE_AI_MODEL` | Forge ai model. | Source only / confirm per environment |
| `GITHUB_TOKEN` | Github token. | Source only / confirm per environment |
| `GROQ_API_KEY` | Groq api key. | Source only / confirm per environment |
| `GROQ_API_KEY_1` | Groq api key 1. | Source only / confirm per environment |
| `GROQ_API_KEY_2` | Groq api key 2. | Source only / confirm per environment |
| `GROQ_API_KEY_3` | Groq api key 3. | Source only / confirm per environment |
| `GROQ_MODEL` | Groq model. | Source only / confirm per environment |
| `MAX_CONCURRENT_RESEARCH_JOBS` | Max concurrent research jobs. | Source only / confirm per environment |
| `MAX_RESULTS_PER_SEARCH` | Max results per search. | Source only / confirm per environment |
| `NEXT_PUBLIC_MEET_URL` | Meet destination embedded in browser links. | Source only / confirm per environment |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Next public supabase anon key. | Source only / confirm per environment |
| `NEXT_PUBLIC_SUPABASE_URL` | Next public supabase url. | Source only / confirm per environment |
| `NODE_ENV` | Node env. | Source only / confirm per environment |
| `OPENAI_API_KEY` | Openai api key. | Source only / confirm per environment |
| `OPENAI_API_KEY_FALLBACK` | Openai api key fallback. | Source only / confirm per environment |
| `OPENAI_API_KEY_PRIMARY` | Openai api key primary. | Source only / confirm per environment |
| `OPENAI_API_KEY_SECONDARY` | Openai api key secondary. | Source only / confirm per environment |
| `OPENAI_FALLBACK_ENABLED` | Openai fallback enabled. | Source only / confirm per environment |
| `OPENAI_MODEL` | Openai model. | Source only / confirm per environment |
| `OPENAI_REASONING_EFFORT` | Openai reasoning effort. | Source only / confirm per environment |
| `OPENAI_TIMEOUT_MS` | Openai timeout ms. | Source only / confirm per environment |
| `PLAYGROUND_INGEN_DEMO_ACCOUNT_ID` | Playground ingen demo account id. | Source only / confirm per environment |
| `PLAYGROUND_LOCAL_LANDING_ORIGIN` | Playground local landing origin. | Source only / confirm per environment |
| `SEARCH_CACHE_TTL_HOURS` | Search cache ttl hours. | Source only / confirm per environment |
| `SHERLOCK_CONNECTIONS_LIMIT` | Sherlock connections limit. | Source only / confirm per environment |
| `SHERLOCK_ENABLE_WEB_SEARCH` | Sherlock enable web search. | Source only / confirm per environment |
| `SHERLOCK_GROQ_CALLS_PER_MINUTE` | Sherlock groq calls per minute. | Source only / confirm per environment |
| `SHERLOCK_GROQ_INPUT_PER_MILLION` | Sherlock groq input per million. | Source only / confirm per environment |
| `SHERLOCK_GROQ_MAX_CALL_USD` | Sherlock groq max call usd. | Source only / confirm per environment |
| `SHERLOCK_GROQ_MODEL` | Sherlock groq model. | Source only / confirm per environment |
| `SHERLOCK_GROQ_OUTPUT_PER_MILLION` | Sherlock groq output per million. | Source only / confirm per environment |
| `SHERLOCK_MEET_HOSTS` | Permitted meeting hosts for research links. | Source only / confirm per environment |
| `SHERLOCK_OPENAI_CALLS_PER_MINUTE` | Sherlock openai calls per minute. | Source only / confirm per environment |
| `SHERLOCK_OPENAI_INPUT_PER_MILLION` | Sherlock openai input per million. | Source only / confirm per environment |
| `SHERLOCK_OPENAI_MAX_CALL_USD` | Sherlock openai max call usd. | Source only / confirm per environment |
| `SHERLOCK_OPENAI_MODEL` | Sherlock openai model. | Source only / confirm per environment |
| `SHERLOCK_OPENAI_OUTPUT_PER_MILLION` | Sherlock openai output per million. | Source only / confirm per environment |
| `SHERLOCK_OPENAI_WEB_SEARCH_USD` | Sherlock openai web search usd. | Source only / confirm per environment |
| `SHERLOCK_RESEARCH_DOMAINS` | Sherlock research domains. | Source only / confirm per environment |
| `SHERLOCK_RETENTION_DAYS` | Sherlock retention days. | Source only / confirm per environment |
| `SHERLOCK_TEST_POSTGRES_MODULE` | Sherlock test postgres module. | Source only / confirm per environment |
| `SHERLOCK_WORKER_SECRET` | Sherlock worker secret. | Source only / confirm per environment |
| `SHERLOCK_WORKSPACE_URL` | Sherlock workspace url. | Source only / confirm per environment |
| `SUPABASE_SERVICE_ROLE_KEY` | Privileged Supabase server access. | Source only / confirm per environment |
| `TAVILY_API_KEY` | Tavily api key. | Source only / confirm per environment |

### Meet

| Variable | Purpose | Observed Vercel scopes |
| --- | --- | --- |
| `APP_URL` | Canonical public origin for invites, links and OAuth. | production |
| `AWS_ACCESS_KEY_ID` | Aws access key id. | production |
| `AWS_ENDPOINT_URL_S3` | Aws endpoint url s3. | production |
| `AWS_REGION` | Aws region. | production |
| `AWS_SECRET_ACCESS_KEY` | Aws secret access key. | production |
| `CRON_SECRET` | Cron secret. | Source only / confirm per environment |
| `DATABASE_PATH` | Local embedded database path. | Source only / confirm per environment |
| `DATABASE_URL` | Application database connection. | production |
| `DATABASE_URL_UNPOOLED` | Database url unpooled. | production |
| `GOOGLE_CLIENT_ID` | Google client id. | production |
| `GOOGLE_CLIENT_SECRET` | Google client secret. | production |
| `LIVEKIT_API_KEY` | Livekit api key. | production |
| `LIVEKIT_API_SECRET` | Livekit api secret. | production |
| `LIVEKIT_INTERNAL_URL` | Server-side LiveKit endpoint. | Source only / confirm per environment |
| `LIVEKIT_URL` | Browser-reachable LiveKit signalling endpoint. | production |
| `MEET_ADMIN_PASSWORD` | Meet admin password. | Source only / confirm per environment |
| `MEET_ADMIN_TIME_ZONE` | Meet admin time zone. | Source only / confirm per environment |
| `MEET_PUSH_CONTACT` | Meet push contact. | Source only / confirm per environment |
| `MEET_PUSH_PRIVATE_KEY` | Meet push private key. | Source only / confirm per environment |
| `MEET_PUSH_PUBLIC_KEY` | Meet push public key. | Source only / confirm per environment |
| `NEON_AI_GATEWAY_BASE_URL` | Neon ai gateway base url. | production |
| `NEON_AI_GATEWAY_TOKEN` | Neon ai gateway token. | production |
| `NEON_DATA_API_URL` | Neon data api url. | production |
| `NEON_PROJECT_ID` | Neon project id. | production |
| `NODE_ENV` | Node env. | Source only / confirm per environment |
| `PGDATABASE` | Pgdatabase. | production |
| `PGHOST` | Pghost. | production |
| `PGHOST_UNPOOLED` | Pghost unpooled. | production |
| `PGPASSWORD` | Pgpassword. | production |
| `PGUSER` | Pguser. | production |
| `PLAYGROUND_PORTRAIT_KEY` | Playground portrait key. | production |
| `PLAYGROUND_SSO_SECRET` | Playground sso secret. | Source only / confirm per environment |
| `POSTGRES_DATABASE` | Postgres database. | production |
| `POSTGRES_HOST` | Postgres host. | production |
| `POSTGRES_PASSWORD` | Postgres password. | production |
| `POSTGRES_PRISMA_URL` | Postgres prisma url. | production |
| `POSTGRES_URL` | Postgres url. | production |
| `POSTGRES_URL_NON_POOLING` | Postgres url non pooling. | production |
| `POSTGRES_URL_NO_SSL` | Postgres url no ssl. | production |
| `POSTGRES_USER` | Postgres user. | production |
| `RETENTION_DAYS` | Retention days. | Source only / confirm per environment |
| `VERCEL` | Vercel. | Source only / confirm per environment |
| `VERCEL_BRANCH_URL` | Vercel branch url. | Source only / confirm per environment |
| `VERCEL_ENV` | Vercel env. | Source only / confirm per environment |
| `VERCEL_PROJECT_PRODUCTION_URL` | Vercel project production url. | Source only / confirm per environment |
| `VERCEL_URL` | Vercel url. | Source only / confirm per environment |

### Crm

| Variable | Purpose | Observed Vercel scopes |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Anthropic api key. | Source only / confirm per environment |
| `APP_BASE_URL` | Canonical application base URL. | preview, production |
| `AUTH_MODE` | Server authentication strategy. | preview, production |
| `AUTH_RATE_LIMIT_MAX` | Auth rate limit max. | Source only / confirm per environment |
| `AUTH_RATE_LIMIT_WINDOW_MS` | Auth rate limit window ms. | Source only / confirm per environment |
| `BETA_COMMUNICATION_AUTO_APPLY_ENABLED` | Beta communication auto apply enabled. | Source only / confirm per environment |
| `BETA_COMMUNICATION_AUTO_CANDIDATES_ENABLED` | Beta communication auto candidates enabled. | Source only / confirm per environment |
| `BETA_COMMUNICATION_AUTO_CLASSIFY_ENABLED` | Beta communication auto classify enabled. | Source only / confirm per environment |
| `BETA_COMMUNICATION_AUTO_PROPOSALS_ENABLED` | Beta communication auto proposals enabled. | Source only / confirm per environment |
| `BETA_COMMUNICATION_CHANGE_DETECTION_ENABLED` | Beta communication change detection enabled. | Source only / confirm per environment |
| `BETA_COMMUNICATION_MEMORY_ENABLED` | Beta communication memory enabled. | Source only / confirm per environment |
| `BETA_LIVEDOC_MARKERS_ENABLED` | Beta livedoc markers enabled. | Source only / confirm per environment |
| `BETA_PRODUCT_BRAIN_MUTATION_FROM_COMMUNICATIONS` | Beta product brain mutation from communications. | Source only / confirm per environment |
| `BETA_REQUIRE_TRUTH_APPROVER_FOR_ACCEPT` | Beta require truth approver for accept. | Source only / confirm per environment |
| `BETA_SLACK_CONNECTOR_ENABLED` | Beta slack connector enabled. | Source only / confirm per environment |
| `BETA_SLACK_OAUTH_ENABLED` | Beta slack oauth enabled. | Source only / confirm per environment |
| `BETA_SLACK_WEBHOOKS_ENABLED` | Beta slack webhooks enabled. | Source only / confirm per environment |
| `BETA_SMOKE_ALLOW_SIGNUP` | Beta smoke allow signup. | Source only / confirm per environment |
| `BETA_SMOKE_BASE_URL` | Beta smoke base url. | Source only / confirm per environment |
| `BETA_SMOKE_MANAGER_EMAIL` | Beta smoke manager email. | Source only / confirm per environment |
| `BETA_SMOKE_MANAGER_PASSWORD` | Beta smoke manager password. | Source only / confirm per environment |
| `BETA_SMOKE_POLL_INTERVAL_MS` | Beta smoke poll interval ms. | Source only / confirm per environment |
| `BETA_SMOKE_TIMEOUT_MS` | Beta smoke timeout ms. | Source only / confirm per environment |
| `BLOB_READ_WRITE_TOKEN` | Blob read write token. | preview, production |
| `CLICKUP_API_BASE_URL` | Clickup api base url. | Source only / confirm per environment |
| `CLICKUP_ATTACHMENT_INGESTION_ENABLED` | Clickup attachment ingestion enabled. | Source only / confirm per environment |
| `CLICKUP_BACKFILL_ENABLED` | Clickup backfill enabled. | Source only / confirm per environment |
| `CLICKUP_CLIENT_ID` | Clickup client id. | Source only / confirm per environment |
| `CLICKUP_CLIENT_SECRET` | Clickup client secret. | Source only / confirm per environment |
| `CLICKUP_CONNECTOR_ENABLED` | Clickup connector enabled. | Source only / confirm per environment |
| `CLICKUP_INCLUDE_CLOSED_TASKS_DEFAULT` | Clickup include closed tasks default. | Source only / confirm per environment |
| `CLICKUP_MAX_BACKFILL_DAYS` | Clickup max backfill days. | Source only / confirm per environment |
| `CLICKUP_MAX_TASKS_PER_SYNC` | Clickup max tasks per sync. | Source only / confirm per environment |
| `CLICKUP_PERSONAL_TOKEN_DIAGNOSTIC_ENABLED` | Clickup personal token diagnostic enabled. | Source only / confirm per environment |
| `CLICKUP_REDIRECT_URI` | Clickup redirect uri. | Source only / confirm per environment |
| `CLICKUP_SYNC_ASSIGNEE_CHANGES_DEFAULT` | Clickup sync assignee changes default. | Source only / confirm per environment |
| `CLICKUP_SYNC_BATCH_SIZE` | Clickup sync batch size. | Source only / confirm per environment |
| `CLICKUP_SYNC_DUE_DATE_CHANGES_DEFAULT` | Clickup sync due date changes default. | Source only / confirm per environment |
| `CLICKUP_SYNC_MOVED_EVENTS_DEFAULT` | Clickup sync moved events default. | Source only / confirm per environment |
| `CLICKUP_SYNC_PRIORITY_CHANGES_DEFAULT` | Clickup sync priority changes default. | Source only / confirm per environment |
| `CLICKUP_SYNC_STATUS_CHANGES_DEFAULT` | Clickup sync status changes default. | Source only / confirm per environment |
| `CLICKUP_SYNC_TASK_COMMENTS_DEFAULT` | Clickup sync task comments default. | Source only / confirm per environment |
| `CLICKUP_SYNC_TASK_DESCRIPTIONS_DEFAULT` | Clickup sync task descriptions default. | Source only / confirm per environment |
| `CLICKUP_WEBHOOKS_ENABLED` | Clickup webhooks enabled. | Source only / confirm per environment |
| `CLICKUP_WEBHOOK_BASE_URL` | Clickup webhook base url. | Source only / confirm per environment |
| `CLICKUP_WEBHOOK_SECRET` | Clickup webhook secret. | Source only / confirm per environment |
| `CLICKUP_WEBHOOK_SECRET_STORAGE_MODE` | Clickup webhook secret storage mode. | Source only / confirm per environment |
| `CLICKUP_WRITE_ACTIONS_ENABLED` | Clickup write actions enabled. | Source only / confirm per environment |
| `CLIENT_PORTAL_BASE_URL` | Client portal base url. | Source only / confirm per environment |
| `CLIENT_RATE_LIMIT_MAX` | Client rate limit max. | Source only / confirm per environment |
| `CLIENT_RATE_LIMIT_WINDOW_MS` | Client rate limit window ms. | Source only / confirm per environment |
| `CLIENT_SHARE_TOKEN_SECRET` | Client share token secret. | preview, production |
| `COMMUNICATION_PROVIDERS_HTTP_SMOKE_VERIFIED` | Communication providers http smoke verified. | Source only / confirm per environment |
| `COMMUNICATION_PROVIDERS_LIVE_DB_VERIFIED` | Communication providers live db verified. | Source only / confirm per environment |
| `CONNECTOR_CREDENTIAL_ENCRYPTION_KEY` | Connector credential encryption key. | preview, production |
| `CONNECTOR_CREDENTIAL_VAULT_MODE` | Connector credential vault mode. | preview, production |
| `CONNECTOR_MANAGED_SECRET_PREFIX` | Connector managed secret prefix. | Source only / confirm per environment |
| `CONNECTOR_MANAGED_SECRET_PROVIDER` | Connector managed secret provider. | Source only / confirm per environment |
| `CONNECTOR_OAUTH_STATE_SECRET` | Connector oauth state secret. | preview, production |
| `CONNECTOR_SYNC_BATCH_SIZE` | Connector sync batch size. | Source only / confirm per environment |
| `CONNECTOR_SYNC_MAX_BACKFILL_DAYS` | Connector sync max backfill days. | Source only / confirm per environment |
| `CORS_ALLOWED_ORIGINS` | Browser origins authorised for API access. | preview, production |
| `CRM_API_URL` | Crm api url. | Source only / confirm per environment |
| `CRM_TASK_SYNC_ACCESS_TOKEN` | Crm task sync access token. | Source only / confirm per environment |
| `DATABASE_URL` | Application database connection. | preview, production |
| `DATABASE_URL_UNPOOLED` | Database url unpooled. | preview, production |
| `DEPLOYMENT_ENV` | Deployment env. | preview, production |
| `DESKTOP_PUSH_VAPID_PRIVATE_KEY` | Desktop push vapid private key. | Source only / confirm per environment |
| `DESKTOP_PUSH_VAPID_PUBLIC_KEY` | Desktop push vapid public key. | Source only / confirm per environment |
| `DESKTOP_PUSH_VAPID_SUBJECT` | Desktop push vapid subject. | Source only / confirm per environment |
| `DEV` | Dev. | Source only / confirm per environment |
| `DIRECT_URL` | Direct url. | Source only / confirm per environment |
| `ENGINEERING_EVIDENCE_CONTENT_SCAN_ENABLED` | Engineering evidence content scan enabled. | Source only / confirm per environment |
| `ENGINEERING_EVIDENCE_ENABLED` | Engineering evidence enabled. | Source only / confirm per environment |
| `ENGINEERING_EVIDENCE_MAX_EXCERPT_CHARS` | Engineering evidence max excerpt chars. | Source only / confirm per environment |
| `ENGINEERING_EVIDENCE_SCAN_PATH_ALLOWLIST` | Engineering evidence scan path allowlist. | Source only / confirm per environment |
| `ERROR_AGGREGATION_DSN` | Error aggregation dsn. | Source only / confirm per environment |
| `FDE_READINESS_INTELLIGENCE_ENABLED` | Fde readiness intelligence enabled. | Source only / confirm per environment |
| `FDE_READINESS_MAX_EVIDENCE_ITEMS` | Fde readiness max evidence items. | Source only / confirm per environment |
| `FDE_READINESS_SEMANTIC_MATCHING_ENABLED` | Fde readiness semantic matching enabled. | Source only / confirm per environment |
| `FEATURE13_HTTP_SMOKE_VERIFIED` | Feature13 http smoke verified. | Source only / confirm per environment |
| `FEATURE13_LIVE_DB_VERIFIED` | Feature13 live db verified. | Source only / confirm per environment |
| `FEATURE_AGENT_FILES_DRIFT_ENABLED` | Feature agent files drift enabled. | Source only / confirm per environment |
| `FEATURE_AGENT_FILES_GITHUB_BRANCH_SYNC_ENABLED` | Feature agent files github branch sync enabled. | Source only / confirm per environment |
| `FEATURE_AGENT_FILES_GITHUB_PR_SYNC_ENABLED` | Feature agent files github pr sync enabled. | Source only / confirm per environment |
| `FEATURE_AGENT_FILES_GITHUB_SYNC_ENABLED` | Feature agent files github sync enabled. | Source only / confirm per environment |
| `FEATURE_AGENT_FILES_MCP_READ_ENABLED` | Feature agent files mcp read enabled. | Source only / confirm per environment |
| `FEATURE_AGENT_FILES_MCP_REFRESH_ENABLED` | Feature agent files mcp refresh enabled. | Source only / confirm per environment |
| `FEATURE_AGENT_FILES_QUALITY_ENABLED` | Feature agent files quality enabled. | Source only / confirm per environment |
| `FIREFLIES_ALLOW_RECORDING_URLS` | Fireflies allow recording urls. | Source only / confirm per environment |
| `FIREFLIES_ALLOW_TRANSCRIPT_PROVIDER_URLS` | Fireflies allow transcript provider urls. | Source only / confirm per environment |
| `FIREFLIES_API_BASE_URL` | Fireflies api base url. | Source only / confirm per environment |
| `FIREFLIES_API_KEY` | Fireflies api key. | Source only / confirm per environment |
| `FIREFLIES_CONNECTOR_ENABLED` | Fireflies connector enabled. | Source only / confirm per environment |
| `FIREFLIES_READINESS_MODE` | Fireflies readiness mode. | Source only / confirm per environment |
| `FIREFLIES_SMOKE_BASE_URL` | Fireflies smoke base url. | Source only / confirm per environment |
| `FIREFLIES_SMOKE_EXPECT_LIVE_API` | Fireflies smoke expect live api. | Source only / confirm per environment |
| `FIREFLIES_SMOKE_EXPECT_WEBHOOK` | Fireflies smoke expect webhook. | Source only / confirm per environment |
| `FIREFLIES_SMOKE_KEEP_DATA` | Fireflies smoke keep data. | Source only / confirm per environment |
| `FIREFLIES_SMOKE_MANAGER_EMAIL` | Fireflies smoke manager email. | Source only / confirm per environment |
| `FIREFLIES_SMOKE_MANAGER_PASSWORD` | Fireflies smoke manager password. | Source only / confirm per environment |
| `FIREFLIES_SMOKE_PROJECT_ID` | Fireflies smoke project id. | Source only / confirm per environment |
| `FIREFLIES_SMOKE_TRANSCRIPT_ID` | Fireflies smoke transcript id. | Source only / confirm per environment |
| `FIREFLIES_SYNC_BATCH_SIZE` | Fireflies sync batch size. | Source only / confirm per environment |
| `FIREFLIES_SYNC_MAX_BACKFILL_DAYS` | Fireflies sync max backfill days. | Source only / confirm per environment |
| `FIREFLIES_SYNC_TIMEOUT_MS` | Fireflies sync timeout ms. | Source only / confirm per environment |
| `FIREFLIES_WEBHOOK_SECRET` | Fireflies webhook secret. | Source only / confirm per environment |
| `FRONTEND_BASE_URL` | Public UI base for generated links. | preview, production |
| `GITHUB_ACTIONS` | Github actions. | Source only / confirm per environment |
| `GITHUB_ALLOWED_REPO_OWNER_ALLOWLIST` | Github allowed repo owner allowlist. | Source only / confirm per environment |
| `GITHUB_APP_CALLBACK_URL` | Github app callback url. | Source only / confirm per environment |
| `GITHUB_APP_CLIENT_ID` | Github app client id. | Source only / confirm per environment |
| `GITHUB_APP_CLIENT_SECRET` | Github app client secret. | Source only / confirm per environment |
| `GITHUB_APP_ID` | Github app id. | Source only / confirm per environment |
| `GITHUB_APP_PRIVATE_KEY` | Github app private key. | Source only / confirm per environment |
| `GITHUB_APP_SETUP_URL` | Github app setup url. | Source only / confirm per environment |
| `GITHUB_APP_WEBHOOK_SECRET` | Github app webhook secret. | Source only / confirm per environment |
| `GITHUB_BACKFILL_ENABLED` | Github backfill enabled. | Source only / confirm per environment |
| `GITHUB_CONTENT_SCAN_ENABLED` | Github content scan enabled. | Source only / confirm per environment |
| `GITHUB_INTEGRATION_ENABLED` | Github integration enabled. | Source only / confirm per environment |
| `GITHUB_READ_ONLY_MODE` | Github read only mode. | Source only / confirm per environment |
| `GITHUB_STEP_SUMMARY` | Github step summary. | Source only / confirm per environment |
| `GITHUB_SYNC_MAX_COMMIT_BACKFILL` | Github sync max commit backfill. | Source only / confirm per environment |
| `GITHUB_SYNC_MAX_PR_BACKFILL` | Github sync max pr backfill. | Source only / confirm per environment |
| `GITHUB_SYNC_MAX_REPOS_PER_INSTALLATION` | Github sync max repos per installation. | Source only / confirm per environment |
| `GITHUB_SYNC_PAGE_SIZE` | Github sync page size. | Source only / confirm per environment |
| `GITHUB_USER_LINKING_ENABLED` | Github user linking enabled. | Source only / confirm per environment |
| `GITHUB_WEBHOOKS_ENABLED` | Github webhooks enabled. | Source only / confirm per environment |
| `GITHUB_WEBHOOK_MAX_PAYLOAD_BYTES` | Github webhook max payload bytes. | Source only / confirm per environment |
| `GITHUB_WRITE_ACTIONS_ENABLED` | Github write actions enabled. | Source only / confirm per environment |
| `GOOGLE_CLIENT_ID` | Google client id. | Source only / confirm per environment |
| `GOOGLE_CLIENT_SECRET` | Google client secret. | Source only / confirm per environment |
| `GOOGLE_PUBSUB_TOPIC` | Google pubsub topic. | Source only / confirm per environment |
| `GOOGLE_REDIRECT_URI` | Google redirect uri. | Source only / confirm per environment |
| `GRANOLA_API_BASE_URL` | Granola api base url. | Source only / confirm per environment |
| `GRANOLA_ATTACHMENT_INGESTION_ENABLED` | Granola attachment ingestion enabled. | Source only / confirm per environment |
| `GRANOLA_BACKFILL_ENABLED` | Granola backfill enabled. | Source only / confirm per environment |
| `GRANOLA_CONNECTOR_ENABLED` | Granola connector enabled. | Source only / confirm per environment |
| `GRANOLA_INCLUDE_ATTENDEES_DEFAULT` | Granola include attendees default. | Source only / confirm per environment |
| `GRANOLA_INCLUDE_CALENDAR_EVENT_DEFAULT` | Granola include calendar event default. | Source only / confirm per environment |
| `GRANOLA_INCLUDE_SUMMARY_DEFAULT` | Granola include summary default. | Source only / confirm per environment |
| `GRANOLA_INCLUDE_TRANSCRIPT_DEFAULT` | Granola include transcript default. | Source only / confirm per environment |
| `GRANOLA_INCREMENTAL_SYNC_ENABLED` | Granola incremental sync enabled. | Source only / confirm per environment |
| `GRANOLA_MAX_BACKFILL_DAYS` | Granola max backfill days. | Source only / confirm per environment |
| `GRANOLA_MAX_NOTES_PER_SYNC` | Granola max notes per sync. | Source only / confirm per environment |
| `GRANOLA_SYNC_BATCH_SIZE` | Granola sync batch size. | Source only / confirm per environment |
| `GRANOLA_WEBHOOKS_ENABLED` | Granola webhooks enabled. | Source only / confirm per environment |
| `GRANOLA_WRITE_ACTIONS_ENABLED` | Granola write actions enabled. | Source only / confirm per environment |
| `GROQ_API_KEY` | Groq api key. | production |
| `GROQ_GENERATION_MODEL` | Groq generation model. | Source only / confirm per environment |
| `GROQ_TRANSCRIPTION_MODEL` | Groq transcription model. | Source only / confirm per environment |
| `HOST` | Host. | Source only / confirm per environment |
| `JOB_DEFAULT_ATTEMPTS` | Job default attempts. | Source only / confirm per environment |
| `JOB_DEFAULT_BACKOFF_MS` | Job default backoff ms. | Source only / confirm per environment |
| `JWT_ACCESS_SECRET` | Jwt access secret. | preview, production |
| `JWT_ACCESS_TTL` | Jwt access ttl. | Source only / confirm per environment |
| `JWT_REFRESH_SECRET` | Jwt refresh secret. | preview, production |
| `JWT_REFRESH_TTL` | Jwt refresh ttl. | Source only / confirm per environment |
| `KV_REST_API_READ_ONLY_TOKEN` | Kv rest api read only token. | production |
| `KV_REST_API_TOKEN` | Kv rest api token. | production |
| `KV_REST_API_URL` | Kv rest api url. | production |
| `KV_URL` | Kv url. | production |
| `LLM_RERANK_ENABLED_FOR_INTENTS` | Llm rerank enabled for intents. | Source only / confirm per environment |
| `LLM_RERANK_MAX_CANDIDATES` | Llm rerank max candidates. | Source only / confirm per environment |
| `LOG_LEVEL` | Log level. | Source only / confirm per environment |
| `MAX_FILE_SIZE_BYTES` | Max file size bytes. | Source only / confirm per environment |
| `MCP_ALLOW_CONTROLLED_WRITES` | Mcp allow controlled writes. | Source only / confirm per environment |
| `MCP_ENABLED` | Mcp enabled. | Source only / confirm per environment |
| `MCP_MODE` | Mcp mode. | Source only / confirm per environment |
| `MCP_RATE_LIMIT_MAX` | Mcp rate limit max. | Source only / confirm per environment |
| `MCP_RATE_LIMIT_WINDOW_MS` | Mcp rate limit window ms. | Source only / confirm per environment |
| `METRICS_TOKEN` | Metrics token. | preview, production |
| `MICROSOFT_CLIENT_ID` | Microsoft client id. | Source only / confirm per environment |
| `MICROSOFT_CLIENT_SECRET` | Microsoft client secret. | Source only / confirm per environment |
| `MICROSOFT_REDIRECT_URI` | Microsoft redirect uri. | Source only / confirm per environment |
| `MICROSOFT_TEAMS_CONNECTOR_ENABLED` | Microsoft teams connector enabled. | Source only / confirm per environment |
| `MICROSOFT_TENANT_ID` | Microsoft tenant id. | Source only / confirm per environment |
| `MVP_BETA_MODE` | Mvp beta mode. | Source only / confirm per environment |
| `MVP_CONTEXT_ALLOWED_FILE_MIME_TYPES` | Mvp context allowed file mime types. | Source only / confirm per environment |
| `MVP_CONTEXT_ATTACHMENT_MAX_FILE_SIZE_BYTES` | Mvp context attachment max file size bytes. | Source only / confirm per environment |
| `MVP_ENABLED_COMMUNICATION_PROVIDERS` | Mvp enabled communication providers. | Source only / confirm per environment |
| `MVP_ENABLE_ADVANCED_CONNECTORS` | Mvp enable advanced connectors. | Source only / confirm per environment |
| `MVP_ENABLE_AGENT_FILES_ADVANCED_SYNC` | Mvp enable agent files advanced sync. | Source only / confirm per environment |
| `MVP_ENABLE_AGENT_FILES_GITHUB_BRANCH_SYNC` | Mvp enable agent files github branch sync. | Source only / confirm per environment |
| `MVP_ENABLE_AGENT_FILES_GITHUB_PR_SYNC` | Mvp enable agent files github pr sync. | Source only / confirm per environment |
| `MVP_ENABLE_AUDIO_TRANSCRIPTION` | Mvp enable audio transcription. | Source only / confirm per environment |
| `MVP_ENABLE_CALENDAR_SYNC` | Mvp enable calendar sync. | Source only / confirm per environment |
| `MVP_ENABLE_CALENDLY` | Mvp enable calendly. | Source only / confirm per environment |
| `MVP_ENABLE_CLIENT_PORTAL` | Mvp enable client portal. | Source only / confirm per environment |
| `MVP_ENABLE_GITHUB_INTEGRATION` | Mvp enable github integration. | Source only / confirm per environment |
| `MVP_ENABLE_IMAGE_CONTEXT` | Mvp enable image context. | Source only / confirm per environment |
| `MVP_ENABLE_IMAGE_VISION_SUMMARY` | Mvp enable image vision summary. | Source only / confirm per environment |
| `MVP_ENABLE_PROJECT_FINANCE` | Mvp enable project finance. | Source only / confirm per environment |
| `MVP_ENABLE_PROJECT_SUBSCRIPTIONS` | Mvp enable project subscriptions. | Source only / confirm per environment |
| `MVP_EQUAL_PROJECT_ACCESS` | Mvp equal project access. | Source only / confirm per environment |
| `MVP_GITHUB_CONTENT_SCAN_ENABLED` | Mvp github content scan enabled. | Source only / confirm per environment |
| `MVP_GITHUB_PR_AUTOMATION_ENABLED` | Mvp github pr automation enabled. | Source only / confirm per environment |
| `MVP_GITHUB_READ_ONLY` | Mvp github read only. | Source only / confirm per environment |
| `MVP_GITHUB_WRITE_ACTIONS_ENABLED` | Mvp github write actions enabled. | Source only / confirm per environment |
| `MVP_IMAGE_CONTEXT_ALLOWED_MIME_TYPES` | Mvp image context allowed mime types. | Source only / confirm per environment |
| `MVP_IMAGE_CONTEXT_MAX_FILE_SIZE_BYTES` | Mvp image context max file size bytes. | Source only / confirm per environment |
| `MVP_MODE` | Mvp mode. | Source only / confirm per environment |
| `MVP_REQUIRE_MANAGER_APPROVAL` | Mvp require manager approval. | Source only / confirm per environment |
| `MVP_SHOW_VERSION_HISTORY` | Mvp show version history. | Source only / confirm per environment |
| `MVP_SIMPLE_CHANGE_APPLY` | Mvp simple change apply. | Source only / confirm per environment |
| `MVP_SMOKE_BASE_URL` | Mvp smoke base url. | Source only / confirm per environment |
| `MVP_SMOKE_CLIENT_EMAIL` | Mvp smoke client email. | Source only / confirm per environment |
| `MVP_SMOKE_CLIENT_PASSWORD` | Mvp smoke client password. | Source only / confirm per environment |
| `MVP_SMOKE_DEV_EMAIL` | Mvp smoke dev email. | Source only / confirm per environment |
| `MVP_SMOKE_DEV_PASSWORD` | Mvp smoke dev password. | Source only / confirm per environment |
| `MVP_SMOKE_EXPECT_AI` | Mvp smoke expect ai. | Source only / confirm per environment |
| `MVP_SMOKE_EXPECT_FIREFLIES_LIVE` | Mvp smoke expect fireflies live. | Source only / confirm per environment |
| `MVP_SMOKE_EXPECT_WORKER` | Mvp smoke expect worker. | Source only / confirm per environment |
| `MVP_SMOKE_KEEP_DATA` | Mvp smoke keep data. | Source only / confirm per environment |
| `MVP_SMOKE_MANAGER_EMAIL` | Mvp smoke manager email. | Source only / confirm per environment |
| `MVP_SMOKE_MANAGER_PASSWORD` | Mvp smoke manager password. | Source only / confirm per environment |
| `MVP_SMOKE_POLL_INTERVAL_MS` | Mvp smoke poll interval ms. | Source only / confirm per environment |
| `MVP_SMOKE_TIMEOUT_MS` | Mvp smoke timeout ms. | Source only / confirm per environment |
| `NODE_ENV` | Node env. | preview, production |
| `OBSERVABILITY_MODE` | Observability mode. | preview, production |
| `OPENAI_API_KEY` | Openai api key. | Source only / confirm per environment |
| `OPENAI_EMBEDDING_MODEL` | Openai embedding model. | Source only / confirm per environment |
| `OPENAI_GENERATION_MODEL` | Openai generation model. | Source only / confirm per environment |
| `OPENAI_TRANSCRIPTION_MODEL` | Openai transcription model. | Source only / confirm per environment |
| `ORCHESTRA_PROFILE` | Orchestra profile. | Source only / confirm per environment |
| `PASSWORD_HASH_COST` | Password hash cost. | Source only / confirm per environment |
| `PGHOST` | Pghost. | preview, production |
| `PGHOST_UNPOOLED` | Pghost unpooled. | preview, production |
| `PGPASSWORD` | Pgpassword. | preview, production |
| `PG_BIN` | Pg bin. | Source only / confirm per environment |
| `PLAYGROUND_API_ORIGIN` | Playground api origin. | Source only / confirm per environment |
| `PLAYGROUND_FOUNDER_SEED_JSON` | Playground founder seed json. | preview, production |
| `PLAYGROUND_PREVIEW_ACCOUNTS_JSON` | Playground preview accounts json. | Source only / confirm per environment |
| `PLAYGROUND_STORAGE_DRIVER` | Playground storage driver. | preview, production |
| `PLAYGROUND_VERCEL_PUBLIC_DIR` | Playground vercel public dir. | Source only / confirm per environment |
| `PORT` | Port. | Source only / confirm per environment |
| `POSTGRES_DATABASE` | Postgres database. | preview, production |
| `POSTGRES_PASSWORD` | Postgres password. | preview, production |
| `POSTGRES_PRISMA_URL` | Postgres prisma url. | preview, production |
| `POSTGRES_URL_NON_POOLING` | Postgres url non pooling. | preview, production |
| `QUEUE_MODE` | Queue mode. | preview, production |
| `QUEUE_PREFIX` | Queue prefix. | preview, production |
| `RAILWAY_SERVICE_NAME` | Railway service name. | Source only / confirm per environment |
| `RATE_LIMIT_ENABLED` | Rate limit enabled. | Source only / confirm per environment |
| `RATE_LIMIT_MAX` | Rate limit max. | Source only / confirm per environment |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window ms. | Source only / confirm per environment |
| `REDIS_URL` | Redis url. | production |
| `REQUIRE_FIREFLIES_LIVE` | Require fireflies live. | Source only / confirm per environment |
| `RERANK_FAIL_OPEN_TO_DETERMINISTIC` | Rerank fail open to deterministic. | Source only / confirm per environment |
| `RERANK_MAX_CANDIDATES` | Rerank max candidates. | Source only / confirm per environment |
| `RERANK_MIN_SCORE` | Rerank min score. | Source only / confirm per environment |
| `RERANK_PROVIDER` | Rerank provider. | Source only / confirm per environment |
| `RERANK_TOP_K` | Rerank top k. | Source only / confirm per environment |
| `RETRIEVAL_ACCEPTED_TRUTH_BOOST` | Retrieval accepted truth boost. | Source only / confirm per environment |
| `RETRIEVAL_COMM_WEIGHT` | Retrieval comm weight. | Source only / confirm per environment |
| `RETRIEVAL_DOC_WEIGHT` | Retrieval doc weight. | Source only / confirm per environment |
| `RETRIEVAL_MIN_SCORE` | Retrieval min score. | Source only / confirm per environment |
| `RETRIEVAL_TOP_K` | Retrieval top k. | Source only / confirm per environment |
| `RETRIEVAL_USE_HYBRID` | Retrieval use hybrid. | Source only / confirm per environment |
| `S3_ACCESS_KEY_ID` | S3 access key id. | Source only / confirm per environment |
| `S3_BUCKET` | S3 bucket. | Source only / confirm per environment |
| `S3_ENDPOINT` | S3 endpoint. | Source only / confirm per environment |
| `S3_REGION` | S3 region. | Source only / confirm per environment |
| `S3_SECRET_ACCESS_KEY` | S3 secret access key. | Source only / confirm per environment |
| `SECURITY_HEADERS_ENABLED` | Security headers enabled. | Source only / confirm per environment |
| `SIGNED_URL_TTL_SECONDS` | Signed url ttl seconds. | Source only / confirm per environment |
| `SIGNUP_ALLOWED_EMAIL_DOMAINS` | Signup allowed email domains. | Source only / confirm per environment |
| `SIGNUP_MODE` | Controls account registration. | preview, production |
| `SLACK_APP_CONFIG_TOKEN` | Slack app config token. | Source only / confirm per environment |
| `SLACK_APP_CREATE_TEAM_ID` | Slack app create team id. | Source only / confirm per environment |
| `SLACK_BACKFILL_ENABLED` | Slack backfill enabled. | Source only / confirm per environment |
| `SLACK_CLIENT_ID` | Slack client id. | Source only / confirm per environment |
| `SLACK_CLIENT_SECRET` | Slack client secret. | Source only / confirm per environment |
| `SLACK_CONNECTOR_ENABLED` | Slack connector enabled. | Source only / confirm per environment |
| `SLACK_FILE_INGESTION_ENABLED` | Slack file ingestion enabled. | Source only / confirm per environment |
| `SLACK_INCLUDE_BOT_MESSAGES_DEFAULT` | Slack include bot messages default. | Source only / confirm per environment |
| `SLACK_INCLUDE_DMS_DEFAULT` | Slack include dms default. | Source only / confirm per environment |
| `SLACK_INCLUDE_PRIVATE_CHANNELS_DEFAULT` | Slack include private channels default. | Source only / confirm per environment |
| `SLACK_MAX_BACKFILL_DAYS` | Slack max backfill days. | Source only / confirm per environment |
| `SLACK_OPTIONAL_SCOPES` | Slack optional scopes. | Source only / confirm per environment |
| `SLACK_REDIRECT_URI` | Slack redirect uri. | Source only / confirm per environment |
| `SLACK_SCOPES` | Slack scopes. | Source only / confirm per environment |
| `SLACK_SIGNING_SECRET` | Slack signing secret. | Source only / confirm per environment |
| `SLACK_SYNC_BATCH_SIZE` | Slack sync batch size. | Source only / confirm per environment |
| `SLACK_WEBHOOKS_ENABLED` | Slack webhooks enabled. | Source only / confirm per environment |
| `SLACK_WRITE_ACTIONS_ENABLED` | Slack write actions enabled. | Source only / confirm per environment |
| `SMOKE_ALLOW_LOCALHOST_HTTP` | Smoke allow localhost http. | Source only / confirm per environment |
| `SMOKE_BASE_URL` | Smoke base url. | Source only / confirm per environment |
| `SMOKE_CLIENT_EMAIL` | Smoke client email. | Source only / confirm per environment |
| `SMOKE_CLIENT_PASSWORD` | Smoke client password. | Source only / confirm per environment |
| `SMOKE_CLIENT_PORTAL` | Smoke client portal. | Source only / confirm per environment |
| `SMOKE_DEV_EMAIL` | Smoke dev email. | Source only / confirm per environment |
| `SMOKE_DEV_PASSWORD` | Smoke dev password. | Source only / confirm per environment |
| `SMOKE_DOCUMENT_PATH` | Smoke document path. | Source only / confirm per environment |
| `SMOKE_EXPECT_AI` | Smoke expect ai. | Source only / confirm per environment |
| `SMOKE_EXPECT_WORKER` | Smoke expect worker. | Source only / confirm per environment |
| `SMOKE_KEEP_DATA` | Smoke keep data. | Source only / confirm per environment |
| `SMOKE_MANAGER_EMAIL` | Smoke manager email. | Source only / confirm per environment |
| `SMOKE_MANAGER_PASSWORD` | Smoke manager password. | Source only / confirm per environment |
| `SMOKE_MANUAL_IMPORT_PATH` | Smoke manual import path. | Source only / confirm per environment |
| `SMOKE_ORG_NAME` | Smoke org name. | Source only / confirm per environment |
| `SMOKE_POLL_INTERVAL_MS` | Smoke poll interval ms. | Source only / confirm per environment |
| `SMOKE_PROJECT_NAME` | Smoke project name. | Source only / confirm per environment |
| `SMOKE_TIMEOUT_MS` | Smoke timeout ms. | Source only / confirm per environment |
| `SOCRATES_CLASSIFIER_MODEL` | Socrates classifier model. | Source only / confirm per environment |
| `SOCRATES_CURRENT_TRUTH_EVIDENCE_LIMIT` | Socrates current truth evidence limit. | Source only / confirm per environment |
| `SOCRATES_DASHBOARD_EVIDENCE_LIMIT` | Socrates dashboard evidence limit. | Source only / confirm per environment |
| `SOCRATES_DIFF_EVIDENCE_LIMIT` | Socrates diff evidence limit. | Source only / confirm per environment |
| `SOCRATES_EMBEDDING_COST_PER_1M` | Socrates embedding cost per 1m. | Source only / confirm per environment |
| `SOCRATES_EMBEDDING_MODEL` | Socrates embedding model. | Source only / confirm per environment |
| `SOCRATES_ENABLE_EVIDENCE_ONLY_DEGRADED_MODE` | Socrates enable evidence only degraded mode. | Source only / confirm per environment |
| `SOCRATES_ENABLE_MODEL_FALLBACK` | Socrates enable model fallback. | Source only / confirm per environment |
| `SOCRATES_ENABLE_RERANKER` | Socrates enable reranker. | Source only / confirm per environment |
| `SOCRATES_GENERATION_TIMEOUT_MS` | Socrates generation timeout ms. | Source only / confirm per environment |
| `SOCRATES_GROQ_TIMEOUT_MS` | Socrates groq timeout ms. | Source only / confirm per environment |
| `SOCRATES_HISTORY_EVIDENCE_LIMIT` | Socrates history evidence limit. | Source only / confirm per environment |
| `SOCRATES_MAX_ANSWER_CHARS` | Socrates max answer chars. | Source only / confirm per environment |
| `SOCRATES_MAX_CITATIONS` | Socrates max citations. | Source only / confirm per environment |
| `SOCRATES_MAX_CLASSIFICATION_JOBS_PER_PROJECT` | Socrates max classification jobs per project. | Source only / confirm per environment |
| `SOCRATES_MAX_CONCURRENT_STREAMS_PER_PROJECT` | Socrates max concurrent streams per project. | Source only / confirm per environment |
| `SOCRATES_MAX_CONCURRENT_STREAMS_PER_USER` | Socrates max concurrent streams per user. | Source only / confirm per environment |
| `SOCRATES_MAX_CONTEXT_TOKENS` | Socrates max context tokens. | Source only / confirm per environment |
| `SOCRATES_MAX_DAILY_COST_PER_PROJECT` | Socrates max daily cost per project. | Source only / confirm per environment |
| `SOCRATES_MAX_DAILY_COST_PER_USER` | Socrates max daily cost per user. | Source only / confirm per environment |
| `SOCRATES_MAX_EVIDENCE_EXCERPT_CHARS` | Socrates max evidence excerpt chars. | Source only / confirm per environment |
| `SOCRATES_MAX_EVIDENCE_ITEMS` | Socrates max evidence items. | Source only / confirm per environment |
| `SOCRATES_MAX_HISTORY_TURNS` | Socrates max history turns. | Source only / confirm per environment |
| `SOCRATES_MAX_OPEN_TARGETS` | Socrates max open targets. | Source only / confirm per environment |
| `SOCRATES_MAX_OUTPUT_TOKENS` | Socrates max output tokens. | Source only / confirm per environment |
| `SOCRATES_MAX_REPAIR_ATTEMPTS` | Socrates max repair attempts. | Source only / confirm per environment |
| `SOCRATES_MAX_REQUESTS_PER_PROJECT_PER_WINDOW` | Socrates max requests per project per window. | Source only / confirm per environment |
| `SOCRATES_MAX_REQUESTS_PER_USER_PER_WINDOW` | Socrates max requests per user per window. | Source only / confirm per environment |
| `SOCRATES_MAX_RERANK_CANDIDATES` | Socrates max rerank candidates. | Source only / confirm per environment |
| `SOCRATES_MAX_RETRIEVAL_CANDIDATES` | Socrates max retrieval candidates. | Source only / confirm per environment |
| `SOCRATES_MAX_SAME_SOURCE_CITATIONS` | Socrates max same source citations. | Source only / confirm per environment |
| `SOCRATES_MAX_SAME_SOURCE_ITEMS` | Socrates max same source items. | Source only / confirm per environment |
| `SOCRATES_MODEL_FALLBACK` | Socrates model fallback. | Source only / confirm per environment |
| `SOCRATES_MODEL_FALLBACK_INPUT_COST_PER_1M` | Socrates model fallback input cost per 1m. | Source only / confirm per environment |
| `SOCRATES_MODEL_FALLBACK_OUTPUT_COST_PER_1M` | Socrates model fallback output cost per 1m. | Source only / confirm per environment |
| `SOCRATES_MODEL_FAST` | Socrates model fast. | Source only / confirm per environment |
| `SOCRATES_MODEL_FAST_INPUT_COST_PER_1M` | Socrates model fast input cost per 1m. | Source only / confirm per environment |
| `SOCRATES_MODEL_FAST_OUTPUT_COST_PER_1M` | Socrates model fast output cost per 1m. | Source only / confirm per environment |
| `SOCRATES_MODEL_HIGH_QUALITY` | Socrates model high quality. | Source only / confirm per environment |
| `SOCRATES_MODEL_HIGH_QUALITY_INPUT_COST_PER_1M` | Socrates model high quality input cost per 1m. | Source only / confirm per environment |
| `SOCRATES_MODEL_HIGH_QUALITY_OUTPUT_COST_PER_1M` | Socrates model high quality output cost per 1m. | Source only / confirm per environment |
| `SOCRATES_MODEL_STRATEGY` | Socrates model strategy. | Source only / confirm per environment |
| `SOCRATES_OPENAI_API_KEY` | Socrates openai api key. | production |
| `SOCRATES_OPENAI_MODEL` | Socrates openai model. | Source only / confirm per environment |
| `SOCRATES_PROVENANCE_EVIDENCE_LIMIT` | Socrates provenance evidence limit. | Source only / confirm per environment |
| `SOCRATES_RATE_LIMIT_WINDOW_MS` | Socrates rate limit window ms. | Source only / confirm per environment |
| `SOCRATES_RERANK_COST_PER_1K` | Socrates rerank cost per 1k. | Source only / confirm per environment |
| `SOCRATES_RERANK_MAX_CANDIDATES` | Socrates rerank max candidates. | Source only / confirm per environment |
| `SOCRATES_RERANK_MAX_COST_PER_QUERY` | Socrates rerank max cost per query. | Source only / confirm per environment |
| `SOCRATES_RERANK_MIN_CANDIDATES` | Socrates rerank min candidates. | Source only / confirm per environment |
| `SOCRATES_RERANK_MODEL` | Socrates rerank model. | Source only / confirm per environment |
| `SOCRATES_RERANK_PROVIDER` | Socrates rerank provider. | Source only / confirm per environment |
| `SOCRATES_RERANK_TIMEOUT_MS` | Socrates rerank timeout ms. | Source only / confirm per environment |
| `SOCRATES_RERANK_TOP_K` | Socrates rerank top k. | Source only / confirm per environment |
| `SOCRATES_RETRIEVAL_TIMEOUT_MS` | Socrates retrieval timeout ms. | Source only / confirm per environment |
| `SOCRATES_RETRIEVAL_TOP_K` | Socrates retrieval top k. | Source only / confirm per environment |
| `SOCRATES_STREAM_RATE_LIMIT_MAX` | Socrates stream rate limit max. | Source only / confirm per environment |
| `SOCRATES_STREAM_RATE_LIMIT_WINDOW_MS` | Socrates stream rate limit window ms. | Source only / confirm per environment |
| `SOCRATES_SUMMARY_MODEL` | Socrates summary model. | Source only / confirm per environment |
| `STAGING_DATABASE_URL` | Staging database url. | Source only / confirm per environment |
| `STAGING_MVP_SMOKE_BASE_URL` | Staging mvp smoke base url. | Source only / confirm per environment |
| `STAGING_SMOKE_BASE_URL` | Staging smoke base url. | Source only / confirm per environment |
| `STORAGE_DRIVER` | Storage driver. | Source only / confirm per environment |
| `STORAGE_LOCAL_ROOT` | Storage local root. | Source only / confirm per environment |
| `TRACE_EXPORTER_OTLP_ENDPOINT` | Trace exporter otlp endpoint. | Source only / confirm per environment |
| `UPLOAD_RATE_LIMIT_MAX` | Upload rate limit max. | Source only / confirm per environment |
| `UPLOAD_RATE_LIMIT_WINDOW_MS` | Upload rate limit window ms. | Source only / confirm per environment |
| `UPTIME_CHECK_URLS` | Uptime check urls. | Source only / confirm per environment |
| `VAR_FIREFLIES_SMOKE_EXPECT_LIVE_API_VALUE` | Var fireflies smoke expect live api value. | Source only / confirm per environment |
| `VAR_FIREFLIES_SMOKE_EXPECT_WEBHOOK_VALUE` | Var fireflies smoke expect webhook value. | Source only / confirm per environment |
| `VAR_MVP_SMOKE_EXPECT_FIREFLIES_LIVE_VALUE` | Var mvp smoke expect fireflies live value. | Source only / confirm per environment |
| `VERCEL` | Vercel. | Source only / confirm per environment |
| `VITE_API_URL` | Vite api url. | Source only / confirm per environment |
| `VITE_AUTH_MODE` | Vite auth mode. | Source only / confirm per environment |
| `VITE_MEET_URL` | Meet destination in the CRM web build. | Source only / confirm per environment |
| `VITE_PREVIEW_MODE` | Vite preview mode. | Source only / confirm per environment |
| `VSCODE_CONNECTOR_TOKEN_SECRET` | Vscode connector token secret. | preview, production |
| `VSCODE_SOCRATES_MODEL` | Vscode socrates model. | Source only / confirm per environment |
| `WEBHOOK_RATE_LIMIT_MAX` | Webhook rate limit max. | Source only / confirm per environment |
| `WEBHOOK_RATE_LIMIT_WINDOW_MS` | Webhook rate limit window ms. | Source only / confirm per environment |
| `WHATSAPP_APP_SECRET` | Whatsapp app secret. | Source only / confirm per environment |
| `WHATSAPP_READINESS_MODE` | Whatsapp readiness mode. | Source only / confirm per environment |
| `WHATSAPP_WEBHOOK_VERIFY_TOKEN` | Whatsapp webhook verify token. | Source only / confirm per environment |
| `WORKER_CONCURRENCY` | Worker concurrency. | preview, production |
| `WORKSPACE_NAME` | Workspace name. | preview, production |
| `WORKSPACE_SLUG` | Workspace slug. | preview, production |
