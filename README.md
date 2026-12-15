# Ultimate Chess v0.2

Open ultimate-chess.html in a modern browser for offline play. Choose **Learn to play** for a guided, unrated game. Follow the green squares to combine a knight and bishop and make your first move. **Play Fusion** starts an untimed game against the computer. Choose **Play a friend** for local or online matches, or **More games** for the full mode list and custom settings. Use the UC button at top left to return home. Export progress through Profile before moving between browsers, domains or local file paths.

## Modes

- Custom Fusion matches give each side 60 seconds by default. Select a source then a destination. Three combinations are allowed per side. Swap within the same rank to rearrange troops. Kings stay home. The game restores the standard position if either king starts in check. The field guide lists all fifteen recipes. Local players pass the screen between preparations.
- Classic includes castling, en passant, four promotion choices, checkmate and stalemate. Repetition and fifty moves trigger automatic draws. The game checks common insufficient-material cases. Practice supports undo, redo, hints and a material estimate.
- Dynamic Fusion uses adjacent pieces. Combining costs one turn and must keep the king safe.
- Sandbox uses an 8 by 8 board. Edit an army with signed color brushes. Toggle check rules, in-game fusion or a bot. Share exports a compact board code. Import a scenario in edit mode. Scenario codes omit history and special move rights.
- Randomized uses a shared numeric seed for mirrored armies without castling.
- Overdrive uses per-piece cooldowns. Capture the opposing king. The host orders peer actions. Base delays in seconds are pawn 1, knight 2, bishop 2.5, rook 3, queen 4 and king 2.
- King's Last Stand has eight maps of eight waves plus endless survival. Defend the crown with gold from defeated enemies. Select a deployed defender to upgrade or sell it. An equal-level adjacent knight can combine with a bishop, rook or queen. Bosses arrive every fourth wave.

## Opponents and ratings

Stockfish 17.1 lite single runs in a dedicated browser worker for Classic. Low ratings add random legal moves and reduce search time and skill. Strength estimates, especially 100 Elo, are uncalibrated. Other chess modes use a separate time-limited worker with ordered alpha-beta search and a material and centralization evaluation. Overdrive uses a short tactical selection and reaction delay. If a worker fails or stalls, a legal fallback is selected.

Classic, Fusion, Dynamic and Overdrive have individual local solo and peer ratings with a minimum of 100. K is 64 for the first ten matches and 32 thereafter. Ratings, XP and achievements live on the device. They are editable and unofficial. Practice, watching bots and Sandbox are unrated.

## Peer setup

Choose Play a friend → Play Fusion online. One player creates a room, then sends the six-character code or invite link privately. The guest opens the link and selects Join room. The host plays White. Other online modes are available in the friend menu. Keep both pages open. If interrupted, select Reconnect and have the same host create a fresh invite. The guest sends the last sequence number and board hash to resume.

Quick rooms use the PeerJS public signaling service to introduce peers. Gameplay travels over an ordered WebRTC data channel. Room codes are short-lived invitations, not proof of identity. Only share them with people you trust. For private signaling or manual exchange, expand Other ways to connect. In manual mode the host sends an offer, the guest returns an answer and the host applies it. These descriptions can contain network addresses.

For self-hosted exchange, run npm ci then node server.js on a separate host. PORT defaults to 8080. Place it behind an HTTPS reverse proxy supporting WebSocket upgrades and rate limiting. Configure the wss URL on both devices. The host selects Host on server and shares the link or code. The guest checks the signaling address and joins. The relay pairs up to two clients for three minutes and forwards connection descriptions. It stores no match state. Do not expose an unrestricted public relay without abuse controls.

STUN is configurable. Restrictive networks may require a TURN relay and temporary credentials. TURN passwords are session input only. Reconnect with the original host and both game pages still open. The guest can request missing moves from the host by sequence number and state hash. Reloading loses the session. Only exchange invites with trusted players. Host timing and local results are not authoritative rankings.

## Profiles and progression

Sign in or create a local username and password. New accounts copy guest progress once. Password verification uses a unique salt and PBKDF2-SHA256. Saves remain editable browser data. There is no central account service, cross-device sync, password reset or privileged server access. The optional owner file is a separate private credential. Its encrypted contents and password do not ship with the game. An owner banner is cosmetic. Use Profile to change banners or export progress. Guest saves from v0.1 remain available.

Earn daily XP for completing a game, winning or using a fused army after at least six half-moves. Daily goals reset at midnight UTC. Open Profile to see streaks and unlocks. Sound and display settings include music, reduced motion and screen shake.

After a turn-based match choose Review game or No thanks. The optional worker checks each move against alternatives and the opponent's immediate response. Amber squares indicate the actual move and green squares show alternative squares. These are shallow estimates. No position goes to an external analysis service. Sandbox, Overdrive and the guided lesson omit review.

## Build and test

Use Node 22 or newer. Run npm ci, npm run lint, npm run typecheck, npm test and npm run build. The production output is dist/ plus ultimate-chess.html. The HTML embeds the font, audio synthesis, graphics, worker scripts, WebAssembly and third-party notices. The compressed engine source is available alongside the game in this repository through Credits.

Run npx playwright install chromium and npm run browser. Set CHROME to an installed Chromium executable if needed. For the hosted test run python3 -m http.server 8000 and set URL=http://127.0.0.1:8000/dist/ before running the browser suite. With the static server running on port 8000, npm run rtc launches a local PeerServer and tests two Chromium peers connecting, playing, disconnecting and resuming. The default peer test connects the protocol handlers through a test harness. RTC=1 selects actual manual WebRTC negotiation on a machine with available network interfaces.

## Publishing

For GitHub Pages, select GitHub Actions as Pages source and push the project including .github/workflows/pages.yml to main. The workflow builds and tests the game, deploys dist and retains artifacts. A main commit titled Release v0.2 or a new version tag triggers the release job. Verify that the game opens under the repository path and completes a move before announcing it.

For Bunny.net, extract ultimate-chess-web.zip. Upload the contents directly to the storage zone root or a subdirectory, retaining all filenames. Connect the storage zone to a pull zone, enable HTTPS, serve index.html as the default document and serve manifest.webmanifest as application/manifest+json. Allow JavaScript, WebAssembly, blob workers, data images and inline scripts and styles. Revalidate sw.js and index.html on each visit and purge changed paths after deploying. Close all open game tabs to activate an updated service worker. The PWA caches the game on first successful online load. No Node process is needed on static hosts.

## Bundled components

See THIRD-PARTY.txt and Credits. The Stockfish.js archive contains upstream source and build inputs from commit 602fd7e1a571a2be71f242942db90483731f2a1f, omitting generated distributions and examples. The included lite network has SHA-256 9067e33176e8c5edb7aa8db6a3aedd012f84a1f39872e86357c6c2d0993f314d. Extract stockfish-source.tar.gz and use the upstream Emscripten build script with --lite --single-threaded. The game loads the unchanged compiled worker with an in-memory fetch adapter. The project owner's separate license is not supplied in this archive.

## Verification limits

Chromium desktop and touch emulation were used. Safari, Firefox, native mobile installation, cross-network connectivity, TURN and public signaling uptime remain unverified. Campaign balancing and estimated bot ratings need human playtesting. Tutorials are short exercises. Analysis uses hints and a material bar, without a full engine variation explorer.
