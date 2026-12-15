# Ultimate Chess v0.1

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

Use HTTPS or the standalone file where supported. The host chooses Multiplayer and match rules, then Connect peers and Offer. Copy the entire generated code privately. The guest pastes it into the same panel and chooses Answer. Send the resulting answer back privately. The host replaces the offer with the answer and selects Apply. ICE descriptions can include network addresses.

For automatic exchange, run npm ci then node server.js on a separate host. PORT defaults to 8080. Place it behind an HTTPS reverse proxy supporting WebSocket upgrades and rate limiting. Configure the wss URL on both devices. The host selects Create invite and shares the link or code. The guest checks the signaling address and joins. The relay pairs up to two clients for three minutes and forwards connection descriptions. It stores no match state. Do not expose an unrestricted public relay without abuse controls.

STUN is configurable. Restrictive networks may require a TURN relay and temporary credentials. TURN passwords are session input only. Reconnect with the original host and both game pages still open. The guest can request missing moves from the host by sequence number and state hash. Reloading loses the session. Only exchange invites with trusted players. Host timing and local results are not authoritative rankings.

## Build and test

Use Node 22 or newer. Run npm ci, npm run lint, npm run typecheck, npm test and npm run build. The production output is dist/ plus ultimate-chess.html. The HTML embeds the font, audio synthesis, graphics, worker scripts, WebAssembly and third-party notices. The compressed engine source is available alongside the game in this repository through Credits.

Run npx playwright install chromium and npm run browser. Set CHROME to an installed Chromium executable if needed. For the hosted test run python3 -m http.server 8000 and set URL=http://127.0.0.1:8000/dist/ before running the browser suite. The default peer test connects the protocol handlers through a test harness. RTC=1 selects actual manual WebRTC negotiation on a machine with available network interfaces.

## Publishing

For GitHub Pages, select GitHub Actions as Pages source and push the project including .github/workflows/pages.yml to main. The workflow builds and tests the game, deploys dist and retains artifacts. Pushing tag v0.1 triggers a release job. Verify that the game opens under the repository path and completes a move before announcing it.

For Bunny.net, extract ultimate-chess-web.zip. Upload the contents directly to the storage zone root or a subdirectory, retaining all filenames. Connect the storage zone to a pull zone, enable HTTPS, serve index.html as the default document and serve manifest.webmanifest as application/manifest+json. Allow JavaScript, WebAssembly, blob workers, data images and inline scripts and styles. Revalidate sw.js and index.html on each visit and purge changed paths after deploying. Close all open game tabs to activate an updated service worker. The PWA caches the game on first successful online load. No Node process is needed on static hosts.

## Bundled components

See THIRD-PARTY.txt and Credits. The Stockfish.js archive contains upstream source and build inputs from commit 602fd7e1a571a2be71f242942db90483731f2a1f, omitting generated distributions and examples. The included lite network has SHA-256 9067e33176e8c5edb7aa8db6a3aedd012f84a1f39872e86357c6c2d0993f314d. Extract stockfish-source.tar.gz and use the upstream Emscripten build script with --lite --single-threaded. The game loads the unchanged compiled worker with an in-memory fetch adapter. The project owner's separate license is not supplied in this archive.

## Verification limits

Chromium desktop and touch emulation were used. Safari, Firefox, native mobile installation, wide-area WebRTC, TURN, live reconnect and public deployments remain unverified. Campaign balancing and estimated bot ratings need human playtesting. Tutorials are short exercises. Analysis uses hints and a material bar, without a full engine variation explorer.
