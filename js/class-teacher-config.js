export const CLASS_TEACHER_PERIOD_SCHEMAS = {
  year_1_2: {
    id: "year_1_2",
    appliesToYears: [1, 2],
    requiredFiles: 4,
    periods: [
      {
        id: "trimester_1",
        label: "Trimester 1",
        patterns: [/trimester\s*1/i, /\btrim\s*1\b/i, /\bt1\b/i],
        subjectScorePriority: ["TOT1", "PCT", "EX1", "DW1"],
        examMetric: "EX1",
        overallScorePriority: ["PCT"],
      },
      {
        id: "trimester_2",
        label: "Trimester 2",
        patterns: [/trimester\s*2/i, /\btrim\s*2\b/i, /\bt2\b/i],
        subjectScorePriority: ["TOT2", "PCT", "EX2", "DW2"],
        examMetric: "EX2",
        overallScorePriority: ["PCT"],
      },
      {
        id: "trimester_3",
        label: "Trimester 3",
        patterns: [/trimester\s*3/i, /\btrim\s*3\b/i, /\bt3\b/i],
        subjectScorePriority: ["TOT3", "PCT", "EX3", "DW3"],
        examMetric: "EX3",
        overallScorePriority: ["PCT"],
      },
      {
        id: "year",
        label: "Jaar",
        patterns: [/jaarrapport/i, /\bjaar\b/i],
        subjectScorePriority: ["PCT", "TOT", "EX", "DW"],
        overallScorePriority: ["PCT"],
      },
    ],
  },
  year_3_4: {
    id: "year_3_4",
    appliesToYears: [3, 4],
    requiredFiles: 4,
    periods: [
      {
        id: "semester_1",
        label: "Semester 1",
        patterns: [/semester\s*1/i, /\bsem\s*1\b/i, /\bs1\b/i],
        subjectScorePriority: ["TOT1", "PCT", "EX1", "DW1"],
        examMetric: "EX1",
        overallScorePriority: ["PCT"],
      },
      {
        id: "semester_2_prelim",
        label: "Semester 2 voorlopig resultaat",
        patterns: [/semester\s*2.*voorlopig/i, /voorlopig(?:\s+resultaat)?/i],
        subjectScorePriority: ["TOT2", "PCT", "EX2", "DW2"],
        examMetric: "EX2",
        overallScorePriority: ["PCT"],
        optionalOverallScore: true,
      },
      {
        id: "semester_2",
        label: "Semester 2",
        patterns: [/semester\s*2/i, /\bsem\s*2\b/i, /\bs2\b/i],
        subjectScorePriority: ["TOT2", "PCT", "EX2", "DW2"],
        examMetric: "EX2",
        overallScorePriority: ["PCT"],
      },
      {
        id: "year",
        label: "Jaar",
        patterns: [/jaarrapport/i, /\bjaar\b/i],
        subjectScorePriority: ["PCT", "TOT", "EX", "DW"],
        overallScorePriority: ["PCT"],
      },
    ],
  },
  year_5_6: {
    id: "year_5_6",
    appliesToYears: [5, 6],
    requiredFiles: 3,
    periods: [
      {
        id: "semester_1",
        label: "Semester 1",
        patterns: [/semester\s*1/i, /\bsem\s*1\b/i, /\bs1\b/i],
        subjectScorePriority: ["TOT1", "PCT", "EX1", "DW1"],
        examMetric: "EX1",
        overallScorePriority: ["PCT"],
      },
      {
        id: "semester_2",
        label: "Semester 2",
        patterns: [/semester\s*2/i, /\bsem\s*2\b/i, /\bs2\b/i],
        subjectScorePriority: ["TOT2", "PCT", "EX2", "DW2"],
        examMetric: "EX2",
        overallScorePriority: ["PCT"],
      },
      {
        id: "year",
        label: "Jaar",
        patterns: [/jaarrapport/i, /\bjaar\b/i],
        subjectScorePriority: ["PCT", "TOT", "EX", "DW"],
        overallScorePriority: ["PCT"],
      },
    ],
  },
};

