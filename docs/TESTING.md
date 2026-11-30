# Verification guide

Run `npm run typecheck`, `npm test`, `npm run build` and `npm audit`. The unit suite checks identity entropy, password hashes, same-origin requests, bounded inputs, safe review URLs, SSO signature boundaries, note conflicts, poll closure, normalized strokes, moderator roles, focus deadlines, summary evidence and media token grants.

With Next.js at http://localhost:3000 and LiveKit at ws://localhost:7880, run `npm run test:integration`. Separate cookie jars act as host, guest and outsider. The script exercises the actual API/database: waiting-room denial, host admission, multi-user chat/hand/reactions, note races, one-vote identity, poll closure, board idempotency, review/feedback/summary persistence, locking, removal, meeting end, CSRF and account/session revocation. It creates test records in the configured database.

`npm run test:media` uses official LiveKit native clients, tokens obtained from the real app, generated camera/screen frames and a generated 440 Hz audio signal. A second independently authenticated client subscribes and decodes frames; success requires camera, screen and non-silent audio to arrive. It also tests moderation and fresh-token denial after removal. No physical camera/microphone or private media is captured.

## Browser acceptance

Run `TEST_BASE_URL=http://localhost:5175 npm run test:scheduling` against a running local app (PowerShell: `$env:TEST_BASE_URL='http://localhost:5175'; npm run test:scheduling`). It checks schedule persistence, date validation, chronological upcoming meetings, private history, invite previews and early joining with the waiting room. It ends the test meetings afterward. In the browser, also schedule a meeting, copy its invite, reload to confirm persistence, and check the Schedule form at desktop and 390px widths.

1. Load the homepage at desktop and 390px mobile width. Check horizontal overflow, keyboard focus, both themes, motion preference and navigation.
2. Create a room, inspect preview, test permission denial, join muted and confirm connected status. On a real device, deliberately grant mic/camera access and check selection, echo cancellation and track cleanup on leave.
3. Join from another browser/device/session. The host must admit it before token issuance. Test denial, reconnect, room lock and removal.
4. Use chat, notes, board, polls, reactions, raised hand, action items, decisions and review markers. Switch panels with an unsaved note draft and confirm recovery.
5. Present a browser tab and entire screen where supported. Verify remote output. Screen-share audio varies by platform/browser. Test PiP on a published video track in a supported desktop browser.
6. Simulate network loss, restore it and observe reconnection. End the meeting; verify everyone leaves and future tokens fail. Download the recap and inspect ratings/notes/markers.
7. On public infrastructure, repeat from two unrelated networks and a mobile network. Local/native tests do not prove restrictive-network TURN/TLS or mobile hardware behavior.

### Phone camera stability

Phones use 640×360 camera capture at 15 fps and a single outgoing video encoding. Desktop capture remains 720p with simulcast. The same phone profile applies in the device preview, on joining with video enabled, and when enabling the camera later in a call. Preview captures are serialized and released on replacement or leaving the preview, including permission requests that resolve late. Camera permission or device failures should show an error while keeping the meeting connected.

On a physical iPhone with Safari and an Android phone with Chrome, join a deployed HTTPS meeting with a second participant. Test joining with video already enabled, enabling it after joining, switching cameras, and toggling it repeatedly. Keep a call running for at least ten minutes with both cameras on. Confirm the other participant receives video, no camera capture remains after leaving, and denying camera permission leaves the audio meeting usable. Browser device emulation and synthetic media checks do not reproduce phone memory pressure or native camera drivers.

Docker Compose, DNS, public TLS, provider quotas and parent-site SSO require deployment-owner infrastructure. Document which tests actually ran; do not label configuration files as a verified public deployment.
