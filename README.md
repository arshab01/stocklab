# Stock Lab • Advanced Databases, Topic 4

**NoSQL, NewSQL and distributed architectures** — a 90-minute, self-paced English lesson for university students with basic query experience. Decide how a shop should replenish stock and handle conflicting copies during a network split.

## Run

Open index.html beside lesson.js or run `python3 -m http.server 8000` and visit http://localhost:8000. No build, server database, account or network is needed for the core lesson. The optional real-engine exercises use external sites. Storage depends on browser permissions and origin. Download the text report before switching devices or clearing browser data. Keyboard users can tab between controls and press Enter or Space to activate buttons.

## Publish from the extracted folder

With Git and GitHub CLI installed, run `bash publish.sh`. It uses the signed-in GitHub account, creates a **public** stocklab repository, pushes main, and requests GitHub Pages from the root. Use `bash publish.sh my-lesson` for a different unused name. Check the account first with `gh auth status`. Wait for Pages deployment and check the Lesson checks workflow. Submit both printed URLs after opening them in a private window.

For a manually created empty repository, initialize Git, commit all project files, push main to your repository, then choose Settings → Pages → Deploy from a branch → main → / (root). Keep student reports private.

## Teaching plan

| Activity | Minutes | Evidence |
|---|---:|---|
| Diagnostic | 4 | Predict the low-stock set |
| Model selection | 22 | Compare workloads and recognize stable identity |
| Inventory lab | 24 | Capture before and after query output |
| Distribution | 14 | Route IDs and test both isolated read policies |
| Transactions | 14 | Compare commit and rollback, explain a failed vote |
| Design memo | 9 | Justify decisions and score a peer or personal draft |
| Reflection | 3 | Transfer check, feedback and export |

The schedule groups the eight source slides into seven activities. Written explanations replace video. A learner may retry any check. Completion tracks activity and correct quiz responses. Instructors assess reasoning using the five-point rubric in Design memo. A written response earns credit for its content, not its length.

## Instructor verification

In an empty MongoDB playground run the expandable example in Inventory lab. Expect p1 Tea 3 and p3 Coffee 2 below five. After incrementing p1 by ten, only p3 qualifies. Rice stays at 12. The example is intentionally non-idempotent. In PostgreSQL, use the two Transactions blocks with a fresh table per run. Expect warehouse/shop 12/3 after commit or 13/2 after rollback.

The local lab executes fixed JavaScript operations on records. SQL output and network behaviour are illustrative simulations. The odd/even shard rule is a teaching convention. Real systems need suitable routing, replication and consistency settings.

## Pilot and improvement

Before classroom rollout, invite three students to complete the lesson independently, including one on a phone. Observe where each pauses, record elapsed time and collect volunteered reports without personal details. Ask which instruction confused them and what they expected. Compare retry counts and incomplete steps. If two learners miss the repeat query, demonstrate the second Find earlier. If the memo overruns, move the example before drafting. Retest the changed step and document results. No student pilot has been conducted yet. There is no analytics service.

## Tests

Run `node tests/logic.cjs` for handler tests. For full browser checks install Python Playwright, run `python -m playwright install chromium`, then `python tests/lesson.py`. GitHub Actions runs both on push.

## Course sources

- Supplied *How to Develop an Interactive lesson*, sections 1–10.
- Supplied *04_nosql_bilingual_90min.pptx*, slides 1–8 and speaker notes. The three-product example follows slide 7.
- [MongoDB Playground](https://play.db-ai.dev/), [DB Fiddle](https://dbfiddle.uk/) and [CMU Advanced Database Systems](https://www.cs.cmu.edu/~15721-f24/), as listed in the teaching material.

Only the lesson project is distributed. The source course archive and unrelated decks are excluded.
