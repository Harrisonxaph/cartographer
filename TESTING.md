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
