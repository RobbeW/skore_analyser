// Skore Analyser launch, import progress and header mark.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { EASE_OUT, prefersReducedMotion, wait } from "@/lib/motion.js";
import { t } from "../../js/i18n.js";

/** Navy tile, light-blue rising line, school-red end dot. Decorative. */
export function BrandMark({ size = 40, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" fill="#001E2D" />
      <path d="M13 46 H51" stroke="#A4C6D7" strokeOpacity="0.35" strokeWidth="2" />
      <path d="M13 42 L24 34 L33 38 L45 22" fill="none" stroke="#A4C6D7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="47" cy="19" r="6" fill="#C62606" />
    </svg>
  );
}

const INTRO_HOLD_MS = 1200;
const INTRO_FADE_MS = 240;

export function LaunchIntro({ onDismiss, onFiles }) {
  const titleRef = useRef(null);
  const skip = useCallback(() => flushSync(onDismiss), [onDismiss]);

  useLayoutEffect(() => {
    if (document.hidden) {
      onDismiss();
      return undefined;
    }

    titleRef.current?.focus({ preventScroll: true });
    const skipIfHidden = () => {
      if (document.hidden) skip();
    };
    const skipPointer = (event) => {
      event.preventDefault();
      skip();
    };
    document.addEventListener("keydown", skip, true);
    document.addEventListener("pointerdown", skipPointer, true);
    document.addEventListener("visibilitychange", skipIfHidden);
    const fallback = window.setTimeout(onDismiss, INTRO_HOLD_MS + INTRO_FADE_MS + 60);
    return () => {
      window.clearTimeout(fallback);
      document.removeEventListener("keydown", skip, true);
      document.removeEventListener("pointerdown", skipPointer, true);
      document.removeEventListener("visibilitychange", skipIfHidden);
    };
  }, [onDismiss, skip]);

  useLayoutEffect(() => {
    const handleDrop = (event) => {
      event.preventDefault();
      const files = event.dataTransfer?.files;
      skip();
      onFiles(files);
    };
    document.addEventListener("drop", handleDrop, true);
    return () => document.removeEventListener("drop", handleDrop, true);
  }, [onFiles, skip]);

  return (
    <div
      className="intro"
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
      aria-describedby="intro-caption"
      style={{ "--intro-hold": `${INTRO_HOLD_MS}ms`, "--intro-fade": `${INTRO_FADE_MS}ms` }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
      onDragOver={(event) => event.preventDefault()}
    >
      <div className="intro__content">
        <div className="intro__mark" aria-hidden="true">
          <span className="intro__shape intro__sheet" />
          <span className="intro__shape intro__grid" />
          <span className="intro__shape intro__pupil-card" />
          <span className="intro__shape intro__tab" />
        </div>
        <h1 id="intro-title" ref={titleRef} className="intro__title" tabIndex={-1}>{t("app.brand")}</h1>
        <p id="intro-caption" className="intro__tagline">{t("intro.tagline")}</p>
      </div>
    </div>
  );
}

const MIN_VISIBLE_MS = 700;
const DONE_HOLD_MS = 300;
const FADE_OUT_MS = 150;

/** Maps an import progress event to { text, ratio }. */
export function describeProgress({ stage, fileIndex = 0, fileCount = 1 } = {}) {
  const count = Math.max(fileCount, 1);
  if (stage === "reading") return { text: t("splash.reading", { index: Math.min(fileIndex + 1, count), count }), ratio: (fileIndex / count) * 0.6 };
  if (stage === "parsing") return { text: t("splash.parsing"), ratio: 0.7 };
  if (stage === "analysing") return { text: t("splash.analysing"), ratio: 0.88 };
  if (stage === "project") return { text: t("splash.project"), ratio: 0.5 };
  if (stage === "pdf") return { text: t("splash.pdf"), ratio: 0.3 };
  if (stage === "pdfParse") return { text: t("splash.pdfParse"), ratio: 0.65 };
  if (stage === "pdfMatch") return { text: t("splash.pdfMatch"), ratio: 0.9 };
  return { text: t("splash.done"), ratio: 1 };
}

export function useImportSplash() {
  const [state, setState] = useState(null);
  const activeImport = useRef(null);

  useEffect(() => () => {
    activeImport.current = null;
  }, []);

  function open(progress = { stage: "reading" }) {
    const operation = { openedAt: performance.now() };
    activeImport.current = operation;
    setState({ progress, done: false, leaving: false });

    function close() {
      if (activeImport.current !== operation) return;
      activeImport.current = null;
      setState(null);
    }

    return {
      update(progress) {
        if (activeImport.current === operation) setState({ progress, done: false, leaving: false });
      },
      async finish() {
        if (activeImport.current !== operation) return;
        setState({ progress: { stage: "done" }, done: true, leaving: false });
        const remaining = MIN_VISIBLE_MS - (performance.now() - operation.openedAt);
        await wait(Math.max(DONE_HOLD_MS, remaining));
        if (activeImport.current !== operation) return;
        if (!prefersReducedMotion()) {
          setState({ progress: { stage: "done" }, done: true, leaving: true });
          await wait(FADE_OUT_MS + 20);
        }
        close();
      },
      close,
    };
  }

  return { state, open };
}

export function ImportSplash({ state }) {
  const titleRef = useRef(null);
  const cardRef = useRef(null);
  const isOpen = Boolean(state);

  useEffect(() => {
    if (!isOpen) return;
    titleRef.current?.focus();
    if (!prefersReducedMotion()) {
      cardRef.current?.animate?.(
        [{ opacity: 0, transform: "scale(0.98)" }, { opacity: 1, transform: "scale(1)" }],
        { duration: 260, easing: EASE_OUT, fill: "backwards" },
      );
    }
  }, [isOpen]);

  if (!state) return null;
  const { text, ratio } = describeProgress(state.progress);
  const pct = Math.round(ratio * 100);
  return (
    <div
      className="splash"
      data-leaving={state.leaving ? "true" : undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby="splash-title"
      onKeyDown={(event) => {
        if (event.key === "Tab") {
          event.preventDefault();
          titleRef.current?.focus();
        }
      }}
    >
      <span className="splash__accent" aria-hidden="true" />
      <div ref={cardRef} className="splash__card">
        <BrandMark size={48} className="splash__mark" />
        <h2 id="splash-title" ref={titleRef} className="splash__title" tabIndex={-1}>{t("app.brand")}</h2>
        <div className="splash__bar" role="progressbar" aria-label={t("splash.progressLabel")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <span className="splash__fill" style={{ transform: `scaleX(${ratio})` }} />
        </div>
        <div className="splash__row">
          {state.done ? (
            <span className="splash__check" aria-hidden="true">✓</span>
          ) : (
            <span className="splash__loader" aria-hidden="true"><span /><span /><span /></span>
          )}
          <p className="splash__step" role="status" aria-live="polite">{text}</p>
        </div>
      </div>
    </div>
  );
}
