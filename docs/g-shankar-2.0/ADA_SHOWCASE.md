# ADA project demonstration

The portfolio page at [/projects/adaptive-digital-assistant](http://127.0.0.1:3100/projects/adaptive-digital-assistant) follows [ADA main at 7f91faa](https://github.com/gourishankar27/adaptive-digital-assistant/tree/7f91faabf2ee88b66bc85c47248d947cdbe90ffd). This is a validation build. The 1.0 case study, its measurements and existing section links remain available below the new material. The current [OpenAPI contract](https://github.com/gourishankar27/adaptive-digital-assistant/blob/7f91faabf2ee88b66bc85c47248d947cdbe90ffd/contracts/openapi.json) describes 289 paths and 425 schemas. These counts do not measure quality or reliability.

## What visitors can try

- **Watch ADA** opens a silent 42-second Android screen recording. Nine chapters follow a conversation from Home through Explore, goals, memory, study, journal, voice and back to chat. The browser requests the video when the player opens.
- **Try the demo** opens the source replay. Change the question or disable one source at a time, then inspect M1 and D1. The three permission combinations for each question were captured from the actual service with an isolated database and a deterministic test provider. The provider supplies the language. ADA selects the context and checks citations.
- **Memory** retains the existing shareable preference experiment and challenge. Normal, Private and Incognito illustrate distinct read and write decisions. Voice demonstrates pause handling and review. Study checks a source span and retires a card when the source changes. Recovery steps through a forced 502, a retry and an identical replay. These four controls simulate behavior locally.
- **Browse app screens** groups 39 entries across Android and Windows. Four Android destinations and all 30 Explore entries use 33 distinct captures because Voice controls and Hello Ada open the same panel. Windows adds five views. Select a screenshot to enlarge it, use the arrow keys to browse, then Escape to close. Individual capture links remain available without JavaScript.

## Capture and privacy

1. Start with a clean copy of the pinned ADA source, a separate validation application ID and a disposable emulator. Follow [the Android gallery test](https://github.com/gourishankar27/adaptive-digital-assistant/blob/7f91faabf2ee88b66bc85c47248d947cdbe90ffd/apps/android/app/src/androidTest/java/dev/ada/assistant/RedesignGalleryTest.kt). Set the test owner to **Gourishankar Bansode**. Use **Gourishankar** for greetings and prompts. The rest of the profile uses fictional garden records. Keep product code and personal installations untouched.
2. Run the dark gallery and record the instrumented navigation on the emulator. The owner name comes from the native UI. Check Home and the first frame for “Good evening, Gourishankar” and the account screen for “Gourishankar Bansode”. Check clipping, test labels, private text and chapter boundaries after every capture.
3. Render [the Windows client](https://github.com/gourishankar27/adaptive-digital-assistant/tree/7f91faabf2ee88b66bc85c47248d947cdbe90ffd/apps/windows) using its WPF views, theme and orb in an offscreen harness. Supply the same fictional project and owner. Inspect the desktop, chat, Quick Ask, memory and Today, including the full greeting.
4. Keep only reviewed WebP captures, the Windows orb and the silent MP4 in `src/components/projects/ada/media`. Update the static imports in `screens.ts`, gallery and chapters in `directory.ts`, player duration and Studio file list together. The public site never connects to the host, microphone, an AI provider or an owner workspace. No APKs, model files, private conversations, test credentials or raw databases are included.
5. Keep the [upstream release restrictions](https://github.com/gourishankar27/adaptive-digital-assistant/blob/7f91faabf2ee88b66bc85c47248d947cdbe90ffd/docs/release/RIGHTS.md) under review before public distribution. The portfolio demonstration does not validate physical speech, Google accounts, production inference or a personal installation.

## Regenerate the six responses

This optional maintainer step uses the pinned ADA test dependencies under Python 3.12. The website requires no Python runtime. From the portfolio root, set `$ada` to the isolated ADA source directory and `$python` to its test interpreter, then run the following in a fresh PowerShell session.

```powershell
$recorder = (Resolve-Path .\scripts\ada-replay.py).Path
$env:PYTHONPATH = "$ada\src;$ada\tests"
$env:PYTHONUTF8 = '1'
Push-Location -LiteralPath $ada
try {
    & $python -m pytest tests/test_release_demo.py -q -s
    if ($LASTEXITCODE) { throw 'ADA release scenarios failed' }
    & $python $recorder
    if ($LASTEXITCODE) { throw 'Evidence verification failed' }
} finally {
    Pop-Location
}
```

Review the JSON against `src/components/projects/ada/garden.json` before changing it. The recorder checks that another project's evidence stays out, verifies exact source spans, forces a timeout and confirms that retries preserve one completed response. Only public example fields leave the recorder.

## Local review

Run `npm run build`, then `npm run start -- -H 127.0.0.1 -p 3100`. In a second terminal run the browser suite.

```powershell
$env:BASE_URL = 'http://127.0.0.1:3100'
.\node_modules\.bin\playwright.cmd test
```

The local verification run covered six Android gallery tests plus one recording test, two ADA release tests with ten server checks and all six garden replays. Portfolio build, lint and type checking passed. 171 unit and integration tests passed with the isolated Git publishing rehearsal excluded. Playwright passed 90 tests with six Chromium-only checks skipped on the other engines. All 12 ADA checks ran across Chromium, Firefox and WebKit. Automated axe checks covered the page, all five scenarios at phone width, the player and the enlarged Windows screenshot. These are browser and emulator checks. Real hardware, manual screen-reader use and live account integrations remain outside this review.
