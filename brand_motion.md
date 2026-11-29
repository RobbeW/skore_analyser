# Brand & motion baseline

Skore Analyser uses the Sint-Lievenscollege palette and Fira Sans with system fallbacks. Navy (`#001E2D`) and school blue (`#006394`) carry interaction. Light blue (`#A4C6D7`) and the pale tint (`#EEF3F6`) provide supporting surfaces and accents. School red (`#C62606`) is reserved for decoration. Semantic status colours have their own tokens. The application tokens live in `src/styles/globals.css`.

The shared motion durations are 150 ms, 260 ms and 520 ms. Use `cubic-bezier(0.2, 0, 0, 1)` for standard motion and `cubic-bezier(0.22, 1, 0.36, 1)` for ease-out entrances. Existing chart-specific animations and their reduced-motion behaviour remain governed by `src/lib/motion.js`.

## Motion patterns

- **Launch.** On first load, show a full-screen brand panel with an animated mark, the project title and a caption. Fade in the title and caption as they rise 8 px. Begin the 240 ms exit fade after about 1.1–1.4 s, once the final shape has landed. Any key, pointer press or drop dismisses the launch immediately. Keep the background inert while the panel is visible and skip the launch in a hidden tab.
- **Launch mark from the project's context.** Use three to five simple shapes from the project's subject. Grow, slide or pop them in over 360–420 ms each, starting them about 130 ms apart and finishing with a small accent. Give each project its own mark. The shared RW favicon mark (`.aik-launch__rw` in the template's `.harness/assets/brand.css`) is a fallback for projects without a clear motif.
- **Loading state.** For a screen, section or question transition, show a short loader for about 450 ms with a project-specific status line, three pulsing 7 px dots on a 900 ms cycle staggered by 120 ms, and shimmer placeholders shaped like the upcoming content. Use a title bar and one or two blocks with a 1200 ms shimmer sweep. Announce the status and set `aria-busy` on the affected region.
- **File import exception.** Skore Analyser uses its own full-screen progress overlay with three dots, a progress bar and a completion check. The overlay stays visible for at least 700 ms and holds the completion check for at least 300 ms before its 150 ms fade. Reduced motion keeps the hold and shows the overlay's final states.
- **Reveal.** Fade in new content while it rises 8 px over 260 ms with ease-out. Larger pages may rise 12 px over 520 ms. Opened details fade in over 150 ms with a stable height.
- **Sliding indicator.** Slide the marker to the active tab or navigation item over 260 ms. Re-measure its position on resize without animation.
- **Latest wins.** Finish the current transition before starting the newest pending one and discard intermediate requests.
- **Reduced motion.** Keep the launch, loader and reveal timing and sequence with opacity-only fades and pulses. Every animation settles in the fully rendered state.
- **Scope.** Animate transform and opacity for these patterns. Keep data loading, saving, focus and input independent of animation. Restore focus after dismissal where needed. The loader covers content that is already rendered or reports work in progress.
