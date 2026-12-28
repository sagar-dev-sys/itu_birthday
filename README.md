# A Birthday Made of Magic

A no-build, no-dependency birthday experience made with HTML, CSS, inline SVG, and browser APIs. It is designed to run as a static site, including on GitHub Pages.

## Personalize it

At the top of `script.js`, edit:

- `SISTER_NAME` for the birthday greeting.
- `BIRTHDAY_ISO` for the countdown target. The default is midnight at the start of 29 December 2026 in India (`+05:30`).
- `FAMILY_MESSAGE` for your family's blessing.

The countdown uses the explicit UTC offset in the date string, so the target remains midnight IST regardless of the visitor's local time zone. Once that instant has passed, the birthday greeting is available immediately.

## Run locally

Open `index.html` in a modern browser. For microphone access, browsers require a secure context: use `localhost` or HTTPS rather than opening the file directly. The wave gesture and candle button work without microphone permission.

## Publish with GitHub Pages

1. Put `index.html`, `style.css`, `script.js`, and this README at the root of a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select the default branch and `/ (root)`, then save.
4. Open the Pages URL shown in the repository settings after deployment finishes.

No build command, network service, paid API, or package installation is needed. The page works offline with system serif and sans-serif fonts.

## Interactions

- The countdown unlocks the birthday greeting at the configured date and time.
- The cake is assembled in timed layers; candles light automatically.
- Blow through the optional microphone, wave across the cake, or press the candle button.
- After the flames go out, pick up the knife and drag it across the cake. Keyboard users can focus the knife and press Enter or Space to cut.
- Choose the celebration button to start the confetti and balloons. Replay restarts the effects.
- Birthday music is an optional synthesized tune started only after pressing the music control. Its audio stays local to the browser.