# Game of Microbes (v0.7.0)
Independent offline scientific adventure game, created for Stanley Woo. [Play on GitHub Pages](https://stanleywoosweeleong.github.io/Gameofmicrobes/).

Open index.html in a normal web browser with JavaScript enabled. The game, illustrations, interface and original synthesized audio are embedded. Internet is only needed to follow optional source links. On mobile, if Files/attachment preview does not execute JavaScript, serve from your local computer using python3 -m http.server 8000 and open the corresponding LAN URL in your phone's browser.

v0.7.0: the game speaks Chinese (Simplified), English and Malay. On the first launch a full-screen picker shows the game's title and three buttons, 中文 / English / Malay; the choice is saved and every later launch opens in that language. The button at the right end of the top bar shows the current language (中文 / EN / BM); tap it to pick another. Switching keeps the current card and position. Everything a player reads is translated: story and mission cards, journal, atlas, map and hints, prompts, status line, console labels, sound studio, share panel and the labels drawn inside the game screen. Chinese title: 微生物大冒险; Malay title: Pengembaraan Mikrob. In Chinese the game screen is drawn at twice the resolution so its labels stay readable; English and Malay look as before. Reference titles in the atlas stay in English because the linked pages are in English. Translations live in `src/i18n-text.js` (English text → [Chinese, Malay]); `GOM_TEST_LANG=zh node src/test.cjs` (or `ms`) plays the whole campaign in that language and fails if any text has no translation.

v0.6.8: sound is on by default. Phones and browsers only allow sound after a tap, so the music starts on the first tap or key press anywhere, such as Begin Mission. Tap ♫ Sound on to mute; the game remembers that choice the next time it opens.

v0.6.7: the game pauses itself when you switch to another app or lock the phone mid-mission; the D-pad follows a sliding thumb (8 directions, so diagonals work); sound wakes up again after an iPhone call or app switch; on a weak signal the installed game opens from its saved copy after 3.5 seconds instead of waiting for the network; the help line now says "A button or Z key"; and walking straight into the edge of an obstacle slides you round its corner.

The Share button in the top bar opens a share panel with an offline QR code of the game's address, Share on WhatsApp, Copy link and a link to more apps from Woo Brothers. The game pauses while the panel is open. Links shared on WhatsApp show a preview picture (`icons/og-image.png`). The top bar shows only the game icon, so the Arcade, Sound, MIX and Share buttons have room for larger labels. Regenerate the QR code and preview picture with `python3 make-share.py`, then `python3 build.py`.

Reading text in mission cards, the journal, atlas, map, pause screen, prompt line and help is 13px on phones (12px for small labels) with heavier weight; back buttons stay in view while a long page scrolls.

In portrait, SELECT and START sit centred below the D-pad and A/B buttons, as on a Game Boy, so thumbs moving between the D-pad and B no longer brush them.

In portrait, mission cards, maps and menus grow the screen into the spare console space so nothing is cut off; the title and action buttons stay pinned if a card still needs to scroll.

The landscape layout fits the available mobile viewport, including safe-area insets; mission headings and primary actions stay visible while briefing details scroll independently.

Landscape uses the live visible viewport, with a non-scrolling game console, a compact header, and an optional HELP drawer. Portrait retains scrolling; FIT GAME recenters the console. Controller touch input suppresses native selection, double-tap gestures and synthetic duplicate clicks without disabling page pinch zoom.

## Install as a web app
- Manifest: `manifest.webmanifest`; stable ID `/Gameofmicrobes/` (resolved at the Pages origin).
- Start URL and scope are restricted to this game. The original MicrobeScope PWA is independent.
- Dedicated PNG icons include 192px, 512px, maskable 512px, and 180px Apple touch icon. Regenerate with `python make-icons.py`.
- The scoped service worker caches the game shell for offline use after a successful online load. Network-first navigation serves the latest online version, falling back to the saved copy after 3.5 seconds on a weak signal; old game-specific caches are cleaned on activation.
- In Safari, use Share → Add to Home Screen. Existing saves use browser storage; installing can create a separate storage context on some devices, so do not delete your original web app solely to change the icon.
 
## Controls
- Direction pad / arrows / WASD: move. On touch screens, slide your thumb across the pad to change direction; corners give diagonals.
- A button / Z key (the keyboard A key moves left): interact, collect, capture, confirm; hold to repeat attacks in the arena
- B / X: sprint in chapters 1–3, dash in chapters 4–5 (cooldown); back in menus
- SELECT / J: journal; switches microbial abilities in the arena
- START / Enter: pause or resume. Pause offers the field journal.
- MAP / HINT (M): pause for a full map, individual checklist and current objective. Yellow markers are ready, green checks are completed, grey markers are not yet required. The white diamond shows your location. Follow the yellow route around obstacles; turn the guide off for exploration. In the arena, the button provides combat hints.
- Sound: six original looping chiptunes (title, lab, soil, roots, arena, monsoon) with two pulse voices, triangle bass and percussion/noise; music and effects levels are independently adjustable in MIX. Preview all tracks without leaving the current chapter. Sound is on by default and starts on the first tap or key press (browsers block audio before that); turning it off is remembered.
- Arcade button at top: immediately open Quick Play.

## Campaign
1. Laboratory: collect three sample trays and complete three timed focus captures.
2. Soil: navigate five decomposition sites, avoid moving grazers and recharge.
3. Root partnership: grow a symbolic fungal hyphal tip, collect phosphorus and exchange nutrients at three root sites.
4. Microbial warfare: three waves of animated fungal fronts. Switch between close-range Trichoderma coiling and wide-range Bacillus metabolite pulse. Hold A for repeated attacks, hold B while moving to dash; collect nutrients for HP. Combo chains and wave checkpoints.
5. Monsoon Crisis: dynamic rain and moving runoff hazards. Open three symbolic drainage channels, then survey and isolate three affected durian sites. Return to the field station to complete the mission. Shelters restore power.

Quick Play starts either of the two action chapters without changing saved campaign progress. Normal/Expert difficulty, separate best records, and restartable practice. Campaign objectives, XP, atlas and medals autosave on-device where localStorage is supported; current position/HP and incomplete waves reset at reopening.

## Science
The original MicrobeScope scientific illustrations and reference entries are adapted from https://github.com/stanleywoosweeleong/microbescope. The visuals are teaching schematics, not diagnostic images. Pixel art, time, pressure, health, attack damage, P/carbon units, and mechanics are fictional game abstractions. Strain-specific biocontrol mechanisms do not guarantee effectiveness. The drainage/isolation simulation is not a field control prescription or eradication claim.
- Trichoderma mycoparasitism: https://www.frontiersin.org/journals/agronomy/articles/10.3389/fagro.2022.932839/full
- Bacillus strain-specific lipopeptides: https://pmc.ncbi.nlm.nih.gov/articles/PMC4353342/
- Phytophthora and tropical crop disease: https://www.aciar.gov.au/sites/default/files/legacy/node/598/mn114-part3.pdf
- Soil food web: https://extension.colostate.edu/resource/the-living-soil/
- AMF: https://invam.ku.edu/

## Build and tests
node src/pwa-test.cjs verifies manifest ID, icon dimensions, scope and mocked offline caching.
node src/audio-test.cjs verifies the six arrangements and mocked WebAudio scheduling.
node src/sound-default-test.cjs verifies sound is on by default, starts on the first tap or key press, and that muting is remembered.
python3 build.py rebuilds all code and embedded art into the HTML file.
node src/test.cjs runs a full five-chapter logic test (mocked DOM/canvas); set GOM_TEST_LANG=zh or ms to run it in Chinese or Malay and check that every text is translated.
node src/balance-test.cjs runs continuous movement and combat through all 3 waves.
node src/render-test.cjs (optional, requires @napi-rs/canvas) renders the new scenes for review.
Automated tests include the three-of-five soil-sample scenario, map status and route collision checks. Physical device-specific touchscreen behavior remains unverified.
