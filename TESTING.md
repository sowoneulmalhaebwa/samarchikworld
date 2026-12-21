# Ant + Porsche · shared test log

Use a copy of this sheet per iteration. Each person runs all scenarios independently. Start with Porsche on a phone-sized browser and Ant on desktop. Swap sizes and app modes for the second pass. Use **Reset demo** before each fresh run. Record the build, device, browser, screen width and mode with each result.

## First 30 seconds

For a first-time test, give the participant the guest home screen without a walkthrough. Ask where they would show another student their profile, set up a study group abroad, and find someone to practice a language with. Record the time to locate all three entry points. Record mis-taps and any assistance. This measures discovery, not the time to finish onboarding or study.

| Scenario and expected result | Ant | Porsche |
| --- | --- | --- |
| Find all three entry points within 30 seconds. Log seconds and first tap. | | |
| Guest opens Campus, joins and leaves an example activity. No sign-in prompt blocks browsing. | | |
| Try Mahidol Biology and MUIC Computer Science, then Thammasat Accounting and international Economics. The profile and course suggestions follow the choice. | | |
| Pick zero or four interests. The form explains the one-to-three limit. | | |
| Open New session twice. The tip appears once. One partner or a past time fails. Two different universities abroad succeed. | | |
| Schedule a future session at 09:00 ICT. The downloaded calendar event begins at 02:00 UTC on the same date. | | |
| Start immediately. The room includes one Thai student and two abroad. Finish cleanly. History shows Completed and the weekly count goes up once. | | |
| Repeat with a conduct concern. History shows Flagged and the weekly count stays unchanged. | | |
| Filter by Japanese, send a message, reload and reopen Messages. The demo reply persists locally. | | |
| Toggle dark mode, use the keyboard to open and dismiss dialogs, and check focus, text clipping and contrast. | | |
| Simulate invite acceptance. Extra questions appear. Reset clears sessions, chats, unlocks and theme. | | |

For each issue, log the steps, expected and observed behavior, screenshot, impact, owner and retest outcome. Prioritize blockers to joining a group or understanding a report. Compare findings together before updating the flow.

## Repeatable checks

Run `./gradlew test` for the Kotlin suite. The optional browser suite requires Node.js and Playwright. In an environment with Playwright available, run the Kotlin server and then use a second terminal from this folder.

~~~sh
node tests/browser.cjs
~~~

To install the optional test dependency locally, use `npm install --no-save --package-lock=false playwright` and `npx playwright install chromium`. Alternatively set `BROWSER_PATH` to a compatible Chromium executable. Set `BASE_URL` if using a different local port. The suite uses fresh profiles at 1350, 910, 390 and 320 pixels and writes screenshots into `build/screens`. It tests the server at the two wider sizes and the file preview at the two smaller ones. Automated checks cannot establish the 30-second discovery goal or replace the two human passes.

To test the published preview at all four widths, run `PAGES_URL=https://sowoneulmalhaebwa.github.io/samarchikworld/ node tests/browser.cjs`. This also checks the preview mode, invite URL and absence of requests to the Kotlin API.
