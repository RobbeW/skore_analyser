# Active plan

## LAUNCH — context launch mark

- **Status.** Complete.
- **Outcome.** The launch mark represents Skore Analyser's work with school results and class council cards.
- **Scope.** Build the launch in application-owned files using the project's palette. Use Skore-specific import labels, preserve the import overlay's animation and completion hold, and align the content reveal with `brand_motion.md`.
- **Acceptance.** Three to five shapes assemble in sequence, ending with a small accent. The background is inert during launch, any key, pointer press or drop dismisses it immediately, and hidden tabs skip it. Reduced motion preserves the launch timing with fades only. File imports retain their completion hold before the next screen opens.
- **Verification.** Review mid-animation and resting screenshots at 1440 px and 375 px. Check keyboard and pointer dismissal, reduced motion and the browser console. Run the existing tests and record the chosen motif and rationale in `.harness/PROJECT.md`.
- **Result.** Workbook to pupil card. The rationale and screenshots are in [PROJECT.md](PROJECT.md).
- **Baseline.** `pnpm test` passed, including the production build. Workbook fixture checks were skipped because the local workbooks were absent. Vite reported its chunk-size warning.
- **Evidence.** Re-ran `pnpm test` with the same fixture skips and build warning. Verified the launch in Chromium at 1440 px and 375 px, including keyboard, pointer and file-drop dismissal, background inertness, hidden-tab behaviour, focus, and reduced motion.
- **Import verification.** Verified fast and slow synthetic project imports in Chromium at 1440 px and 375 px. The overlay stayed up through the completion hold and the next screen opened after dismissal. Reduced motion retained the hold. The browser console reported no errors.
