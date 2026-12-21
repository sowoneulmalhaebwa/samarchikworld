# Samarchik World

Samarchik World connects Thai university students and societies with those from other countries in a fun way.

A prototype for Ant and Porsche. A student in Thailand can organize a COIL study group with two or more students abroad, preview a public profile, and start a language exchange. The starting guest is a fictional Mahidol University International College computer science student named Ant. No enrollment is implied.

## [Open the live preview](https://sowoneulmalhaebwa.github.io/samarchikworld/)

Use this public link on a phone or desktop. No installation or account is required. GitHub Pages runs the browser demo with simulated participants. Each browser keeps its own progress and messages. Use fictional data and choose **Reset demo** in the footer to start fresh.

Changes to the web folder on `main` publish automatically through the [Pages workflow](https://github.com/sowoneulmalhaebwa/samarchikworld/actions/workflows/pages.yml). For Kotlin API testing, run the app locally.

## Run locally

- **Design preview** — open [index.html](src/main/resources/web/index.html) directly in a modern browser. Keep the entire web folder together. No package installation or server is needed. Change a file and reload.
- **Kotlin app** — open this folder in IntelliJ IDEA or run the command below from the root with JDK 26. Then visit [the local demo](http://127.0.0.1:8382/). Use `gradlew.bat` on Windows. The first build can download dependencies. Stop with Ctrl+C. Set `PORT` to change the port. Restart after editing resources.

~~~sh
./gradlew test run
~~~

The browser saves all demo state in local storage. The file preview and Kotlin URL have independent state. Use **Reset demo** in the footer to start over. Opening an extracted copy on another computer starts fresh. Use fictional data only.

## Try a five-minute walkthrough

1. In the guest view, tap the avatar for the public profile. Tap the university name to try either sample campus account. Pick a year, program and one to three interests. Switching academic fields refreshes the two sample study sessions.
2. Open **New session**. Choose a future time in Bangkok and at least two international classmates. Open the scheduled row to download a calendar event or start a demo immediately. The file is a one-time calendar export. Later edits or cancellations do not change an imported event.
3. Enter a takeaway, choose **No major issues**, then finish. Check History and the weekly goal on Home. Repeat with a conduct or technical concern. Only clean completions count.
4. Open **Find a partner**, filter by language and tap a name to see shared interests. Use the chat button to try a question. Reopen it from **Messages**.
5. Browse **Campus**, join an example activity, and follow a university link. In the profile, try the invite preview. Check the moon button, leaderboard and progress ring.

## Working together

For a quick look, [download the source ZIP](https://github.com/sowoneulmalhaebwa/samarchikworld/archive/refs/heads/main.zip), extract it and open `src/main/resources/web/index.html`. For ongoing changes, clone the repository using GitHub Desktop or Git. Create a branch for each change, test it, then open a pull request into `main`. If you have read-only access, fork first and push the branch to your fork.

Start with [the joint test plan](TESTING.md). Suggested ownership follows Ant’s proposed split. Porsche leads interaction design, layout, visual accessibility and user research. Ant leads the Kotlin service and integration. Both test every change and compare observations. The first round should establish whether all three core actions can be found within 30 seconds.

| Area | Files | Notes |
| --- | --- | --- |
| Porsche’s UI | [styles](src/main/resources/web/styles.css), [icons](src/main/resources/web/icons.js), [views and actions](src/main/resources/web/app.js) | Theme variables are at the top. Responsive rules are at the bottom. The same files power both modes. |
| Shared content | [data.js](src/main/resources/web/data.js) | Campuses, program samples, links, subjects and invented students. Keep the first peers array valid JSON. Kotlin reads the array between `const peers = ` and `];`. |
| Ant’s backend | [Accounts.kt](src/main/kotlin/Accounts.kt), [Server.kt](src/main/kotlin/Server.kt) | Local HTTP server, UUID accounts, interest ranking, eligibility, ICT conversion and issue outcomes. |
| Shared checks | [Kotlin tests](src/test/kotlin/PrototypeTest.kt), [browser scenarios](tests/browser.cjs) | Run after editing fixtures or workflows. |
| Reference | [University sources](SOURCES.md), [art prompts](ARTWORK.md) | Replace samples with reviewed campus data as the pilot develops. |

The original Gradle wrapper, settings and Kotlin account fields are retained. The build uses the JVM plugin with the existing JVM sources and JDK 26. The unused multiplatform configuration and datetime import were removed. Java time handles Bangkok timestamps. The service only binds to loopback and does not persist records. The account endpoint returns only an ID and nickname. It never asks for a date of birth. The file preview implements equivalent decisions locally.

## Boundaries and next iteration

- Campus login uses preset addresses with example domains. No password, university authentication, email verification or access to student records. The profile is a preview.
- Matches use shared-interest counts with stable tie ordering. COIL eligibility uses broad study fields, not verified course equivalence. All peers, courses, activity listings, ranks and chat replies are samples. No AI model, live call, moderator or remote participant is connected.
- Invites demonstrate a local unlock. They cannot credit a remote sender. Sync switches are visual previews. No LMS, contacts or social data is read. No notifications leave the browser.
- The next useful pilot step is a real two-browser session with consented test users and server-side persistence. Before involving real students, add identity verification, authorization, reporting and blocking, deletion controls, and a reviewed data policy. Keep the demo separate from real institutional services.

## Example Codex requests

**Porsche** — “Using TESTING.md and styles.css, improve first-time discovery of the public profile at 390 px. Keep the two primary actions visible and show before and after screenshots.”

**Ant** — “Extract shared student fixture parsing into a tested resource contract. Keep direct file preview working. Add an invalid-fixture test before changing the loader.”

**Both** — “Read our two columns in the test log, group reproducible findings by severity, and write a failing browser test for the first blocker.”
