// Klastitularis tools: class heatmap (pupils x subjects), klassenraad meeting mode,
// printable bespreeklijst, and the subject-teacher handover (vakfeedback) display.
import React, { useEffect, useMemo, useRef } from "react";
import { flushSync } from "react-dom";
import { ChevronLeft, ChevronRight, MessageSquareText, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { t } from "../../js/i18n.js";
import { anonymousName, formatGrade, formatNumber, shortLabel } from "../lib/app-helpers.jsx";
import { classTeacherCardColumns, classTeacherColumnValue,
  classTeacherDetailFlags,
  classTeacherFlagVariant,
  classTeacherHasMainSubjectDanger,
  classTeacherStudentSummary,
  scoreForClassTeacherLine,
} from "../lib/class-teacher-helpers.jsx";
import { useEnter, useStagger } from "../lib/use-motion.jsx";
import { canDissolve, smartDissolve } from "../lib/motion.js";
import { buildClassTeacherDraftNote } from "../../js/note-guidance.js";
import { DraftNoteField } from "./draft-note.jsx";
import { FEATURES } from "../lib/app-constants.jsx";
import { DECISION_STATUSES, normaliseName } from "../lib/teacher-decisions.js";
import { PriorCell, PriorSignalList, PriorYearButton, PriorYearDecision, priorAdviceSignals, priorYearSignals } from "./prior-year.jsx";

export function heatTone(score) {
  if (!Number.isFinite(score)) return "empty";
  if (score < 50) return "over";
  if (score < 60) return "cap";
  return "ok";
}

/**
 * Pupils who belong on the bespreeklijst: hoofdvak in danger, year below 65, any critical signal,
 * or (with last year's report) a negative advice or a track other than the one advised.
 */
export function isDiscussionStudent(student, { prior = null, trackLabel = "" } = {}) {
  return classTeacherHasMainSubjectDanger(student)
    || (Number.isFinite(student.finalWeighted) && student.finalWeighted < 65)
    || (student.flags || []).some((flag) => flag.tone === "critical")
    || priorAdviceSignals(prior, trackLabel).some((signal) => signal.type === "prior_advice_mismatch" || signal.type === "prior_advice_against");
}

/** Bespreeklijst check with the class context (prior-year reports and current track). */
export function discussionContext(student, analysis, priorYear = {}) {
  return { prior: priorYear[student.id] || null, trackLabel: analysis?.track?.label || "" };
}

function displayName(student, anonymised) {
  return anonymised ? anonymousName(student) : student.name;
}

/** Subject feedback entries (from subject teachers) for one pupil, keyed by subject. */
export function feedbackForStudent(feedback = {}, student) {
  const key = normaliseName(student?.name);
  return Object.values(feedback)
    .map((entry) => ({ subject: entry.subject, teacher: entry.teacher, item: entry.students?.[key] }))
    .filter((row) => row.item);
}

function subjectHasFeedback(feedback, student, subject) {
  const key = normaliseName(student?.name);
  return Object.values(feedback || {}).some((entry) => (
    String(entry.subject || "").toLowerCase() === String(subject || "").toLowerCase() && entry.students?.[key]
  ));
}

export function ClassHeatmap({ c, analysis, students, anonymised, feedback, decisions = {}, priorYear = {}, onOpenStudent }) {
  const subjects = analysis.subjects || [];
  const signature = `${students.length}-${subjects.length}`;
  const bodyRef = useStagger("tr", signature, { step: 18 });
  const counts = useMemo(() => subjects.map((subject) => {
    let over = 0;
    let cap = 0;
    for (const student of students) {
      const line = (student.subjectLines || []).find((item) => item.subject === subject.subject);
      const tone = heatTone(scoreForClassTeacherLine(line));
      if (tone === "over") over += 1;
      if (tone === "cap") cap += 1;
    }
    return { over, cap };
  }), [students, subjects]);

  if (!subjects.length || !students.length) return null;
  return (
    <div className="heatmap">
      <div className="heatmap__legend" aria-hidden="true">
        <span><i className="heat-chip heat-chip--over" />{t("heatmap.legendOver")}</span>
        <span><i className="heat-chip heat-chip--cap" />{t("heatmap.legendCap")}</span>
        <span><i className="heat-chip heat-chip--ok" />{t("heatmap.legendOk")}</span>
        <span><i className="heat-dot" />{t("heatmap.legendFeedback")}</span>
        <span><i className="key-dot" />{c("classTeacherKeySubject")}</span>
      </div>
      <div className="heatmap__scroll" tabIndex={0} aria-label={t("heatmap.title")}>
        <table className="heatmap__table">
          <caption className="sr-only">{t("heatmap.caption", { classCode: analysis.classCode })}</caption>
          <thead>
            <tr>
              <th scope="col" className="heatmap__name">{t("student.student")}</th>
              <th scope="col" className="heatmap__total">{t("student.total")}</th>
              {subjects.map((subject) => (
                <th key={subject.subject} scope="col" title={subject.subject} className={cn(subject.isKeySubject && "is-key")}>
                  <span>{shortLabel(subject.subject, 11)}</span>
                  {subject.isKeySubject ? <span className="key-dot" title={c("classTeacherKeySubject")} aria-label={c("classTeacherKeySubject")} /> : null}
                </th>
              ))}
              <th scope="col">{t("heatmap.status")}</th>
            </tr>
          </thead>
          <tbody ref={bodyRef}>
            {students.map((student) => {
              const status = decisions[student.id]?.status || (isDiscussionStudent(student, discussionContext(student, analysis, priorYear)) ? "open" : "none");
              return (
                <tr key={student.id}>
                  <th scope="row" className="heatmap__name">
                    <button type="button" className="link-button" onClick={() => onOpenStudent(student.id)}>
                      {displayName(student, anonymised)}
                    </button>
                  </th>
                  <td className={cn("heatmap__total", `heat--${heatTone(student.finalWeighted)}`)}>{formatGrade(student.finalWeighted)}</td>
                  {subjects.map((subject) => {
                    const line = (student.subjectLines || []).find((item) => item.subject === subject.subject);
                    const score = scoreForClassTeacherLine(line);
                    const tone = heatTone(score);
                    const hasFeedback = subjectHasFeedback(feedback, student, subject.subject);
                    return (
                      <td key={subject.subject} className={cn("heat", `heat--${tone}`, subject.isKeySubject && "is-key")} title={`${subject.subject}: ${Number.isFinite(score) ? `${formatNumber(score)}%` : t("option.notAvailable")}`}>
                        {Number.isFinite(score) ? formatNumber(score, "") : "–"}
                        {hasFeedback ? <i className="heat-dot" aria-label={t("heatmap.legendFeedback")} /> : null}
                      </td>
                    );
                  })}
                  <td>
                    {status === "none" ? null : <span className={cn("status-chip", `status-chip--${status}`)}>{t(`decision.status.${status}`)}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" className="heatmap__name">{t("heatmap.countOver")}</th>
              <td />
              {counts.map((count, index) => (
                <td key={subjects[index].subject} className={cn("heat-count", count.over >= Math.max(3, students.length * 0.25) && "is-hot")}>
                  {count.over || "·"}
                </td>
              ))}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function SubjectMiniTable({ c, student, columns, prior = null }) {
  return (
    <div className="table-scroll">
      <table className="meeting-subjects">
        <thead>
          <tr>
            <th scope="col">{t("detected.subject")}</th>
            {prior ? <th scope="col" className="prior-column">{t("prior.column")}</th> : null}
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className={column.isExam ? "is-exam-column" : undefined}
                title={column.isExam && c ? c("classTeacherExamColumnTitle", { period: column.label }) : undefined}
              >
                {shortLabel(column.shortLabel, 12)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(student.subjectLines || []).map((line) => (
            <tr key={line.subject} className={line.isKeySubject ? "is-key" : undefined}>
              <th scope="row">{line.subject}</th>
              {prior ? <td className="prior-column"><PriorCell prior={prior} subject={line.subject} /></td> : null}
              {columns.map((column) => {
                const point = (line.points || []).find((item) => item.periodId === column.periodId);
                const value = classTeacherColumnValue(point, column);
                return (
                  <td key={column.id} className={cn("heat", `heat--${heatTone(value)}`, column.isExam && "is-exam-column")}>
                    {value !== null ? formatNumber(value) : "–"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Alarm-zone subjects as rows of score chips (lowest first) instead of one long sentence. */
export function AlarmSummary({ summary }) {
  if (!summary.groups?.length) return <p className="muted">{summary.body}</p>;
  return (
    <div className="alarm-summary">
      {summary.groups.map((group) => (
        <div className="alarm-summary__group" key={group.id}>
          <span className="alarm-summary__label">{group.label}</span>
          <ul className="alarm-summary__chips">
            {group.items.map((item) => (
              <li key={item.subject} className={cn("alarm-chip", `heat--${heatTone(item.score)}`)}>
                <span>{item.subject}</span>
                <strong>{formatNumber(item.score)}</strong>
                {item.parts.length ? (
                  <small>{item.parts.map((part) => `${part.label} ${formatNumber(part.score)}`).join(" · ")}</small>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function FlagRow({ flag }) {
  return (
    <div className="flag-detail-row">
      <div className="flag-detail-row__main">
        <Badge variant={classTeacherFlagVariant(flag.tone)}>{flag.label}</Badge>
        <p>{flag.detail}</p>
      </div>
    </div>
  );
}

export function SubjectFeedbackList({ entries }) {
  if (!entries.length) return null;
  return (
    <section className="feedback-list" aria-label={t("feedback.title")}>
      <h4><MessageSquareText size={16} aria-hidden="true" /> {t("feedback.title")}</h4>
      <ul>
        {entries.map(({ subject, teacher, item }) => (
          <li key={subject}>
            <strong>{subject}</strong>
            {Number.isFinite(item.total) ? <span className="feedback-list__score">{formatGrade(item.total)}</span> : null}
            {teacher ? <span className="muted"> · {teacher}</span> : null}
            {item.signals?.length ? <p className="feedback-list__signals">{item.signals.join(" · ")}</p> : null}
            {item.note ? <p>{item.note}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Full-screen klassenraad mode: one pupil at a time, arrow keys to move, decisions kept per pupil. */
export function MeetingMode({
  c,
  open,
  students,
  index,
  analysis,
  anonymised,
  notes,
  decisions,
  feedback,
  priorYear = {},
  onIndexChange,
  onClose,
  onNoteChange,
  onDecisionChange,
  onOpenNoteSuggestion,
  onUploadPriorYear,
  onRemovePriorYear,
}) {
  const student = students[index];
  // With a smart dissolve available the switch animates through it; the rise-in then only
  // plays when the dialog opens. Otherwise each new pupil rises in as before.
  const contentRef = useEnter(canDissolve() ? "open" : student?.id || "none", { y: 6 });
  const columns = useMemo(() => classTeacherCardColumns(analysis), [analysis]);

  function goTo(next) {
    if (next < 0 || next >= students.length || next === index) return;
    if (!smartDissolve(() => flushSync(() => onIndexChange(next)), { name: "meeting" })) onIndexChange(next);
  }

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      const tag = event.target?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
      if (event.key === "ArrowRight" && index < students.length - 1) {
        event.preventDefault();
        goTo(index + 1);
      } else if (event.key === "ArrowLeft" && index > 0) {
        event.preventDefault();
        goTo(index - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index, students.length, onIndexChange]);

  if (!student) return null;
  const decision = decisions[student.id] || {};
  const status = decision.status || (isDiscussionStudent(student, discussionContext(student, analysis, priorYear)) ? "open" : "none");
  const summary = classTeacherStudentSummary(student, c);
  const flags = classTeacherDetailFlags(student);
  const keyFlags = (student.flags || []).filter((flag) => !flags.includes(flag));
  const name = displayName(student, anonymised);
  const feedbackEntries = feedbackForStudent(feedback, student);
  const prior = priorYear[student.id] || null;

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="meeting" showClose={false}>
        <header className="meeting__bar">
          <div className="meeting__counter" aria-live="polite">
            {t("meeting.counter", { index: index + 1, count: students.length })}
          </div>
          <div className="meeting__progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${(index + 1) / Math.max(students.length, 1)})` }} />
          </div>
          <div className="meeting__nav">
            <Button variant="outline" size="icon" type="button" disabled={index === 0} onClick={() => goTo(index - 1)} aria-label={t("student.previousInClass")}>
              <ChevronLeft size={18} aria-hidden="true" />
            </Button>
            <Button variant="outline" size="icon" type="button" disabled={index >= students.length - 1} onClick={() => goTo(index + 1)} aria-label={t("student.nextInClass")}>
              <ChevronRight size={18} aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="icon" type="button" onClick={onClose} aria-label={t("meeting.close")}>
              <X size={18} aria-hidden="true" />
            </Button>
          </div>
        </header>

        <div ref={contentRef} className="meeting__body">
          <div className="meeting__head">
            <div>
              <DialogTitle className="meeting__name">{name}</DialogTitle>
              <DialogDescription className="meeting__meta">
                {analysis.classCode} · {analysis.track?.label || t("option.notAvailable")}
              </DialogDescription>
            </div>
            {onUploadPriorYear ? (
              <PriorYearButton student={student} prior={prior} displayName={name} onUpload={onUploadPriorYear} onRemove={onRemovePriorYear} compact />
            ) : null}
            <div className={cn("meeting__total", `heat--${heatTone(student.finalWeighted)}`)}>
              <span className="meeting__total-label">{t("student.total")}</span>
              <strong>{formatGrade(student.finalWeighted)}</strong>
            </div>
          </div>

          <div className="meeting__grid">
            <section className="meeting__panel">
              <h3>{t("advice.summaryTitle")}</h3>
              <AlarmSummary summary={summary} />
              {keyFlags.length ? (
                <div className="chip-row">
                  {keyFlags.map((flag, i) => <Badge key={`${flag.type}-${i}`} variant={classTeacherFlagVariant(flag.tone)}>{flag.label}</Badge>)}
                </div>
              ) : null}
              {flags.map((flag, i) => (
                <FlagRow key={`${flag.type}-${i}`} flag={flag} />
              ))}
              <PriorSignalList signals={priorYearSignals(student, prior, { trackLabel: analysis.track?.label })} />
              <SubjectFeedbackList entries={feedbackEntries} />
              <PriorYearDecision prior={prior} />
            </section>

            <section className="meeting__panel">
              <h3>{c("classTeacherSubjectMatrix")}</h3>
              <SubjectMiniTable c={c} student={student} columns={columns} prior={prior} />
            </section>
          </div>

          <section className="meeting__panel meeting__decision">
            {FEATURES.decision ? (
            <>
            <div className="meeting__decision-row">
              <h3>{t("decision.title")}</h3>
              <div className="status-picker" role="group" aria-label={t("decision.title")}>
                {DECISION_STATUSES.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={cn("status-picker__btn", `status-picker__btn--${option}`, status === option && "is-active")}
                    aria-pressed={status === option}
                    onClick={() => onDecisionChange(student.id, { status: option })}
                  >
                    {t(`decision.status.${option}`)}
                  </button>
                ))}
              </div>
            </div>
            <label className="meeting__field">
              <span>{t("decision.action")}</span>
              <input
                className="ui-input"
                value={decision.action || ""}
                onChange={(event) => onDecisionChange(student.id, { action: event.target.value })}
                placeholder={t("decision.actionPlaceholder")}
              />
            </label>
            </>
            ) : null}
            <label className="meeting__field">
              <span className="meeting__field-head">
                {t("student.teacherJudgement")}
                <Button variant="ghost" size="sm" type="button" onClick={() => onOpenNoteSuggestion?.(student, analysis, name)}>
                  <Sparkles size={14} aria-hidden="true" /> {t("noteSuggestion.button")}
                </Button>
              </span>
              <DraftNoteField
                value={notes[student.id] || ""}
                draft={buildClassTeacherDraftNote(student, analysis, { prior, feedbackEntries }).text}
                onChange={(text) => onNoteChange(student.id, text)}
                placeholder={t("student.teacherPlaceholder")}
              />
            </label>
          </section>
          <p className="meeting__keys">{t("meeting.keys")}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Print-only class overview: heatmap summary and bespreeklijst. Shown when the shell has .is-printing-overview. */
export function ClassCouncilPrint({ c, analysis, students, anonymised, notes, decisions, priorYear = {} }) {
  const discussion = students.filter((student) => {
    const status = decisions[student.id]?.status;
    return status === "open" || status === "followup" || (!status && isDiscussionStudent(student, discussionContext(student, analysis, priorYear)));
  });
  const keySubjects = (analysis.subjects || []).filter((subject) => subject.isKeySubject);
  return (
    <section className="print-overview" aria-hidden="true">
      <header className="print-overview__head">
        <h1>{t("print.overviewTitle", { classCode: analysis.classCode })}</h1>
        <p>{analysis.track?.label || ""} · {t("print.generated", { date: new Date().toLocaleDateString("nl-BE") })}</p>
      </header>
      <dl className="print-overview__stats">
        <div><dt>{t("detected.students")}</dt><dd>{students.length}</dd></div>
        <div><dt>{t("dashboard.classAverage")}</dt><dd>{formatGrade(analysis.stats?.mean)}</dd></div>
        <div><dt>{c("classTeacherMainSubjectDanger")}</dt><dd>{students.filter(classTeacherHasMainSubjectDanger).length}</dd></div>
        <div><dt>{t("print.discussionCount")}</dt><dd>{discussion.length}</dd></div>
      </dl>
      <h2>{t("print.discussionList")}</h2>
      <table className="print-overview__table">
        <thead>
          <tr>
            <th>{t("student.student")}</th>
            <th>{t("student.total")}</th>
            {keySubjects.map((subject) => <th key={subject.subject}>{shortLabel(subject.subject, 10)}</th>)}
            <th>{t("print.signal")}</th>
            <th>{t("decision.title")}</th>
            <th>{t("print.note")}</th>
          </tr>
        </thead>
        <tbody>
          {discussion.map((student) => {
            const decision = decisions[student.id] || {};
            const summary = classTeacherStudentSummary(student, c);
            return (
              <tr key={student.id}>
                <td>{displayName(student, anonymised)}</td>
                <td>{formatGrade(student.finalWeighted)}</td>
                {keySubjects.map((subject) => {
                  const line = (student.subjectLines || []).find((item) => item.subject === subject.subject);
                  const score = scoreForClassTeacherLine(line);
                  return <td key={subject.subject} className={`heat--${heatTone(score)}`}>{Number.isFinite(score) ? formatNumber(score) : "–"}</td>;
                })}
                <td>{summary.body}</td>
                <td>{t(`decision.status.${decision.status || "open"}`)}{decision.action ? ` — ${decision.action}` : ""}</td>
                <td className="print-overview__note">{notes[student.id] || ""}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!discussion.length ? <p>{t("print.noDiscussion")}</p> : null}
    </section>
  );
}