/**
 * Interim reports (Dagelijks werk N, Klassenraad N). They are optional: a missing one is
 * never reported as "missing", and they do not count towards the expected report count.
 * Each one is a snapshot of the semester-to-date total (TOT), so that is the score used.
 */
function interimPeriod(kind, number) {
  const isDw = kind === "dw";
  return {
    id: `${kind}_${number}`,
    label: isDw ? `Dagelijks werk ${number}` : `Klassenraad ${number}`,
    patterns: isDw
      ? [new RegExp(`dagelijks\\s*werk\\s*${number}(?!\\d)`, "i"), new RegExp(`\\bdw\\s*${number}\\b(?!\\s*-)`, "i")]
      : [new RegExp(`klassenraad\\s*${number}(?!\\d)`, "i"), new RegExp(`\\bkr\\s*${number}\\b`, "i")],
    subjectScorePriority: ["TOT", "PCT", "DW1", "DW2", "DW3", "TOT1", "TOT2"],
    overallScorePriority: ["PCT", "TOT"],
    optionalOverallScore: true,
    optional: true,
    interim: true,
  };
}

function withInterimPeriods(schema, layout) {
  const byId = new Map(schema.periods.map((period) => [period.id, period]));
  schema.periods = layout.map((id) => {
    if (byId.has(id)) return byId.get(id);
    const [kind, number] = id.split("_");
    return interimPeriod(kind, Number(number));
  });
}

// Order as used by the school's Skore reports (seen in a 3rd-year export, 2026-11):
// DW1, Klassenraad 1, DW2, DW3, Semester 1, DW4, DW5, Semester 2 voorlopig, DW6, DW7, Semester 2, Jaar.
withInterimPeriods(CLASS_TEACHER_PERIOD_SCHEMAS.year_3_4, [
  "dw_1", "kr_1", "dw_2", "dw_3", "semester_1", "dw_4", "dw_5", "semester_2_prelim", "dw_6", "dw_7", "semester_2", "year",
]);
// Years 1-2 (trimesters). Seen in a 2nd-year export (2STEAM4, 2026-11): Dagelijks werk 1, 2 and 3
// are snapshots of trimester 1 to date, then Trimester 1. Later trimesters are assumed to follow the
// same rhythm (three DW reports each); a Klassenraad report may sit after the second one.
withInterimPeriods(CLASS_TEACHER_PERIOD_SCHEMAS.year_1_2, [
  "dw_1", "dw_2", "kr_1", "dw_3", "trimester_1",
  "dw_4", "dw_5", "kr_2", "dw_6", "trimester_2",
  "dw_7", "dw_8", "kr_3", "dw_9", "trimester_3",
  "year",
]);
// Assumed to follow the same rhythm without the provisional semester-2 report.
withInterimPeriods(CLASS_TEACHER_PERIOD_SCHEMAS.year_5_6, [
  "dw_1", "kr_1", "dw_2", "dw_3", "semester_1", "dw_4", "dw_5", "dw_6", "dw_7", "semester_2", "year",
]);

/** Subjects that are parts of another subject (e.g. Frans kennis + Frans vaardigheden = Frans). */
export const SUBJECT_COMPONENTS = new Map([
  ["Frans kennis", "Frans"],
  ["Frans vaardigheden", "Frans"],
]);

export function isSubjectComponent(subject) {
  return SUBJECT_COMPONENTS.has(subject);
}

/**
 * Puts the parts of a subject (Frans kennis, Frans vaardigheden) directly after that subject,
 * in SUBJECT_COMPONENTS order, and keeps everything else as it was. Parts whose subject is not
 * in the list stay where they are.
 */
export function groupSubjectComponents(items = [], nameOf = (item) => item.subject) {
  const names = new Set(items.map(nameOf));
  const isPlacedPart = (item) => isSubjectComponent(nameOf(item)) && names.has(SUBJECT_COMPONENTS.get(nameOf(item)));
  const partRank = (name) => Array.from(SUBJECT_COMPONENTS.keys()).indexOf(name);
  const result = [];
  for (const item of items) {
    if (isPlacedPart(item)) continue;
    result.push(item);
    const parts = items
      .filter((other) => isPlacedPart(other) && SUBJECT_COMPONENTS.get(nameOf(other)) === nameOf(item))
      .sort((a, b) => partRank(nameOf(a)) - partRank(nameOf(b)));
    result.push(...parts);
  }
  return result;
}

