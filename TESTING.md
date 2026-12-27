# Local verification

Use Python 3.12 and Node 24. From the project root run the following.

```sh
python reference.py
git diff --exit-code -- reference.json
node verify.mjs
python -m pip install playwright
python -m playwright install --with-deps chromium webkit
python browser_test.py
```

Browser dependencies are development only. Pass chromium or webkit to target one. The test prefers system Chromium when installed. It starts temporary loopback servers and writes screenshots under /tmp on Linux. No external service or CI job is needed.

- Compare every trusted line, variable, type and output against JS phase endings for both modes and five rows. Check solutions, empty attempts, extra instructions, indentation, reversal and first differing line. The Python recorder accepts only developer-owned fixtures.
- At 375, 390, 430, 768, 820, 1024 and 1440 CSS pixels check overflow, plot visibility and numerical position. Inspect screenshots for labels, unit changes, selected marker, spacing and contrast. Test narrow touch selection and landscape switching separately.
- Exercise disabled motion, accessible point name, keyboard adjustment, drag, boundaries, invalid input, selection, reversal, source preservation, reset, playback, hint gates, invalid and valid imports, local resume and cached reload with the server stopped. Log elapsed time for 20 sequential edits including layout.
- Before a device release repeat with Safari on real phones and tablets, large text, switch control, VoiceOver reading and focus order, page zoom, overlapping dots, interrupted gestures, cache eviction and storage exhaustion. Check frame pacing on low-end hardware and long histories. Automated checks cannot replace these.

## Distance regression

Run `python distance_reference.py`, inspect `git diff --exit-code -- distance_reference.json`, then run `node distance_test.mjs`. CPython executes only the four hard-coded examples and three fixed practice solutions. Compare all 7,744 ordered pairs to the Python reference table indexed by absolute changes. Check signed movements, grid costs, symmetry, equality conditions, invalid dimensions, function control flow and exercise boundaries.

Run `python -B browser_test.py` for both cases. The distance suite follows the link after the origin stops. Check marker positions at all seven widths, both lengths, annotations, signed swaps, keyboard, drag to coincidence, invalid bounds, aligned routes, reset, all four playbacks, repair feedback, hint gating, assistance, JSON round trip and resume. Inspect /tmp/{engine}-distance-{width}.png. Touch emulation checks the route switch separately while connected.

## Vector regression

Run `python vector_reference.py`, inspect `git diff --exit-code -- vector_reference.json`, then run `node vector_test.mjs`. CPython line tracing records the four fixed programs with two and three components. Compare line order, type and value snapshots, including partial lists and exhaustion, plus printed output at display precision. Check the two practice programs, five task contracts, mismatch and invalid input handling, both projection formulas and all 729 allowed first moves with their inverse.

Run `python -B browser_test.py` for the full three-case regression. After the server stops, use the Case 002 link to reach the workshop. Check both modes across seven widths, marker bounds and selection, keyboard and drag camera controls, projection and reset, return home, negative heights, trace history and autoplay, assisted debugging, JSON backup, local resume and redraw after a simulated page restoration. The separate touch page verifies selection in landscape and Chromium simulates two contacts for pinch and pan. Inspect /tmp/{engine}-vector-{mode}-{width}.png. On actual mobile hardware also check browser navigation gestures, assistive controls and battery use.

## Similarity regression

For reference generation only, use a 64-bit Python 3.12 environment with NumPy 2.3.5. If needed, install it in a development environment with `python -m pip install numpy==2.3.5`. Run `python similarity_reference.py`, inspect `git diff --exit-code -- similarity_reference.json`, then run `node similarity_test.mjs` with that Python on PATH. Only the trusted fixed programs run under CPython. Never supply learner input to a recorder.

