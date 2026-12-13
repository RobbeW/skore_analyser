import React from "react";
import { FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { t } from "../../js/i18n.js";

/**
 * Note field with an evidence-based draft. While the teacher has written nothing, the field
 * shows `draft` as a concept: it is not stored (so not printed or exported) until the teacher
 * edits it or takes it over. Once a note exists, the field is an ordinary textarea.
 */
export function DraftNoteField({ value, draft, onChange, placeholder, id }) {
  const isDraft = !String(value || "").trim() && Boolean(draft);
  return (
    <div className={cn("draft-note", isDraft && "is-draft")}>
      {isDraft ? (
        <div className="draft-note__bar">
          <Badge variant="secondary">{t("draftNote.badge")}</Badge>
          <span className="draft-note__hint">{t("draftNote.hint")}</span>
          <Button variant="outline" size="sm" type="button" onClick={() => onChange(draft)}>
            <FileCheck2 size={14} aria-hidden="true" />
            {t("draftNote.accept")}
          </Button>
        </div>
      ) : null}
      <Textarea
        id={id}
        value={isDraft ? draft : value || ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={isDraft ? Math.min(10, draft.split("\n").length + 2) : undefined}
        aria-description={isDraft ? t("draftNote.hint") : undefined}
      />
    </div>
  );
}
