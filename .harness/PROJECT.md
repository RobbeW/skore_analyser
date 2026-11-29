# Skore Analyser

Skore Analyser is a local-first React and Vite app for teachers. It turns Skore workbooks into pupil cards for the class council in both Vakdocent and Klassenleraar modes.

## Launch mark

**Workbook to pupil card** shows the workflow both roles share. A pale worksheet slides in, a blue grid grows onto it, and a white pupil card slides forward. A school-red corner tab lands last as a decorative accent. The four shapes use the existing Sint-Lievenscollege palette and remain legible at phone width.

The launch holds for 1,200 ms and fades out over 240 ms. A key, pointer press or file drop dismisses it immediately.

## Import motion

The full-screen import overlay is a deliberate project exception to the 450 ms loading pattern. It reports progress while processing files, stays visible for at least 700 ms, and shows the completion check for at least 300 ms before the exit fade. Reduced motion retains the completion hold and uses the overlay's final states.

## Visual verification

Screenshots were taken from the production build in Chromium. The mid-animation frames were captured at 360 ms and the resting frames at 1,000 ms.

- 1440 × 900 px. [Mid-animation](evidence/launch/1440-mid.png) · [At rest](evidence/launch/1440-rest.png)
- 375 × 812 px. [Mid-animation](evidence/launch/375-mid.png) · [At rest](evidence/launch/375-rest.png)