Compare the four walkthroughs on both the original and zero-A examples, including skipped lines, variable types, intermediate arrays and output at display precision. The Node runner invokes Python with --cases to compare all 28,561 ordered pairs against NumPy. Check exact dot products, undefined branches, bounds, gap, lengths, unit components, cosines and angles. Absolute tolerance for floating comparisons is 1e-10. Verify the six task contracts and first line of the array repair error.

Run `python -B browser_test.py` for all four cases. Both engines exercise offline navigation, the raw and unit views at all seven widths, marker coordinates, keyboard and drag edits, preset scores, zero handling, valid and invalid backups, hint gates, resume and playback. The online touch context checks the unit switch. Inspect /tmp/{engine}-similarity-{mode}-{width}.png for tip and axis collisions. Keep physical-device and assistive-technology qualification separate.

## Scaling regression

Use Python 3.12 with NumPy 2.3.5 and scikit-learn 1.8.0 for development verification. Run `python -B scaling_reference.py`, inspect `git diff --exit-code -- scaling_reference.json scaler_cases.json` and run `node scaling_test.mjs`. CPython traces the four trusted programs for original, constant and outlier settings. The generator also checks both practice programs and the optional library comparison.

The numerical test covers 2,401 ordered dock configurations × 2 reference states × 3 methods × 13 east weights × 2 unit representations, giving 374,556 panel comparisons. The two features are fitted independently. The reference fixture contains 294 single-column examples generated by NumPy and scikit-learn. Verify weighted scores, ties and the unit invariance of both scaling methods. Use 1e-10 as the absolute numerical tolerance.

Run `python -B browser_test.py` for the five-case suite. For Case 005 verify the raw and min-max bars at seven widths, standardised ties, constant features, zero bars, outlier and weight effects, numeric bounds, all four traces, assisted repair, invalid import rejection, resume and navigation with the origin stopped. The connected touch context checks method switching. Inspect /tmp/{engine}-scaling-{mode}-{width}.png. Mode 0 is raw and 1 is min-max. Physical iOS and VoiceOver still require separate testing.

For each field lab N run python -B labs/record.py N, check that N.json is unchanged, node labs/testN.mjs and python labs/verify.py N with Playwright, system Chromium and Playwright WebKit. The browser test awaits worker readiness, reloads, stops the server and exercises the cached route. Inspect /tmp/chromium-N-375.png and the 1440 counterpart. Use real hardware before release.

## Final integration

From the repository root run the following in a development environment with the scientific and browser test dependencies above.

```sh
python -B labs/record.py 6 7 8 9 10 11 12 13 14 15
git diff --exit-code -- 'labs/[0-9]*.json'
for f in labs/test*.mjs; do node "$f" || exit 1; done
python -B labs/audit.py
python -B labs/verify.py 6 7 8 9 10 11 12 13 14 15
```

The cross-check uses scikit-learn and NumPy as independent references. M12 tests reconstruct all recorded map coordinates, allowing sign conventions in independent PCA checks. M14 and M15 exercise a valid import, failed replacement, absence of outbound requests, deletion and local-storage marker checks. The final case requires a five-run controlled report before export. Synthetic form values exercise controls only.

Performance targets for release review are a sub-250 ms calculation for a 300-row density scan and a sub-100 ms response for a typical camera gesture on target devices. Check memory pressure with a full-width table and the maximum permitted file. The Node timing measures calculation only. Check both phones and tablets with screen readers, large type, external keyboard, reduced motion, pinch, interrupted touches, stale caches and browser back/forward navigation. Record results before distribution.

## M16 release regressions

Run python -B labs/release.py from the repository root. It serves only /cartographer/, primes the optional interpreter, shuts the origin down and checks both browser engines. It tests split comparison operators, real runtime errors, interruption, recovery, small distances, cross-case rejection, session recovery, downloaded draft replay and deletion. Inspect /tmp/chromium-python.png and /tmp/webkit-report.png. The local route test cannot verify the GitHub account’s publication settings. Check the remote URL independently once Pages is enabled.