export const SUBJECT_ALIASES = new Map([
  ["FRKEN", "Frans kennis"],
  ["FRANS KENNIS", "Frans kennis"],
  ["FRVAA", "Frans vaardigheden"],
  ["FRANS VAARDIGHEDEN", "Frans vaardigheden"],
  ["DTAI", "Design Thinking"],
  ["MOP", "Muzikale opvoeding"],
  ["EST", "Esthetica"],
  ["NAT", "Natuurwetenschappen"],
  ["NATUURWETENSCHAPPEN", "Natuurwetenschappen"],
  ["TAAL", "Taalredactie en technologie"],
  ["TAALREDACTIE EN TECHNOLOGIE", "Taalredactie en technologie"],
  ["PRO", "Project Humane Wetenschappen"],
  ["PROJECT HUMANE WETENSCHAPPEN", "Project Humane Wetenschappen"],
  ["FIL", "Filosofie"],
  ["FILOSOFIE", "Filosofie"],
  ["KUN", "Kunstbeschouwing"],
  ["KUNSTBESCHOUWING", "Kunstbeschouwing"],
  ["SOC", "Sociologie en Psychologie"],
  ["SOCIOLOGIE EN PSYCHOLOGIE", "Sociologie en Psychologie"],
  ["COM", "Communicatiewetenschappen en Taaltechnologie"],
  ["COMMUNICATIE WETENSCHAPPEN EN TAALTECHNOLOGIE", "Communicatiewetenschappen en Taaltechnologie"],
  ["SFG", "SE²AL"],
  ["MUZIEK", "Muzikale opvoeding"],
  ["LOP", "Lichamelijke opvoeding"],
  ["PROJECT MT", "Moderne talen"],
  ["MT", "Moderne talen"], // report code in 2MTW (2026-11)
  ["MODERNE TALEN", "Moderne talen"],
  ["ALGTO", "Algemeen totaal"],
  ["ALGEMEEN TOTAAL", "Algemeen totaal"],
  ["TOTAAL", "Algemeen totaal"],
  ["AARD", "Aardrijkskunde"],
  ["AARDRIJKSKUNDE", "Aardrijkskunde"],
  ["BIO", "Biologie"],
  ["BIOLOGIE", "Biologie"],
  ["BLD", "Beeld"],
  ["BEELD", "Beeld"],
  ["ESTH", "Esthetica"],
  ["ESTHETICA", "Esthetica"],
  ["CHEM", "Chemie"],
  ["CHEMIE", "Chemie"],
  ["AIDT", "Design Thinking"],
  ["DT", "Design Thinking"],
  ["DESIGN THINKING", "Design Thinking"],
  ["DEC", "Duurzaamheid en economie"],
  ["DUURZAAMHEID EN ECONOMIE", "Duurzaamheid en economie"],
  ["DIGI", "Digiwiskunde"],
  ["DIGIWISKUNDE", "Digiwiskunde"],
  ["DUI", "Duits"],
  ["DUITS", "Duits"],
  ["ECO", "Economie"],
  ["ECON", "Economie"],
  ["ECONOMIE", "Economie"],
  ["ENG", "Engels"],
  ["ENGELS", "Engels"],
  ["FRA", "Frans"],
  ["FRANS", "Frans"],
  ["FYS", "Fysica"],
  ["FYSICA", "Fysica"],
  ["GES", "Geschiedenis"],
  ["GESCHIEDENIS", "Geschiedenis"],
  ["GODSD", "Godsdienst"],
  ["GODSDIENST", "Godsdienst"],
  ["GRI", "Grieks"],
  ["GRIEK", "Grieks"],
  ["GRIEKS", "Grieks"],
  ["ICT", "ICT"],
  ["IW", "Informaticawetenschappen"],
  ["INF", "Informaticawetenschappen"],
  ["INFORMATICA", "Informaticawetenschappen"],
  ["INFORMATICAWETENSCHAPPEN", "Informaticawetenschappen"],
  ["LAT", "Latijn"],
  ["LATIJN", "Latijn"],
  ["LO", "Lichamelijke opvoeding"],
  ["LICHAMELIJKE OPVOEDING", "Lichamelijke opvoeding"],
  ["MO", "Muzikale opvoeding"],
  ["MUZIKALE OPVOEDING", "Muzikale opvoeding"],
  ["NATWE", "Natuurwetenschappen"],
  ["NATUURWETENSCHAPPEN", "Natuurwetenschappen"],
  ["NED", "Nederlands"],
  ["NEDERLANDS", "Nederlands"],
  ["PMS", "Project Mens & Samenleving"],
  ["PROJECT MENS SAMENLEVING", "Project Mens & Samenleving"],
  ["PROJECT MENS & SAMENLEVING", "Project Mens & Samenleving"],
  ["SAV", "SE²AL"],
  ["SE2AL", "SE²AL"],
  ["SEAL", "SE²AL"],
  ["SE²AL", "SE²AL"],
  ["SFV", "SE²AL"],
  ["SICT", "SE²AL"],
  ["SMS", "SE²AL"],
  ["SPA", "Spaans"],
  ["SPAANS", "Spaans"],
  ["TE", "Techniek"],
  ["TECHNIEK", "Techniek"],
  ["WET", "Wetenschappen"],
  ["WETENSCHAPPEN", "Wetenschappen"],
  ["WIS", "Wiskunde"],
  ["WISKUNDE", "Wiskunde"],
]);

