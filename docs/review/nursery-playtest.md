# STELLAR NURSERY playtest

Run `npm run build` and `npm run preview`. Use a fresh browser profile per tester. Ask permission to record their observations. Keep the file on the device unless the tester chooses to share it.

## Strategic play

1. Open `http://127.0.0.1:4177/?playtest=1`. Ask the tester to play two flagship expeditions and an Observatory flight, with the untimed option offered up front.
2. Use **Playtest feedback** under a reveal to report a rejected valid answer, unclear wording, an unfair rarity result, or a repeat. Record the disputed answer or explain the concern in the notes. Record enjoyment and difficulty from 1 to 5 after representative rounds.
3. Ask the tester which alternatives felt worth trying, whether they would replay, and which subjects or repeated patterns caused frustration. Identify prompts that had both a safe answer and a worthwhile specialist alternative.
4. Open **Settings** and select **Export playtest observations**. This downloads `quasarity-playtest.json`, separate from the normal flight-data export. The application keeps observations on this device and makes no automatic upload.

## First-answer calibration

Use a new browser profile and load `http://127.0.0.1:4177/?playtest=calibration`. Use untimed exploration. Before showing scores for a prompt, ask for the first valid answer that comes to mind. Record it in **Record a first answer** before submitting or passing. Capture unfamiliarity as a session note outside the estimate sample. Take one observation per participant and prompt. Keep this cohort separate from players who already saw the same answer set. Export the file from Settings.

## Review observations locally

```sh
python3 -m tools.knowledge.playtest volunteer-1.json volunteer-2.json --output nursery-review.json
```

The importer validates content versions and question IDs and deduplicates identical observation IDs. It aggregates first answers separately from the feedback kinds and retains each rating and note for manual review. Use the [stratified human review package](nursery-sample.md) to check prompt scope, complete answer sets, aliases, salience and the small-set rationale for every new family. Record source verification and an Accept, Revise or Reject decision before any external release.

Results from this protocol will be qualitative until there are enough independent responses per question to estimate recall reliably. The normal UI continues to show estimated rarity without player-frequency percentages.
