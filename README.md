# Playground Meet

Start a video call from your browser, invite people with a link, and keep the discussion and feedback in one place. Playground Meet pairs LiveKit calls with a shared browser, notes, a whiteboard, and an exportable meeting recap.

[**Open Playground Meet**](https://playground-meet.vercel.app/) · [Run locally](#run-locally) · [Deploy on Vercel](docs/VERCEL.md) · [MIT license](LICENSE)

![Playground Meet homepage with controls to start or join a meeting and a recent meetings panel](docs/assets/home.jpg)

## What you can do

| Feature                  | What it does                                                                                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Start or join a call** | Create a meeting as a guest, share its invite link, and check your camera and microphone before joining. Sign in to keep meeting history across devices.          |
| **Run the meeting**      | Admit guests from the waiting room, lock the room, moderate participants, or end the call for everyone. Share your screen and pin a participant in your own view. |
| **Browse together**      | Search privately, then show the results to everyone inside Meet. Present a browser window live or share an annotated link.                                        |
| **Work together**        | Use chat, reactions, raised hands, shared notes, a whiteboard, polls, action items with owners and due dates, a decision log, and a product review brief.         |
| **Follow up**            | Review notes and timestamped feedback, rate the meeting, and download a Markdown summary.                                                                         |

### Schedule a meeting

On the homepage, choose **Schedule**, enter your name and meeting name, then pick a future date and time in your device's time zone. **Schedule meeting** saves the meeting and gives you an invite link to share. Upcoming meetings appear on the homepage in date order, with a copy-link control. Invite previews show the scheduled time in each guest's time zone. You can join early to check devices; the waiting room remains on by default.

### Meeting tools

Hover over **More tools** or tap it to open the menu. **Countdown** lets the host start, pause and resume a room-wide timer. **Bookmarks** saves labeled timestamps in the recap and downloadable summary. Action items, Decision log and Product review are under **More options**.

### Notes and polls

Open **More tools → Notes** to write privately in the current tab. **Share with everyone** puts a live copy on the meeting stage. One person presents a note at a time. The presenter can switch on **Allow others to edit**. **Only me** withdraws the presenter’s note and keeps a private copy. A host can also stop a presentation. Notes still shared when the meeting ends appear in the recap. Older saved meeting notes remain available separately.

In **Polls**, the host can open a question with two to six answers. Participants can change their votes until the host closes the poll. The speaker button controls that participant’s sounds for opening, vote confirmation and closing.

### Search and browse together

Open **Shared browser → Browse** to enter a website or search topic. **Open in new tab** opens a website directly on your device. **Preview** opens a public HTTPS link inside Meet when the site allows embedding. **Search** shows private Mwmbl results. Open any result in a new tab, or choose **Share to all** to share the list with the room. Clearing the address shows your four most recent entries for this call.

Use **Meeting tabs** for personal tab history, Wikipedia searches, and shared page annotations. **Share page** makes a link available to everyone. The host or presenter can stop sharing it.

Select **Present a tab or window → Choose tab or window** to show your live view as you browse. **Stop presenting** ends the stream. The presentation dialog’s **Browser options** can open the current address in a separate window or in Helium on Windows.

### Helium browser

**Open in Helium** launches a separate Windows browser window with Helium’s built-in ad blocking. On the presenter’s Windows PC, run `npm run setup:helium` once from this checkout with Node installed. Setup downloads the official x64 or ARM64 portable release, verifies its SHA-256 digest, and registers the `meet-helium` URL handler for that Windows user. Run it again to install the latest release. When presenting from a different browser, select the Helium **window** in the capture picker.

On macOS or Linux, open the meeting in Helium and use **Open separate window**. Other participants can watch in their own browsers. [Helium project and official downloads](https://github.com/imputnet/helium)

### Choose a camera background

During a call, open **Device settings → Background** and turn on your camera. Choose Blur, Linen, Loft or Atrium to change the background everyone sees. The live preview shows your selection. Close settings to keep it or choose Original to remove the effect.

The browser downloads the model from Playground Meet and processes camera frames on your device. This requires WebGL 2 and a compatible browser video pipeline. No API key or paid processing service is required.

### Record a meeting locally

Select **Record** in the call toolbar. Confirm, then choose the meeting tab in the browser picker. The recording follows what is visible in that tab, including cameras, screen shares, the whiteboard and open panels. Enable tab audio in the picker to include playback from chat videos and embedded pages. Meeting voices are included with either audio choice.

Recording prefers native MP4 (H.264/AAC); browsers without MP4 support show a clearly labelled WebM fallback. Standard capture targets 720p at 24 fps with a 1.5 Mbps video and 96 kbps audio budget (about 720 MB/hour; actual size varies). Encoding happens on the participant’s device, without server transcoding or video uploads.

On supported desktop browsers, select **Choose save location** first, then **Choose meeting tab**. Video chunks write directly to the selected device file with no IndexedDB duplicate. **Stop and save recording** finishes the file; keep the tab open until saving completes. File changes commit when the writable stream closes, so closing the browser or losing power before that can lose the recording.

Without a selected file, stopping starts a download and keeps a recovery copy in this browser. Browser copies automatically stop near 512 MiB or the available quota with a 32 MiB reserve; choose a device file for longer recordings. The recap’s **Local recordings** section shows format and size, offers another download, and lets you delete browser copies to reclaim space. Downloads may remain on disk after deleting the browser copy. Participants, including anyone joining late, see who is recording. Leaving or disconnecting also stops capture. The server receives only the start/stop status, never video chunks.

### Live transcription and meeting notes

Open **Transcript** in the meeting and select **Include my microphone**. Each speaker opts in separately. Meet uses NVIDIA Parakeet TDT 110M, an English model also offered by [OpenWhispr](https://github.com/OpenWhispr/openwhispr), with Silero voice detection to filter out non-speech. Recognition runs in the participant’s browser and shares finalized text with the speaker’s name and timestamp. Muting pauses microphone capture. Meet switches to Whisper if Parakeet fails. You can also select **Whisper** or **Lite** before starting.

In Chromium, Parakeet with Silero had a **2.77% word error rate** (23 edits across 829 words), compared with 3.98% for Whisper Base English using the same phrase splitter. The test used the first clip from each of 40 speakers in the [LibriSpeech clean validation split](https://huggingface.co/datasets/openslr/librispeech_asr/tree/71cacbfb7e2354c4226d01e70d77d5fca3d04ba1/clean/validation). It measures clean read English, so results can differ with noise or overlapping speech.

In **Transcript → Caption language for me**, each viewer can translate finalized English captions into Spanish, French, German, Hindi, Portuguese, or Simplified Chinese. The transcript panel shows the original alongside the translation. Close the panel to see new translated captions over the call. To turn translation off, select **English (original)**. The meeting transcript and exports keep the original English text.

The first dev start or build downloads and verifies the Parakeet assets (about 142 MiB), Whisper assets (about 97 MiB), and six OPUS-MT language packs (about 665 MiB combined). Meet serves these assets, and each browser downloads models as needed. The first translation in a language loads a pack of about 107–114 MiB plus the shared runtime. Transcription and translation require no API key, subscription, or per-minute fee.

After the meeting, open **Meeting recap → Meeting transcript** and choose **Download TXT** or **Download PDF** for the full speaker transcript. While other participants finish transcribing their last phrase, the recap shows a short finalization status.

Leaving a meeting downloads a Markdown summary of the discussion so far. Ending it for everyone downloads the final notes for connected participants. Notes include spoken highlights, a timestamped transcript, shared notes, decisions and action items. The recap also has a manual download button.

Invites and recaps use the branded `/playground-meet/` route. Existing `/room/` links redirect to the same meeting.

## A look inside

These screenshots show the current local build with example meeting data.

| Device check                                                                                         | In-call tools                                                         |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| ![Camera and microphone preview with device selectors and an invite button](docs/assets/prejoin.jpg) | ![Tools menu inside a LiveKit meeting](docs/assets/meeting-tools.jpg) |

| Shared browser                                                                                        | Meeting recap                                                                                      |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| ![Shared browser with two tabs and an annotation on the page preview](docs/assets/shared-browser.jpg) | ![Meeting recap with download controls, star rating, and optional feedback](docs/assets/recap.jpg) |

In a meeting, open **React → Explore stickers** to search the library. **3D portraits** has 100 illustrated portraits, with **Tech figures** and **World leaders** filters. **Desk objects**, **Mood sculptures**, **Pocket wildlife**, **Party props**, **Tech hardware**, and **Developer tools** use original, locally rendered 3D artwork. **City postcards**, **People & reactions**, and **Meeting reactions** include photo and illustrated stickers. Use **Edit pins** to save up to six quick reactions. Each browser starts with Jensen Huang, Elon Musk, and a laughing terminal. [Artwork credits](public/reactions/credits.html)

In **Chat**, choose **Everyone** or an admitted participant under **Send to**. Send text, pick a sticker, or share a named place or a device location. **Files** accepts multiple documents, presentations, images and other files up to 200 MB each. You can also drop files on the chat panel. Direct messages and their attachments are accessible only to the sender and recipient within the meeting. File contents are stored in the meeting database and removed with the room.

Open **More tools → Whiteboard** to draw on the meeting’s fullscreen canvas. Choose **Share to all** to present it alongside participant video. Admitted participants can draw together, see who is drawing, undo their own marks, and export the saved artwork as a landscape PDF. The presenter or host can stop presenting, and the host can clear the canvas.

The canvas includes a whole-mark **Eraser** and 12 standard ink colors. **Shapes** offers rectangles, rounded rectangles, ellipses, triangles, diamonds, hexagons, parallelograms, trapezoids, chevrons, document and database outlines, arrows, double arrows, elbow connectors and step connectors. Place multiline labels with **Text**, or search **Diagrams** for templates such as flowcharts, mind maps, conversion funnels and risk matrices. **Select and move** drags a mark or an entire inserted diagram. Use **Snap** for a 24-unit grid, and hold **Shift** while drawing for square shapes, circles or aligned lines.

Undo and redo apply to your own marks; an inserted diagram counts as one operation. Anyone admitted can erase shared marks, up to 50 per gesture. The person who made the latest erasure can restore it with **Undo last erasure**, preserving the original authors. Clearing the board resets that recovery and redo history. PDFs include colored shapes and Unicode labels, with all-marks, current-view and custom-area export options. With the canvas focused, use **P** for pen, **H** for pan, **E** for eraser, **V** for select and move, **T** for text and **L** for line; arrow keys pan and plus/minus zoom.

## Run locally

Install Node.js 22 or later and a [local LiveKit server](https://docs.livekit.io/transport/self-hosting/local/).

```sh
git clone https://github.com/PRABHMANNAT/playground-meet.git
cd playground-meet
npm ci
cp .env.example .env.local
livekit-server --dev --bind 127.0.0.1
```

On Windows, use `Copy-Item .env.example .env.local` and run the LiveKit Windows executable. In a second terminal, start the app.

```sh
npm run dev
```

Open [localhost:3000](http://localhost:3000/). Local data persists in PGlite under `.data/meet`, so you can start without a hosted database. See the [local development guide](docs/LOCAL-DEVELOPMENT.md) for configuration and troubleshooting.

## Deploy and verify

- [Vercel](docs/VERCEL.md) connects the Next.js app to hosted PostgreSQL and LiveKit. You can use the assigned `vercel.app` domain.
- [Docker](docs/DEPLOYMENT.md) runs the stack on your own host with HTTPS and TURN.
- [Architecture](docs/ARCHITECTURE.md), [security](docs/SECURITY.md), and [Playground SSO](docs/INTEGRATION.md) cover the app and its integrations.

The app uses Next.js, TypeScript, and React. LiveKit carries media over WebRTC. PostgreSQL stores meeting state in production. Rooms support up to 25 identities.

```sh
npm run typecheck
npm test
npm run build

# With the app and LiveKit running locally
npm run test:links
npm run test:integration
npm run test:media
```

See the [testing guide](docs/TESTING.md) for coverage and test requirements.

## Contributing and license

Open a [GitHub issue](https://github.com/PRABHMANNAT/playground-meet/issues) with reproduction steps for bugs or a short description of the workflow you want to improve. See [SECURITY.md](docs/SECURITY.md) for the app's security model.

The project code is available under the [MIT License](LICENSE). Playground branding, bundled fonts, and other third-party assets retain their respective rights. See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