export const TRACK_KEY_SUBJECTS = {
  Latijn: {
    years: [1, 2],
    label: "Latijn",
    aliases: ["LAT", "LATIJN", "1LAT", "2LAT"],
    // Short class codes such as "1L3" (seen 2026-11): year, "L", class number.
    classCodePatterns: [/^[12]\s*L\s*\d+$/i],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Latijn"],
  },
  Grieks_Latijn: {
    years: [2, 3, 4, 5, 6],
    label: "Grieks-Latijn",
    aliases: ["GL", "GLA", "GRIEKS LATIJN", "GRIEKS-LATIJN"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Latijn", "Grieks"],
  },
  STEaM: {
    years: [1, 2],
    label: "STEaM",
    aliases: ["STEAM", "STEM"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Informaticawetenschappen", "Design Thinking", "Digiwiskunde"],
  },
  Taal_en_Cultuur: {
    years: [1, 2],
    label: "Taal & cultuur",
    aliases: ["TC", "TAAL EN CULTUUR", "TAAL CULTUUR"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Engels", "Geschiedenis"],
  },
  Moderne_Talen_Wetenschappen_2A: {
    years: [2],
    label: "Moderne talen en wetenschappen",
    aliases: ["MTW", "MODERNE TALEN WETENSCHAPPEN"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Engels", "Aardrijkskunde"],
  },
  Grieks_Latijn_STEaM: {
    years: [3, 4],
    label: "Grieks-Latijn STEaM",
    aliases: ["GLST", "GLS", "GL STEAM", "GRIEKS LATIJN STEAM", "GRIEKS-LATIJN STEAM"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Latijn", "Grieks", "Informaticawetenschappen"],
  },
  Grieks_Latijn_TC: {
    years: [3, 4],
    label: "Grieks-Latijn Taal & Cultuur",
    aliases: ["GLTC", "GLT", "GRIEKS LATIJN TC", "GRIEKS-LATIJN TAAL CULTUUR"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Latijn", "Grieks", "Engels", "Geschiedenis"],
  },
  NW: {
    years: [3, 4],
    label: "Natuurwetenschappen",
    aliases: ["NW", "NATUURWETENSCHAPPEN", "NATUUR WETENSCHAPPEN"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Chemie", "Biologie", "Fysica", "Informaticawetenschappen", "Aardrijkskunde"],
  },
  Latijn_TC: {
    years: [3, 4],
    label: "Latijn Taal & Cultuur",
    aliases: ["LTC", "LAT TC", "LATIJN TC", "LATIJN TAAL EN CULTUUR"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Engels", "Geschiedenis", "Latijn"],
  },
  Latijn_STEaM: {
    years: [3, 4],
    label: "Latijn STEaM",
    aliases: ["LST", "LAT STEAM", "LATIJN STEAM"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Informaticawetenschappen", "Latijn"],
  },
  Economische_Wetenschappen: {
    years: [3, 4],
    label: "Economische Wetenschappen",
    aliases: ["EWS", "EW", "ECW", "ECONOMISCHE WETENSCHAPPEN"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Economie", "Engels"],
  },
  // Added 2026-11-15 from the Skore weights (g2_j1_EWTC / g2_j2_EWTC). Key subjects copied from
  // Economische Wetenschappen until the school confirms them.
  Economische_Wetenschappen_TC: {
    years: [3, 4],
    label: "Economische Wetenschappen Taal & Cultuur",
    aliases: ["EWTC", "EW TC", "ECONOMISCHE WETENSCHAPPEN TC"],
    keySubjects: ["Wiskunde", "Frans", "Nederlands", "Economie", "Engels"],
  },
  Humane_Wetenschappen: {
    years: [3, 4, 5, 6],
    label: "Humane Wetenschappen",
    aliases: ["HW", "HUMANE WETENSCHAPPEN"],
    keySubjects: ["Nederlands", "Frans", "Engels", "Geschiedenis", "Wiskunde"],
  },
  Moderne_Talen: {
    years: [3, 4, 5, 6],
    label: "Moderne Talen",
    aliases: ["MT", "MODERNE TALEN"],
    keySubjects: ["Nederlands", "Frans", "Engels", "Duits", "Geschiedenis"],
  },
  Grieks_Wiskunde: {
    years: [5, 6],
    label: "Grieks-Wiskunde",
    aliases: ["GWI", "GRIEKS WISKUNDE", "GRIEKS-WISKUNDE"],
    keySubjects: ["Wiskunde", "Grieks", "Latijn", "Nederlands", "Frans", "Fysica"],
  },
  Latijn_Moderne_Talen: {
    years: [5, 6],
    label: "Latijn-Moderne talen",
    aliases: ["LMT", "LATIJN MODERNE TALEN", "LATIJN-MODERNE TALEN"],
    keySubjects: ["Latijn", "Nederlands", "Frans", "Engels", "Duits"],
  },
  Latijn_Wetenschappen: {
    years: [5, 6],
    label: "Latijn-Wetenschappen",
    aliases: ["LWE", "LWE6", "LATIJN WETENSCHAPPEN", "LATIJN-WETENSCHAPPEN"],
    keySubjects: ["Latijn", "Wiskunde", "Chemie", "Biologie", "Fysica", "Nederlands", "Frans"],
  },
  Latijn_Wiskunde: {
    years: [5, 6],
    label: "Latijn-Wiskunde",
    aliases: ["LWI", "LATIJN WISKUNDE", "LATIJN-WISKUNDE"],
    keySubjects: ["Wiskunde", "Nederlands", "Frans", "Latijn", "Fysica", "Chemie"],
    confidence: "needs_school_validation",
  },
  Wetenschappen_Wiskunde: {
    years: [5, 6],
    label: "Wetenschappen-Wiskunde",
    aliases: ["WWI", "WEWI", "WETENSCHAPPEN WISKUNDE", "WETENSCHAPPEN-WISKUNDE"],
    keySubjects: ["Wiskunde", "Chemie", "Biologie", "Fysica", "Nederlands", "Frans"],
  },
  Economie_Wiskunde: {
    years: [5, 6],
    label: "Economie-Wiskunde",
    aliases: ["EWI", "EWI6", "EWI8", "ECWI", "ECONOMIE WISKUNDE", "ECONOMIE-WISKUNDE"],
    keySubjects: ["Wiskunde", "Economie", "Nederlands", "Frans", "Engels"],
  },
  Moderne_Talen_Wetenschappen: {
    years: [5, 6],
    label: "Moderne talen-Wetenschappen",
    aliases: ["MTWE", "MTWET", "MODERNE TALEN WETENSCHAPPEN", "MODERNE TALEN-WETENSCHAPPEN"],
    keySubjects: ["Nederlands", "Frans", "Engels", "Chemie", "Biologie", "Fysica"],
  },
  Economie_Moderne_Talen: {
    years: [5, 6],
    label: "Economie-Moderne talen",
    aliases: ["EMT", "ECMT", "ECONOMIE MODERNE TALEN", "ECONOMIE-MODERNE TALEN"],
    keySubjects: ["Economie", "Nederlands", "Frans", "Engels", "Duits"],
  },
};

export function inferYearFromClassCode(classCode) {
  const match = String(classCode || "").match(/\d/);
  return match ? Number(match[0]) : null;
}

export function periodSchemaForYear(year) {
  return Object.values(CLASS_TEACHER_PERIOD_SCHEMAS).find((schema) => schema.appliesToYears.includes(Number(year))) || null;
}

export function inferPeriodFromText(value, schema) {
  const text = normaliseKey(value);
  if (!schema) return null;
  return schema.periods.find((period) => period.patterns.some((pattern) => pattern.test(text))) || null;
}

export function inferTrackFromClassCode(classCode, year = inferYearFromClassCode(classCode)) {
  const text = normaliseKey(classCode);
  const options = trackOptionsForYear(year);
  const candidates = options.flatMap((option) => option.aliases.map((alias) => ({
    option,
    alias,
    key: normaliseKey(alias).replace(/\s+/g, ""),
  }))).sort((a, b) => b.key.length - a.key.length);
  const compactText = text.replace(/\s+/g, "");

  const asTrack = (option) => ({
    id: option.id,
    label: option.label,
    keySubjects: option.keySubjects,
    confidence: option.confidence || "inferred",
  });
  for (const candidate of candidates) {
    if (candidate.key && compactText.includes(candidate.key)) return asTrack(candidate.option);
  }
  // Short codes without a track alias ("1L3"), only for the years the track exists in.
  const byPattern = options.find((option) => option.classCodePatterns.some((pattern) => pattern.test(text.trim())));
  if (byPattern) return asTrack(byPattern);
  return {
    id: null,
    label: "",
    keySubjects: [],
    confidence: "unknown",
  };
}

export function trackOptionsForYear(year) {
  return Object.entries(TRACK_KEY_SUBJECTS)
    .filter(([, config]) => !config.years?.length || config.years.includes(Number(year)))
    .map(([id, config]) => ({
      id,
      label: config.label || id.replace(/_/g, " "),
      years: config.years || [],
      aliases: config.aliases || [],
      keySubjects: config.keySubjects || [],
      classCodePatterns: config.classCodePatterns || [],
      confidence: config.confidence || "school_offer",
    }))
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
}

export function trackById(trackId) {
  const config = TRACK_KEY_SUBJECTS[trackId];
  if (!config) return null;
  return {
    id: trackId,
    label: config.label || trackId.replace(/_/g, " "),
    keySubjects: config.keySubjects || [],
    confidence: config.confidence || "manual",
  };
}

export function canonicalSubject(value) {
  const stripped = String(value || "")
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const key = normaliseKey(stripped);
  return SUBJECT_ALIASES.get(key) || stripped;
}

export function isKnownSubject(value) {
  return SUBJECT_ALIASES.has(normaliseKey(value));
}

export function normaliseReportMetric(value) {
  const text = normaliseKey(value).replace(/\s+/g, "");
  if (/^PCT(?:\/100)?$/.test(text)) return "PCT";
  if (/^TOT\d*$/.test(text)) return text;
  if (/^DW\d*$/.test(text)) return text;
  if (/^EX\d*$/.test(text)) return text;
  if (text === "JAAR") return "PCT";
  return "";
}

export function normaliseKey(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[.,:;]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}
