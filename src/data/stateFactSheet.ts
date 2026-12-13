import type { StateSlug } from "./states";

export type SchoolYear = `${number}/${number}`;

export type EnrollmentDateQualifier = "schulabhängig" | "voraussichtlich" | null;

export type EnrollmentRuleType =
  | "standard"
  | "corridor"
  | "optional"
  | "berlin_optional"
  | "brandenburg_optional"
  | "karenzzeit"
  | "flexible_window"
  | "registration_window";

export type SourceStatus =
  | "offiziell bestätigt"
  | "voraussichtlich"
  | "noch nicht veröffentlicht";

export type QuickFactCardVariant = "default" | "highlight" | "season";

export type QuickFactCard = {
  title: string;
  value: string;
  text: string;
  variant?: QuickFactCardVariant;
};

export type StateSource = {
  label: string;
  url: string;
  type: "ministerium" | "schulportal" | "gesetz" | "ferien" | "sonstige";
};

export type EnrollmentSpecialWindow = {
  from: string;
  to: string;
  label: string;
};

export type StateRules = {
  cutoff: string;
  cutoffLabel: string;
  type: EnrollmentRuleType;
  regularStatusLabel: string;
  specialRuleLabel: string;
  specialWindow?: EnrollmentSpecialWindow;
  allowsEarlyEnrollment: boolean;
  allowsDeferral: boolean;
  legalNote?: string;
  ruleVersion: string;
};


export type SummerHolidayFacts = {
  start: string | null;
  end: string | null;
  label: string;
};

export type SchoolRegistrationFacts = {
  timingLabel: string;
  placeLabel: string;
  note: string;
  sourceStatus: SourceStatus;
  lastVerified: string;
  sourceLabel?: string;
  sourceUrl?: string;
};

export type StateSchoolYearFacts = {
  schoolYear: SchoolYear;
  enrollment: string | null;
  enrollmentLabel: string;
  enrollmentQualifier: EnrollmentDateQualifier;
  firstSchoolDay: string | null;
  firstSchoolDayLabel: string;
  note: string;
  hasConfirmedDate: boolean;
  sourceStatus: SourceStatus;
  lastVerified: string;
  summerHolidays: SummerHolidayFacts;
  registration: SchoolRegistrationFacts;
};

export type StateFactSheet = {
  slug: StateSlug;
  name: string;
  url: string;
  displayOrder: number;
  dataStatus: string;
  rules: StateRules;
  schoolYears: Record<SchoolYear, StateSchoolYearFacts>;
  specialNote?: {
    title: string;
    text: string;
  };
  sources: StateSource[];
};

const DATA_STATUS = "Stand August 2026";
const CURRENT_SCHOOL_YEAR: SchoolYear = "2026/2027";
export const AVAILABLE_SCHOOL_YEARS = [
  "2026/2027",
  "2027/2028",
  "2028/2029",
  "2029/2030",
] as const;

export const DEFAULT_OVERVIEW_SCHOOL_YEAR: SchoolYear = "2027/2028";
const FUTURE_DATA_NOTE =
  "Die offiziellen Einschulungs- und Schuljahrestermine für dieses Schuljahr sind noch nicht vollständig veröffentlicht. Sobald belastbare Angaben vorliegen, werden sie zentral ergänzt.";


function createRegistrationFacts({
  timingLabel,
  placeLabel,
  note,
  sourceStatus = "offiziell bestätigt",
  lastVerified = "2026-06-21",
  sourceLabel,
  sourceUrl,
}: {
  timingLabel: string;
  placeLabel: string;
  note: string;
  sourceStatus?: SourceStatus;
  lastVerified?: string;
  sourceLabel?: string;
  sourceUrl?: string;
}): SchoolRegistrationFacts {
  return {
    timingLabel,
    placeLabel,
    note,
    sourceStatus,
    lastVerified,
    sourceLabel,
    sourceUrl,
  };
}

function createDefaultRegistrationFacts(schoolYear: SchoolYear): SchoolRegistrationFacts {
  return createRegistrationFacts({
    timingLabel: "Termin wird später bekanntgegeben",
    placeLabel: "zuständige Grundschule oder Schulträger",
    note: `Die Angaben zur Schulanmeldung für das Schuljahr ${schoolYear} werden ergänzt, sobald belastbare Informationen veröffentlicht sind.`,
    sourceStatus: "noch nicht veröffentlicht",
    lastVerified: "2026-06-21",
  });
}


function createUnpublishedSchoolYear(
  schoolYear: SchoolYear,
  summerHolidays: SummerHolidayFacts = {
    start: null,
    end: null,
    label: "Termin folgt",
  },
): StateSchoolYearFacts {
  return {
    schoolYear,
    enrollment: null,
    enrollmentLabel: "Termin folgt",
    enrollmentQualifier: null,
    firstSchoolDay: null,
    firstSchoolDayLabel: "Termin folgt",
    note: FUTURE_DATA_NOTE,
    hasConfirmedDate: false,
    sourceStatus: "noch nicht veröffentlicht",
    lastVerified: "2026-06-20",
    summerHolidays,
    registration: createDefaultRegistrationFacts(schoolYear),
  };
}

function createProjectedSchoolYearFacts({
  schoolYear,
  summerHolidays,
  firstSchoolDayLabel,
  enrollmentLabel = "Einschulungstermin wird später bekanntgegeben",
  note,
  lastVerified = "2026-06-20",
  sourceStatus = "voraussichtlich",
  registration,
}: {
  schoolYear: SchoolYear;
  summerHolidays: SummerHolidayFacts;
  firstSchoolDayLabel: string;
  enrollmentLabel?: string;
  note?: string;
  lastVerified?: string;
  sourceStatus?: SourceStatus;
  registration?: SchoolRegistrationFacts;
}): StateSchoolYearFacts {
  return {
    schoolYear,
    enrollment: null,
    enrollmentLabel,
    enrollmentQualifier: "schulabhängig",
    firstSchoolDay: null,
    firstSchoolDayLabel,
    note:
      note ??
      "Die Sommerferien für dieses Schuljahr sind bereits veröffentlicht. Der erste Schultag lässt sich daraus voraussichtlich einordnen. Der konkrete Einschulungstermin für Erstklässlerinnen und Erstklässler wird später von Land, Kommune oder Schule bekanntgegeben.",
    hasConfirmedDate: false,
    sourceStatus,
    lastVerified,
    summerHolidays,
    registration: registration ?? createDefaultRegistrationFacts(schoolYear),
  };
}

function createSchoolYearFacts({
  schoolYear,
  enrollment,
  enrollmentQualifier,
  firstSchoolDay,
  note,
  hasConfirmedDate,
  sourceStatus,
  lastVerified,
  summerHolidays,
  enrollmentLabel,
  firstSchoolDayLabel,
  registration,
}: {
  schoolYear: SchoolYear;
  enrollment: string | null;
  enrollmentQualifier: EnrollmentDateQualifier;
  firstSchoolDay: string | null;
  note: string;
  hasConfirmedDate: boolean;
  sourceStatus: SourceStatus;
  lastVerified: string;
  summerHolidays: SummerHolidayFacts;
  enrollmentLabel?: string;
  firstSchoolDayLabel?: string;
  registration?: SchoolRegistrationFacts;
}): StateSchoolYearFacts {
  return {
    schoolYear,
    enrollment,
    enrollmentLabel: enrollmentLabel ?? enrollment ?? "Termin folgt",
    enrollmentQualifier,
    firstSchoolDay,
    firstSchoolDayLabel: firstSchoolDayLabel ?? firstSchoolDay ?? "Termin folgt",
    note,
    hasConfirmedDate,
    sourceStatus,
    lastVerified,
    summerHolidays,
    registration: registration ?? createDefaultRegistrationFacts(schoolYear),
  };
}

const summerHolidayPeriods2027: Record<StateSlug, SummerHolidayFacts> = {
  "baden-wuerttemberg": {
    start: "Donnerstag, 29. Juli 2027",
    end: "Samstag, 11. September 2027",
    label: "Donnerstag, 29. Juli – Samstag, 11. September",
  },
  bayern: {
    start: "Montag, 2. August 2027",
    end: "Montag, 13. September 2027",
    label: "Montag, 2. August – Montag, 13. September",
  },
  berlin: {
    start: "Donnerstag, 1. Juli 2027",
    end: "Samstag, 14. August 2027",
    label: "Donnerstag, 1. Juli – Samstag, 14. August",
  },
  brandenburg: {
    start: "Donnerstag, 1. Juli 2027",
    end: "Samstag, 14. August 2027",
    label: "Donnerstag, 1. Juli – Samstag, 14. August",
  },
  bremen: {
    start: "Donnerstag, 8. Juli 2027",
    end: "Mittwoch, 18. August 2027",
    label: "Donnerstag, 8. Juli – Mittwoch, 18. August",
  },
  hamburg: {
    start: "Donnerstag, 1. Juli 2027",
    end: "Mittwoch, 11. August 2027",
    label: "Donnerstag, 1. Juli – Mittwoch, 11. August",
  },
  hessen: {
    start: "Montag, 28. Juni 2027",
    end: "Freitag, 6. August 2027",
    label: "Montag, 28. Juni – Freitag, 6. August",
  },
  "mecklenburg-vorpommern": {
    start: "Montag, 5. Juli 2027",
    end: "Samstag, 14. August 2027",
    label: "Montag, 5. Juli – Samstag, 14. August",
  },
  niedersachsen: {
    start: "Donnerstag, 8. Juli 2027",
    end: "Mittwoch, 18. August 2027",
    label: "Donnerstag, 8. Juli – Mittwoch, 18. August",
  },
  "nordrhein-westfalen": {
    start: "Montag, 19. Juli 2027",
    end: "Dienstag, 31. August 2027",
    label: "Montag, 19. Juli – Dienstag, 31. August",
  },
  "rheinland-pfalz": {
    start: "Montag, 28. Juni 2027",
    end: "Freitag, 6. August 2027",
    label: "Montag, 28. Juni – Freitag, 6. August",
  },
  saarland: {
    start: "Montag, 28. Juni 2027",
    end: "Freitag, 6. August 2027",
    label: "Montag, 28. Juni – Freitag, 6. August",
  },
  sachsen: {
    start: "Samstag, 10. Juli 2027",
    end: "Freitag, 20. August 2027",
    label: "Samstag, 10. Juli – Freitag, 20. August",
  },
  "sachsen-anhalt": {
    start: "Samstag, 10. Juli 2027",
    end: "Freitag, 20. August 2027",
    label: "Samstag, 10. Juli – Freitag, 20. August",
  },
  "schleswig-holstein": {
    start: "Samstag, 3. Juli 2027",
    end: "Samstag, 14. August 2027",
    label: "Samstag, 3. Juli – Samstag, 14. August",
  },
  thueringen: {
    start: "Samstag, 10. Juli 2027",
    end: "Freitag, 20. August 2027",
    label: "Samstag, 10. Juli – Freitag, 20. August",
  },
};

const summerHolidayPeriods2028: Record<StateSlug, SummerHolidayFacts> = {
  "baden-wuerttemberg": {
    start: "Donnerstag, 27. Juli 2028",
    end: "Samstag, 9. September 2028",
    label: "Donnerstag, 27. Juli – Samstag, 9. September",
  },
  bayern: {
    start: "Montag, 31. Juli 2028",
    end: "Montag, 11. September 2028",
    label: "Montag, 31. Juli – Montag, 11. September",
  },
  berlin: {
    start: "Samstag, 1. Juli 2028",
    end: "Samstag, 12. August 2028",
    label: "Samstag, 1. Juli – Samstag, 12. August",
  },
  brandenburg: {
    start: "Donnerstag, 29. Juni 2028",
    end: "Samstag, 12. August 2028",
    label: "Donnerstag, 29. Juni – Samstag, 12. August",
  },
  bremen: {
    start: "Donnerstag, 20. Juli 2028",
    end: "Mittwoch, 30. August 2028",
    label: "Donnerstag, 20. Juli – Mittwoch, 30. August",
  },
  hamburg: {
    start: "Samstag, 1. Juli 2028",
    end: "Freitag, 11. August 2028",
    label: "Samstag, 1. Juli – Freitag, 11. August",
  },
  hessen: {
    start: "Montag, 3. Juli 2028",
    end: "Freitag, 11. August 2028",
    label: "Montag, 3. Juli – Freitag, 11. August",
  },
  "mecklenburg-vorpommern": {
    start: "Montag, 26. Juni 2028",
    end: "Samstag, 5. August 2028",
    label: "Montag, 26. Juni – Samstag, 5. August",
  },
  niedersachsen: {
    start: "Donnerstag, 20. Juli 2028",
    end: "Mittwoch, 30. August 2028",
    label: "Donnerstag, 20. Juli – Mittwoch, 30. August",
  },
  "nordrhein-westfalen": {
    start: "Montag, 10. Juli 2028",
    end: "Dienstag, 22. August 2028",
    label: "Montag, 10. Juli – Dienstag, 22. August",
  },
  "rheinland-pfalz": {
    start: "Montag, 3. Juli 2028",
    end: "Freitag, 11. August 2028",
    label: "Montag, 3. Juli – Freitag, 11. August",
  },
  saarland: {
    start: "Montag, 3. Juli 2028",
    end: "Freitag, 11. August 2028",
    label: "Montag, 3. Juli – Freitag, 11. August",
  },
  sachsen: {
    start: "Samstag, 22. Juli 2028",
    end: "Freitag, 1. September 2028",
    label: "Samstag, 22. Juli – Freitag, 1. September",
  },
  "sachsen-anhalt": {
    start: "Samstag, 22. Juli 2028",
    end: "Freitag, 1. September 2028",
    label: "Samstag, 22. Juli – Freitag, 1. September",
  },
  "schleswig-holstein": {
    start: "Samstag, 24. Juni 2028",
    end: "Freitag, 4. August 2028",
    label: "Samstag, 24. Juni – Freitag, 4. August",
  },
  thueringen: {
    start: "Samstag, 22. Juli 2028",
    end: "Freitag, 1. September 2028",
    label: "Samstag, 22. Juli – Freitag, 1. September",
  },
};

const summerHolidayPeriods2029: Record<StateSlug, SummerHolidayFacts> = {
  "baden-wuerttemberg": {
    start: "Donnerstag, 26. Juli 2029",
    end: "Samstag, 8. September 2029",
    label: "Donnerstag, 26. Juli – Samstag, 8. September",
  },
  bayern: {
    start: "Montag, 30. Juli 2029",
    end: "Montag, 10. September 2029",
    label: "Montag, 30. Juli – Montag, 10. September",
  },
  berlin: {
    start: "Sonntag, 1. Juli 2029",
    end: "Samstag, 11. August 2029",
    label: "Sonntag, 1. Juli – Samstag, 11. August",
  },
  brandenburg: {
    start: "Donnerstag, 28. Juni 2029",
    end: "Samstag, 11. August 2029",
    label: "Donnerstag, 28. Juni – Samstag, 11. August",
  },
  bremen: {
    start: "Donnerstag, 19. Juli 2029",
    end: "Mittwoch, 29. August 2029",
    label: "Donnerstag, 19. Juli – Mittwoch, 29. August",
  },
  hamburg: {
    start: "Sonntag, 1. Juli 2029",
    end: "Freitag, 10. August 2029",
    label: "Sonntag, 1. Juli – Freitag, 10. August",
  },
  hessen: {
    start: "Montag, 16. Juli 2029",
    end: "Freitag, 24. August 2029",
    label: "Montag, 16. Juli – Freitag, 24. August",
  },
  "mecklenburg-vorpommern": {
    start: "Montag, 18. Juni 2029",
    end: "Samstag, 28. Juli 2029",
    label: "Montag, 18. Juni – Samstag, 28. Juli",
  },
  niedersachsen: {
    start: "Donnerstag, 19. Juli 2029",
    end: "Mittwoch, 29. August 2029",
    label: "Donnerstag, 19. Juli – Mittwoch, 29. August",
  },
  "nordrhein-westfalen": {
    start: "Montag, 2. Juli 2029",
    end: "Dienstag, 14. August 2029",
    label: "Montag, 2. Juli – Dienstag, 14. August",
  },
  "rheinland-pfalz": {
    start: "Montag, 16. Juli 2029",
    end: "Freitag, 24. August 2029",
    label: "Montag, 16. Juli – Freitag, 24. August",
  },
  saarland: {
    start: "Montag, 16. Juli 2029",
    end: "Freitag, 24. August 2029",
    label: "Montag, 16. Juli – Freitag, 24. August",
  },
  sachsen: {
    start: "Samstag, 21. Juli 2029",
    end: "Freitag, 31. August 2029",
    label: "Samstag, 21. Juli – Freitag, 31. August",
  },
  "sachsen-anhalt": {
    start: "Samstag, 21. Juli 2029",
    end: "Freitag, 31. August 2029",
    label: "Samstag, 21. Juli – Freitag, 31. August",
  },
  "schleswig-holstein": {
    start: "Samstag, 23. Juni 2029",
    end: "Freitag, 3. August 2029",
    label: "Samstag, 23. Juni – Freitag, 3. August",
  },
  thueringen: {
    start: "Samstag, 21. Juli 2029",
    end: "Freitag, 31. August 2029",
    label: "Samstag, 21. Juli – Freitag, 31. August",
  },
};
const projectedFirstSchoolDayLabels2027: Record<StateSlug, string> = {
  "baden-wuerttemberg": "voraussichtlich Montag, 13. September 2027",
  bayern: "voraussichtlich Dienstag, 14. September 2027",
  berlin: "voraussichtlich Montag, 16. August 2027",
  brandenburg: "voraussichtlich Montag, 16. August 2027",
  bremen: "voraussichtlich Donnerstag, 19. August 2027",
  hamburg: "voraussichtlich Donnerstag, 12. August 2027",
  hessen: "voraussichtlich Montag, 9. August 2027",
  "mecklenburg-vorpommern": "voraussichtlich Montag, 16. August 2027",
  niedersachsen: "voraussichtlich Donnerstag, 19. August 2027",
  "nordrhein-westfalen": "voraussichtlich Mittwoch, 1. September 2027",
  "rheinland-pfalz": "voraussichtlich Montag, 9. August 2027",
  saarland: "voraussichtlich Montag, 9. August 2027",
  sachsen: "voraussichtlich Montag, 23. August 2027",
  "sachsen-anhalt": "voraussichtlich Montag, 23. August 2027",
  "schleswig-holstein": "voraussichtlich Montag, 16. August 2027",
  thueringen: "voraussichtlich Montag, 23. August 2027",
};

const projectedFirstSchoolDayLabels2028: Record<StateSlug, string> = {
  "baden-wuerttemberg": "voraussichtlich Montag, 11. September 2028",
  bayern: "voraussichtlich Dienstag, 12. September 2028",
  berlin: "voraussichtlich Montag, 14. August 2028",
  brandenburg: "voraussichtlich Montag, 14. August 2028",
  bremen: "voraussichtlich Donnerstag, 31. August 2028",
  hamburg: "voraussichtlich Montag, 14. August 2028",
  hessen: "voraussichtlich Montag, 14. August 2028",
  "mecklenburg-vorpommern": "voraussichtlich Montag, 7. August 2028",
  niedersachsen: "voraussichtlich Donnerstag, 31. August 2028",
  "nordrhein-westfalen": "voraussichtlich Mittwoch, 23. August 2028",
  "rheinland-pfalz": "voraussichtlich Montag, 14. August 2028",
  saarland: "voraussichtlich Montag, 14. August 2028",
  sachsen: "voraussichtlich Montag, 4. September 2028",
  "sachsen-anhalt": "voraussichtlich Montag, 4. September 2028",
  "schleswig-holstein": "voraussichtlich Montag, 7. August 2028",
  thueringen: "voraussichtlich Montag, 4. September 2028",
};

const projectedFirstSchoolDayLabels2029: Record<StateSlug, string> = {
  "baden-wuerttemberg": "voraussichtlich Montag, 10. September 2029",
  bayern: "voraussichtlich Dienstag, 11. September 2029",
  berlin: "voraussichtlich Montag, 13. August 2029",
  brandenburg: "voraussichtlich Montag, 13. August 2029",
  bremen: "voraussichtlich Donnerstag, 30. August 2029",
  hamburg: "voraussichtlich Montag, 13. August 2029",
  hessen: "voraussichtlich Montag, 27. August 2029",
  "mecklenburg-vorpommern": "voraussichtlich Montag, 30. Juli 2029",
  niedersachsen: "voraussichtlich Donnerstag, 30. August 2029",
  "nordrhein-westfalen": "voraussichtlich Mittwoch, 15. August 2029",
  "rheinland-pfalz": "voraussichtlich Montag, 27. August 2029",
  saarland: "voraussichtlich Montag, 27. August 2029",
  sachsen: "voraussichtlich Montag, 3. September 2029",
  "sachsen-anhalt": "voraussichtlich Montag, 3. September 2029",
  "schleswig-holstein": "voraussichtlich Montag, 6. August 2029",
  thueringen: "voraussichtlich Montag, 3. September 2029",
};

function createFutureSchoolYearFacts(
  schoolYear: SchoolYear,
  yearLabel: string,
  stateName: string,
  summerHolidays: SummerHolidayFacts,
  firstSchoolDayLabel: string,
  options: {
    registration?: SchoolRegistrationFacts;
  } = {},
): StateSchoolYearFacts {
  return createProjectedSchoolYearFacts({
    schoolYear,
    summerHolidays,
    firstSchoolDayLabel,
    enrollmentLabel: "Einschulungstermin wird später bekanntgegeben",
    note: summerHolidays.end
      ? `Die Sommerferien in ${stateName} enden am ${summerHolidays.end}. ${firstSchoolDayLabel} ist der voraussichtliche erste Schultag im Schuljahr ${schoolYear}. Der konkrete Einschulungstermin wird ergänzt, sobald belastbare Angaben vorliegen.`
      : `Die Sommerferien ${yearLabel} sind bereits langfristig veröffentlicht. Der erste Schultag lässt sich daraus voraussichtlich einordnen. Der konkrete Einschulungstermin wird ergänzt, sobald belastbare Angaben vorliegen.`,
    sourceStatus: "voraussichtlich",
    lastVerified: "2026-07-06",
    registration: options.registration,
  });
}

export const stateFactSheets = {
  "baden-wuerttemberg": {
    slug: "baden-wuerttemberg",
    name: "Baden-Württemberg",
    url: "/einschulung-baden-wuerttemberg/",
    displayOrder: 1,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "06-30",
      cutoffLabel: "30. Juni",
      type: "optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Stichtagsflexibilisierung",
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Kinder, die nach dem Stichtag sechs Jahre alt werden, können über die Stichtagsflexibilisierung angemeldet werden.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: null,
        enrollmentLabel: "ab Montag, 14. September 2026",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 14. September 2026",
        note:
          "Der erste reguläre Schultag ist Montag, 14. September 2026. Den konkreten Einschulungstermin und den Ablauf der Einschulungsfeier legt in Baden-Württemberg die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: {
          start: "Donnerstag, 30. Juli 2026",
          end: "Samstag, 12. September 2026",
          label: "Donnerstag, 30. Juli – Samstag, 12. September",
        },
        registration: createRegistrationFacts({
          timingLabel: "Termin durch zuständige Grundschule",
          placeLabel: "zuständige Grundschule",
          note:
            "In Baden-Württemberg informiert die zuständige Grundschule über Anmeldung, Stichtagsflexibilisierung und konkrete Termine. Kinder nach dem Stichtag können durch Anmeldung schulpflichtig werden, sofern die gesetzlichen Voraussetzungen erfüllt sind.",
          sourceLabel: "Einschulungsstichtag",
          sourceUrl: "https://km.baden-wuerttemberg.de/de/schule/grundschule/einschulungsstichtag",
        }),
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        enrollment: null,
        enrollmentLabel: "ab Montag, 13. September 2027",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 13. September 2027",
        note:
          "Die Sommerferien in Baden-Württemberg enden am Samstag, 11. September 2027. Der erste reguläre Schultag ist Montag, 13. September 2027. Den konkreten Einschulungstermin für Erstklässlerinnen und Erstklässler legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2027["baden-wuerttemberg"],
        registration: createRegistrationFacts({
          timingLabel: "Termin durch zuständige Grundschule",
          placeLabel: "zuständige Grundschule",
          note:
            "Eltern erhalten in Baden-Württemberg die konkrete Information zur Schulanmeldung von der zuständigen Grundschule. Bei Kindern nach dem Stichtag ist die Anmeldung zugleich der zentrale Schritt zur Stichtagsflexibilisierung.",
          sourceLabel: "Einschulungsstichtag",
          sourceUrl: "https://km.baden-wuerttemberg.de/de/schule/grundschule/einschulungsstichtag",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        enrollment: null,
        enrollmentLabel: "ab Montag, 11. September 2028",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 11. September 2028",
        note:
          "Die Sommerferien in Baden-Württemberg enden am Samstag, 9. September 2028. Der erste reguläre Schultag ist Montag, 11. September 2028. Der Einschulungstermin wird schulintern organisiert und von der zuständigen Grundschule mitgeteilt.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2028["baden-wuerttemberg"],
        registration: createRegistrationFacts({
          timingLabel: "Termin durch zuständige Grundschule",
          placeLabel: "zuständige Grundschule",
          note:
            "Die Schulanmeldung und die Beratung zur Stichtagsflexibilisierung laufen über die zuständige Grundschule. Belastbare schulbezogene Termine werden örtlich mitgeteilt.",
          sourceLabel: "Einschulungsstichtag",
          sourceUrl: "https://km.baden-wuerttemberg.de/de/schule/grundschule/einschulungsstichtag",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        enrollment: null,
        enrollmentLabel: "ab Montag, 10. September 2029",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 10. September 2029",
        note:
          "Die Sommerferien in Baden-Württemberg enden am Samstag, 8. September 2029. Der erste reguläre Schultag ist Montag, 10. September 2029. Den konkreten Einschulungstermin und die Uhrzeit legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2029["baden-wuerttemberg"],
        registration: createRegistrationFacts({
          timingLabel: "Termin durch zuständige Grundschule",
          placeLabel: "zuständige Grundschule",
          note:
            "Die Anmeldung erfolgt bei der zuständigen Grundschule. Besonders bei Kindern nach dem Stichtag sollten Eltern frühzeitig klären, ob die Stichtagsflexibilisierung genutzt werden soll.",
          sourceLabel: "Einschulungsstichtag",
          sourceUrl: "https://km.baden-wuerttemberg.de/de/schule/grundschule/einschulungsstichtag",
        }),
      }),
    },
    sources: [
      {
        label: "Ministerium für Kultus Baden-Württemberg: Einschulungsstichtag",
        url: "https://km.baden-wuerttemberg.de/de/schule/grundschule/einschulungsstichtag",
        type: "ministerium",
      },
      {
        label: "Ministerium für Kultus Baden-Württemberg: Ferientermine",
        url: "https://km.baden-wuerttemberg.de/de/service/ferien",
        type: "ferien",
      },
      {
        label: "Ministerium für Kultus Baden-Württemberg: Schulanfang",
        url: "https://km.baden-wuerttemberg.de/de/schule/grundschule/schulanfang",
        type: "ministerium",
      },
    ],
  },
  bayern: {
    slug: "bayern",
    name: "Bayern",
    url: "/einschulung-bayern/",
    displayOrder: 2,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "09-30",
      cutoffLabel: "30. September",
      type: "corridor",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Einschulungskorridor",
      specialWindow: {
        from: "07-01",
        to: "09-30",
        label: "Einschulungskorridor",
      },
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Kinder, die zwischen dem 1. Juli und dem 30. September sechs Jahre alt werden, liegen im Einschulungskorridor.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "Mittwoch, 16. September 2026",
        enrollmentQualifier: null,
        firstSchoolDay: "Dienstag, 15. September 2026",
        note:
          "Der erste Schultag nach den Sommerferien ist Dienstag, 15. September 2026; Schulanfängerinnen und Schulanfänger starten am Mittwoch, 16. September 2026.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-05-17",
        summerHolidays: {
          start: "Montag, 3. August 2026",
          end: "Montag, 14. September 2026",
          label: "Montag, 3. August – Montag, 14. September",
        },
        registration: createRegistrationFacts({
          timingLabel: "März 2026",
          placeLabel: "zuständige Grundschule",
          note:
            "In Bayern findet die Schuleinschreibung für die 1. Klasse jeweils im März statt. Den genauen Termin legt die Schulleitung fest.",
          sourceLabel: "Schulanmeldungen",
          sourceUrl: "https://www.km.bayern.de/termine/schulanmeldungen",
        }),
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        enrollment: "Mittwoch, 15. September 2027",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Dienstag, 14. September 2027",
        note:
          "Die Sommerferien in Bayern enden am Montag, 13. September 2027. Der erste Schultag ist Dienstag, 14. September 2027. Schulanfängerinnen und Schulanfänger starten nach aktueller Einordnung am Mittwoch, 15. September 2027; den konkreten Ablauf legt die zuständige Grundschule fest.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2027.bayern,
        registration: createRegistrationFacts({
          timingLabel: "März 2027",
          placeLabel: "zuständige Grundschule",
          note:
            "In Bayern findet die Schuleinschreibung für die 1. Klasse jeweils im März statt. Den genauen Termin legt die Schulleitung fest.",
          sourceLabel: "Schulanmeldungen",
          sourceUrl: "https://www.km.bayern.de/termine/schulanmeldungen",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        enrollment: "Mittwoch, 13. September 2028",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Dienstag, 12. September 2028",
        note:
          "Die Sommerferien in Bayern enden am Montag, 11. September 2028. Der erste Schultag ist Dienstag, 12. September 2028. Schulanfängerinnen und Schulanfänger starten nach aktueller Einordnung am Mittwoch, 13. September 2028; den konkreten Ablauf legt die zuständige Grundschule fest.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2028.bayern,
        registration: createRegistrationFacts({
          timingLabel: "März 2028",
          placeLabel: "zuständige Grundschule",
          note:
            "In Bayern findet die Schuleinschreibung für die 1. Klasse jeweils im März statt. Für das Schuljahr 2028/2029 ist daher die Schuleinschreibung im März 2028 relevant; den genauen Termin legt die Schulleitung fest.",
          sourceLabel: "Schulanmeldungen",
          sourceUrl: "https://www.km.bayern.de/termine/schulanmeldungen",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        enrollment: "Mittwoch, 12. September 2029",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Dienstag, 11. September 2029",
        note:
          "Die Sommerferien in Bayern enden am Montag, 10. September 2029. Der erste Schultag ist Dienstag, 11. September 2029. Schulanfängerinnen und Schulanfänger starten nach aktueller Einordnung am Mittwoch, 12. September 2029; den konkreten Ablauf legt die zuständige Grundschule fest.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2029.bayern,
        registration: createRegistrationFacts({
          timingLabel: "März 2029",
          placeLabel: "zuständige Grundschule",
          note:
            "In Bayern findet die Schuleinschreibung für die 1. Klasse jeweils im März statt. Für das Schuljahr 2029/2030 ist daher die Schuleinschreibung im März 2029 relevant; den genauen Termin legt die Schulleitung fest.",
          sourceLabel: "Schulanmeldungen",
          sourceUrl: "https://www.km.bayern.de/termine/schulanmeldungen",
        }),
      }),
    },
    sources: [
      {
        label: "Bayerisches Kultusministerium: Einschulung und Schulwegsicherheit",
        url: "https://www.km.bayern.de/lernen/schularten/grundschule/einschulung-und-schulwegsicherheit",
        type: "ministerium",
      },
      {
        label: "Bayerisches Kultusministerium: Ferien und Feiertage",
        url: "https://www.km.bayern.de/termine/ferien-und-feiertage",
        type: "ferien",
      },
      {
        label: "Bayerisches Kultusministerium: Schulanmeldungen",
        url: "https://www.km.bayern.de/termine/schulanmeldungen",
        type: "ministerium",
      },
      {
        label: "BayernPortal: Grundschule, Anmeldung und Schulpflicht",
        url: "https://www.bayernportal.de/dokumente/leistung/13885875650",
        type: "ministerium",
      },
    ],
  },
  berlin: {
    slug: "berlin",
    name: "Berlin",
    url: "/einschulung-berlin/",
    displayOrder: 3,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "09-30",
      cutoffLabel: "30. September",
      type: "berlin_optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Kann-Kind auf Antrag",
      specialWindow: {
        from: "10-01",
        to: "03-31",
        label: "Kann-Kind-Regelung",
      },
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "In Berlin können Kinder im Zeitraum der Kann-Kind-Regelung auf Antrag vorzeitig eingeschult werden, wenn die Voraussetzungen erfüllt sind.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "Samstag, 29. August 2026",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 31. August 2026",
        note:
          "Der konkrete Ablauf der Einschulungsfeier wird von der zuständigen Grundschule festgelegt.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-05-17",
        summerHolidays: {
          start: "Donnerstag, 9. Juli 2026",
          end: "Samstag, 22. August 2026",
          label: "Donnerstag, 9. Juli – Samstag, 22. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "Anmeldezeitraum für diesen Jahrgang abgeschlossen",
          placeLabel: "zuständige Grundschule laut Bezirksschulamt",
          note:
            "Die Schulanmeldung erfolgt in Berlin an der zuständigen Grundschule. Die Berliner Senatsverwaltung veröffentlicht die Informationen zum Anmeldeverfahren zentral.",
          lastVerified: "2026-08-05",
          sourceLabel: "Schul-Anmeldung in Berlin",
          sourceUrl: "https://www.berlin.de/sen/bildung/schule/bildungswege/grundschule/anmeldung/",
        }),
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        enrollment: "Samstag, 21. August 2027",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 23. August 2027",
        note:
          "Die Berliner Senatsverwaltung nennt für das Schuljahr 2027/2028 die Einschulungsfeier am Samstag, 21. August 2027. Der reguläre Unterricht beginnt am Montag, 23. August 2027.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-05",
        summerHolidays: summerHolidayPeriods2027.berlin,
        registration: createRegistrationFacts({
          timingLabel: "5. bis 16. Oktober 2026",
          placeLabel: "zuständige Grundschule laut Bezirksschulamt",
          note:
            "Für das Schuljahr 2027/2028 nennt Berlin den Anmeldezeitraum 5. bis 16. Oktober 2026. Die Anmeldung erfolgt bei der zuständigen Grundschule, die vom Bezirksschulamt mitgeteilt wird.",
          lastVerified: "2026-08-05",
          sourceLabel: "Schul-Anmeldung in Berlin",
          sourceUrl: "https://www.berlin.de/sen/bildung/schule/bildungswege/grundschule/anmeldung/",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        summerHolidays: summerHolidayPeriods2028.berlin,
        enrollment: null,
        enrollmentLabel: "voraussichtlich Samstag, 19. August 2028",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 14. August 2028",
        note:
          "Die Sommerferien und der allgemeine erste Schultag sind durch die Berliner Ferienordnung offiziell bestätigt. Die Einschulungsfeier der Erstklässlerinnen und Erstklässler wird zentral noch nicht für diesen Jahrgang genannt; sie liegt in Berlin häufig schulabhängig am Samstag nach dem allgemeinen Schuljahresbeginn.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-05",
        registration: createRegistrationFacts({
          timingLabel: "Termin wird je Jahrgang veröffentlicht",
          placeLabel: "zuständige Grundschule laut Bezirksschulamt",
          note:
            "Die Schulanmeldung erfolgt in Berlin an der zuständigen Grundschule. Die Berliner Senatsverwaltung veröffentlicht die Informationen zum Anmeldeverfahren zentral.",
          sourceStatus: "voraussichtlich",
          lastVerified: "2026-08-05",
          sourceLabel: "Schul-Anmeldung in Berlin",
          sourceUrl: "https://www.berlin.de/sen/bildung/schule/bildungswege/grundschule/anmeldung/",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        summerHolidays: summerHolidayPeriods2029.berlin,
        enrollment: null,
        enrollmentLabel: "voraussichtlich Samstag, 18. August 2029",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 13. August 2029",
        note:
          "Die Sommerferien und der allgemeine erste Schultag sind durch die Berliner Ferienordnung offiziell bestätigt. Die Einschulungsfeier der Erstklässlerinnen und Erstklässler wird zentral noch nicht für diesen Jahrgang genannt; sie liegt in Berlin häufig schulabhängig am Samstag nach dem allgemeinen Schuljahresbeginn.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-05",
        registration: createRegistrationFacts({
          timingLabel: "Termin wird je Jahrgang veröffentlicht",
          placeLabel: "zuständige Grundschule laut Bezirksschulamt",
          note:
            "Die Schulanmeldung erfolgt in Berlin an der zuständigen Grundschule. Die Berliner Senatsverwaltung veröffentlicht die Informationen zum Anmeldeverfahren zentral.",
          sourceStatus: "voraussichtlich",
          lastVerified: "2026-08-05",
          sourceLabel: "Schul-Anmeldung in Berlin",
          sourceUrl: "https://www.berlin.de/sen/bildung/schule/bildungswege/grundschule/anmeldung/",
        }),
      }),
    },
    sources: [
      {
        label: "Berlin.de: Anmeldung zum Schulanfang",
        url: "https://www.berlin.de/sen/bildung/schule/bildungswege/grundschule/anmeldung/",
        type: "ministerium",
      },
      {
        label: "Berlin.de: Umkreissuche für Schulen in der Nähe",
        url: "https://www.bildung.berlin.de/Umkreissuche/",
        type: "schulportal",
      },
      {
        label: "Schulgesetz Berlin: Beginn und Dauer der allgemeinen Schulpflicht",
        url: "https://www.schulgesetz-berlin.de/berlin/schulgesetz/teil-iv-schulpflicht/sect-42-beginn-und-dauer-der-allgemeinen-schulpflicht.php",
        type: "gesetz",
      },
      {
        label: "Berlin.de: Ferientermine und Ferienordnung bis 2029/2030",
        url: "https://www.berlin.de/sen/bjf/service/kalender/ferien/termine/",
        type: "ferien",
      },
      {
        label: "KMK: Ferienregelung und Sommerferientermine",
        url: "https://www.kmk.org/service/ferienregelung.html",
        type: "ferien",
      },
    ],
  },
  brandenburg: {
    slug: "brandenburg",
    name: "Brandenburg",
    url: "/einschulung-brandenburg/",
    displayOrder: 4,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "09-30",
      cutoffLabel: "30. September",
      type: "brandenburg_optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Kann-Kind auf Antrag / Aufnahme im Ausnahmefall",
      specialWindow: {
        from: "10-01",
        to: "12-31",
        label: "Kann-Kind auf Antrag",
      },
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Stand August 2026: Brandenburg plant eine Verlegung des Stichtags auf den 30. Juni. Bis zur gesetzlichen Umsetzung gilt der 30. September.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "Samstag, 22. August 2026",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 24. August 2026",
        note: "Die Einschulungsfeiern finden in der Regel am Samstag vor dem ersten Schultag statt.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-05-17",
        summerHolidays: {
          start: "Donnerstag, 9. Juli 2026",
          end: "Samstag, 22. August 2026",
          label: "Donnerstag, 9. Juli – Samstag, 22. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "bis 27. Februar 2026",
          placeLabel: "örtlich zuständige Grundschule",
          note:
            "Für das Schuljahr 2026/2027 mussten schulpflichtige Kinder in Brandenburg bis zum 27. Februar 2026 an der zuständigen Grundschule angemeldet werden.",
          sourceLabel: "Anmeldung an Schulen",
          sourceUrl: "https://mbjs.brandenburg.de/bildung/weitere-themen/anmeldung-an-schulen.html",
        }),
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        enrollment: "Samstag, 14. August 2027",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 16. August 2027",
        note:
          "Die Sommerferien in Brandenburg enden am Samstag, 14. August 2027. Der erste Schultag ist Montag, 16. August 2027. Einschulungsveranstaltungen werden in Brandenburg in der Regel am Samstag vor dem ersten Schultag durchgeführt; daraus ergibt sich Samstag, 14. August 2027. Der konkrete Ablauf bleibt schulabhängig.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2027.brandenburg,
        registration: createRegistrationFacts({
          timingLabel: "1. Oktober 2026 bis 26. Februar 2027",
          placeLabel: "örtlich zuständige Grundschule; digitale Anmeldung im Schulportal möglich",
          note:
            "Der MBJS-Schuljahreskalender nennt für die Anmeldung an den Grundschulen zum Schuljahr 2027/2028 den Zeitraum 1. Oktober 2026 bis 26. Februar 2027. Zusätzlich bleibt die persönliche Vorstellung des Kindes in der Schule erforderlich.",
          sourceLabel: "Anmeldung an Schulen",
          sourceUrl: "https://mbjs.brandenburg.de/bildung/weitere-themen/anmeldung-an-schulen.html",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        enrollment: "Samstag, 12. August 2028",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 14. August 2028",
        note:
          "Die Sommerferien in Brandenburg enden am Samstag, 12. August 2028. Der erste Schultag ist Montag, 14. August 2028. Einschulungsveranstaltungen werden in Brandenburg in der Regel am Samstag vor dem ersten Schultag durchgeführt; daraus ergibt sich Samstag, 12. August 2028. Der konkrete Ablauf bleibt schulabhängig.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2028.brandenburg,
        registration: createRegistrationFacts({
          timingLabel: "in der Regel ab November 2027; regionale Fristen beachten",
          placeLabel: "örtlich zuständige Grundschule; digitale Anmeldung im Schulportal möglich",
          note:
            "In Brandenburg wird der Anmeldezeitraum regional vom Schulträger bekannt gemacht. Die digitale Anmeldung ist in der Regel ab November des Vorjahres möglich; die persönliche Vorstellung des Kindes in der Schule bleibt erforderlich.",
          sourceLabel: "Vor der Einschulung",
          sourceUrl: "https://mbjs.brandenburg.de/bildung/allgemeinbildende-schulen/grundschule/vor-der-einschulung.html",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        enrollment: "Samstag, 11. August 2029",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 13. August 2029",
        note:
          "Die Sommerferien in Brandenburg enden am Samstag, 11. August 2029. Der erste Schultag ist Montag, 13. August 2029. Einschulungsveranstaltungen werden in Brandenburg in der Regel am Samstag vor dem ersten Schultag durchgeführt; daraus ergibt sich Samstag, 11. August 2029. Der konkrete Ablauf bleibt schulabhängig.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2029.brandenburg,
        registration: createRegistrationFacts({
          timingLabel: "in der Regel ab November 2028; regionale Fristen beachten",
          placeLabel: "örtlich zuständige Grundschule; digitale Anmeldung im Schulportal möglich",
          note:
            "In Brandenburg wird der Anmeldezeitraum regional vom Schulträger bekannt gemacht. Die digitale Anmeldung ist in der Regel ab November des Vorjahres möglich; die persönliche Vorstellung des Kindes in der Schule bleibt erforderlich.",
          sourceLabel: "Vor der Einschulung",
          sourceUrl: "https://mbjs.brandenburg.de/bildung/allgemeinbildende-schulen/grundschule/vor-der-einschulung.html",
        }),
      }),
    },
    specialNote: {
      title: "Hinweis zur geplanten Stichtagsänderung",
      text:
        "Stand August 2026 plant Brandenburg eine Verlegung des Stichtags auf den 30. Juni. Bis zur gesetzlichen Umsetzung gilt weiterhin der 30. September.",
    },
    sources: [
      {
        label: "MBJS Brandenburg: Anmeldung an Schulen",
        url: "https://mbjs.brandenburg.de/bildung/weitere-themen/anmeldung-an-schulen.html",
        type: "ministerium",
      },
      {
        label: "MBJS Brandenburg: Vor der Einschulung",
        url: "https://mbjs.brandenburg.de/bildung/allgemeinbildende-schulen/grundschule/vor-der-einschulung.html",
        type: "ministerium",
      },
      {
        label: "MBJS Brandenburg Fachportal: Schuljahreskalender",
        url: "https://mbjs-fachportal.brandenburg.de/bildung/infos-fuer-schulen/schuljahreskalender.html",
        type: "ministerium",
      },
      {
        label: "Schulportal Brandenburg: Aufnahmeverfahren an Grundschulen",
        url: "https://schulportal.brandenburg.de/formulare-und-antraege/ue-1-verfahren",
        type: "ministerium",
      },
      {
        label: "Koalitionsvertrag Brandenburg 2024-2029",
        url: "https://www.brandenburg.de/media/bb1.a.3780.de/191024_Koalitionsvertrag_Endfassung.pdf",
        type: "ministerium",
      },
    ],
  },
  bremen: {
    slug: "bremen",
    name: "Bremen",
    url: "/einschulung-bremen/",
    displayOrder: 5,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "06-30",
      cutoffLabel: "30. Juni",
      type: "karenzzeit",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Karenzzeitkind / vorzeitige Einschulung auf Antrag",
      specialWindow: {
        from: "07-01",
        to: "09-30",
        label: "Karenzzeit",
      },
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Kinder im Zeitraum nach dem 30. Juni können in Bremen je nach Geburtsdatum als Karenzzeitkind oder auf Antrag eingeordnet werden.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "Samstag, 15. August 2026",
        enrollmentQualifier: null,
        firstSchoolDay: "Donnerstag, 13. August 2026",
        note:
          "Die Einschulungsfeier für Erstklässlerinnen und Erstklässler ist offiziell für Samstag, 15. August 2026 festgelegt.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-05-17",
        summerHolidays: {
          start: "Donnerstag, 2. Juli 2026",
          end: "Mittwoch, 12. August 2026",
          label: "Donnerstag, 2. Juli – Mittwoch, 12. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "3. bis 14. November 2025",
          placeLabel: "zuständige Grundschule",
          note:
            "Für das Schuljahr 2026/2027 nennt Bremen den Anmeldezeitraum 3. bis 14. November 2025. Eltern melden ihr Kind persönlich an der regional zuständigen Grundschule an; Kinder bis zum 30. September des Folgejahres erhalten eine Einschulungsbenachrichtigung.",
          lastVerified: "2026-08-06",
          sourceLabel: "Aufnahme an einer Grundschule anmelden",
          sourceUrl: "https://www.service.bremen.de/dienstleistungen/aufnahme-an-einer-grundschule-anmelden-185040",
        }),
      }),
      "2027/2028": createProjectedSchoolYearFacts({
        schoolYear: "2027/2028",
        summerHolidays: summerHolidayPeriods2027.bremen,
        firstSchoolDayLabel: "Donnerstag, 19. August 2027",
        enrollmentLabel: "voraussichtlich Samstag, 21. August 2027",
        note:
          "Die Sommerferien in Bremen enden offiziell am Mittwoch, 18. August 2027. Der erste Schultag ist Donnerstag, 19. August 2027. Die Einschulungsfeier für Erstklässlerinnen und Erstklässler liegt voraussichtlich am Samstag danach; der endgültige Ablauf bleibt schulabhängig.",
        lastVerified: "2026-08-06",
        sourceStatus: "offiziell bestätigt",
        registration: createRegistrationFacts({
          timingLabel: "nach den Herbstferien; Jahrgangstermin folgt",
          placeLabel: "zuständige Grundschule",
          note:
            "In Bremen findet die Anmeldung für die Grundschule nach den Herbstferien statt. Eltern erhalten eine Einschulungsbenachrichtigung und melden ihr Kind persönlich an der zuständigen Grundschule an. Den konkreten Jahrgangszeitraum veröffentlicht Bremen schuljahresbezogen.",
          sourceStatus: "offiziell bestätigt",
          lastVerified: "2026-08-06",
          sourceLabel: "Aufnahme an einer Grundschule anmelden",
          sourceUrl: "https://www.service.bremen.de/dienstleistungen/aufnahme-an-einer-grundschule-anmelden-185040",
        }),
      }),
      "2028/2029": createProjectedSchoolYearFacts({
        schoolYear: "2028/2029",
        summerHolidays: summerHolidayPeriods2028.bremen,
        firstSchoolDayLabel: "Donnerstag, 31. August 2028",
        enrollmentLabel: "voraussichtlich Samstag, 2. September 2028",
        note:
          "Die Sommerferien in Bremen enden offiziell am Mittwoch, 30. August 2028. Der erste Schultag ist Donnerstag, 31. August 2028. Die Einschulungsfeier wird schulbezogen organisiert; Samstag, 2. September 2028 bleibt eine vorsichtige Einordnung aus dem Schulstart.",
        lastVerified: "2026-08-06",
        sourceStatus: "offiziell bestätigt",
        registration: createRegistrationFacts({
          timingLabel: "nach den Herbstferien; Jahrgangstermin folgt",
          placeLabel: "zuständige Grundschule",
          note:
            "Die Anmeldung erfolgt in Bremen persönlich bei der zuständigen Grundschule. Den konkreten Anmeldezeitraum und die benötigten Unterlagen nennt Bremen je Jahrgang.",
          sourceStatus: "offiziell bestätigt",
          lastVerified: "2026-08-06",
          sourceLabel: "Aufnahme an einer Grundschule anmelden",
          sourceUrl: "https://www.service.bremen.de/dienstleistungen/aufnahme-an-einer-grundschule-anmelden-185040",
        }),
      }),
      "2029/2030": createProjectedSchoolYearFacts({
        schoolYear: "2029/2030",
        summerHolidays: summerHolidayPeriods2029.bremen,
        firstSchoolDayLabel: "Donnerstag, 30. August 2029",
        enrollmentLabel: "voraussichtlich Samstag, 1. September 2029",
        note:
          "Die Sommerferien in Bremen enden offiziell am Mittwoch, 29. August 2029. Der erste Schultag ist Donnerstag, 30. August 2029. Die Einschulungsfeier wird schulbezogen organisiert; Samstag, 1. September 2029 bleibt eine vorsichtige Einordnung aus dem Schulstart.",
        lastVerified: "2026-08-06",
        sourceStatus: "offiziell bestätigt",
        registration: createRegistrationFacts({
          timingLabel: "nach den Herbstferien; Jahrgangstermin folgt",
          placeLabel: "zuständige Grundschule",
          note:
            "Die Anmeldung erfolgt in Bremen persönlich bei der zuständigen Grundschule. Den konkreten Anmeldezeitraum und die benötigten Unterlagen nennt Bremen je Jahrgang.",
          sourceStatus: "offiziell bestätigt",
          lastVerified: "2026-08-06",
          sourceLabel: "Aufnahme an einer Grundschule anmelden",
          sourceUrl: "https://www.service.bremen.de/dienstleistungen/aufnahme-an-einer-grundschule-anmelden-185040",
        }),
      }),
    },
    sources: [
      {
        label: "Service Bremen: Aufnahme an einer Grundschule anmelden",
        url: "https://www.service.bremen.de/dienstleistungen/aufnahme-an-einer-grundschule-anmelden-185040",
        type: "ministerium",
      },
      {
        label: "Der Senator für Kinder und Bildung Bremen: Ferientermine",
        url: "https://www.bildung.bremen.de/ferientermine-3404",
        type: "ferien",
      },
      {
        label: "Transparenzportal Bremen: Bremisches Schulgesetz, § 53 Beginn der Schulpflicht",
        url: "https://www.transparenz.bremen.de/metainformationen/bremisches-schulgesetz-bremschulg-in-der-fassung-der-bekanntmachung-vom-28-juni-2005-270394?template=20_gp_ifg_meta_detail_d",
        type: "gesetz",
      },
      {
        label: "Service Bremen: Vorzeitige Aufnahme in die Grundschule beantragen",
        url: "https://www.service.bremen.de/dienstleistungen/vorzeitige-aufnahme-in-die-grundschule-beantragen-185044",
        type: "ministerium",
      },
    ],
  },
  hamburg: {
    slug: "hamburg",
    name: "Hamburg",
    url: "/einschulung-hamburg/",
    displayOrder: 6,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "06-30",
      cutoffLabel: "30. Juni",
      type: "optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Vorzeitige Einschulung auf Antrag möglich",
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Rechtlich formuliert Hamburg den Stichtag als vor dem 1. Juli: Kinder, die bis zum 30. Juni sechs Jahre alt werden, werden am 1. August desselben Kalenderjahres schulpflichtig. Jüngere Kinder können auf Antrag vorzeitig eingeschult werden.",
      ruleVersion: "2026-08",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: null,
        enrollmentLabel: "ab Donnerstag, 20. August 2026",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Donnerstag, 20. August 2026",
        note:
          "Die Sommerferien in Hamburg enden am Mittwoch, 19. August 2026. Der erste Schultag ist Donnerstag, 20. August 2026. Die Einschulung der ersten Klassen wird von der jeweiligen Grundschule bekanntgegeben.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: {
          start: "Donnerstag, 9. Juli 2026",
          end: "Mittwoch, 19. August 2026",
          label: "Donnerstag, 9. Juli – Mittwoch, 19. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "Frühjahr vor der Einschulung",
          placeLabel: "Wunschschule; Schulen finden über das Schulinfosystem Hamburg",
          note:
            "In Hamburg erfolgt die Anmeldung der Erstklässlerinnen und Erstklässler direkt bei der Wunschschule. Die Termine werden im November oder Dezember bekanntgegeben und in den Grundschulen ausgehängt. Das Schulinfosystem Hamburg hilft dabei, passende Schulen im Umfeld zu finden.",
          lastVerified: "2026-08-05",
          sourceLabel: "Grundschule in Hamburg anmelden",
          sourceUrl: "https://www.hamburg.de/service/info/111092521/",
        }),
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        enrollment: null,
        enrollmentLabel: "ab Donnerstag, 12. August 2027",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Donnerstag, 12. August 2027",
        summerHolidays: summerHolidayPeriods2027.hamburg,
        note:
          "Die Sommerferien in Hamburg enden am Mittwoch, 11. August 2027. Der erste Schultag ist Donnerstag, 12. August 2027. Die Einschulungstermine werden in Hamburg von den Schulen bekanntgegeben.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        registration: createRegistrationFacts({
          timingLabel: "4. Januar bis 22. Januar 2027",
          placeLabel: "Wunschschule; Schulen finden über das Schulinfosystem Hamburg",
          note:
            "Die Anmeldung für die erste Klasse im Schuljahr 2027/2028 ist vom 4. bis 22. Januar 2027 möglich. Eltern können auf dem Anmeldeformular bis zu drei Schulwünsche angeben.",
          lastVerified: "2026-12-13",
          sourceLabel: "Hamburger Schulbehörde: Anmeldung 2027/2028",
          sourceUrl: "https://www.hamburg.de/politik-und-verwaltung/behoerden/bsfb/veroeffentlichungen/pressemeldungen/schulwahl-fuer-2027-28-hamburger-schulen-starten-informations-und-anmelderunde-1241562",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        enrollment: null,
        enrollmentLabel: "ab Montag, 14. August 2028",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 14. August 2028",
        note:
          "Die Sommerferien in Hamburg enden am Freitag, 11. August 2028. Der erste Schultag ist Montag, 14. August 2028. Die Einschulung der ersten Klassen wird von der zuständigen Grundschule mitgeteilt.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2028.hamburg,
        registration: createRegistrationFacts({
          timingLabel: "Frühjahr 2028",
          placeLabel: "Wunschschule; Schulen finden über das Schulinfosystem Hamburg",
          note:
            "Die Anmeldung findet in Hamburg im Frühjahr vor der Einschulung direkt bei der Wunschschule statt. Die konkreten Termine werden im November oder Dezember bekanntgegeben; das Schulinfosystem Hamburg unterstützt bei der Suche nach passenden Schulen.",
          lastVerified: "2026-08-05",
          sourceLabel: "Grundschule in Hamburg anmelden",
          sourceUrl: "https://www.hamburg.de/service/info/111092521/",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        enrollment: null,
        enrollmentLabel: "ab Montag, 13. August 2029",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 13. August 2029",
        note:
          "Die Sommerferien in Hamburg enden am Freitag, 10. August 2029. Der erste Schultag ist Montag, 13. August 2029. Den Einschulungstermin und Ablauf legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2029.hamburg,
        registration: createRegistrationFacts({
          timingLabel: "Frühjahr 2029",
          placeLabel: "Wunschschule; Schulen finden über das Schulinfosystem Hamburg",
          note:
            "In Hamburg werden die Anmeldetermine für Erstklässlerinnen und Erstklässler im November oder Dezember bekanntgegeben. Die Anmeldung selbst erfolgt im Frühjahr direkt bei der Wunschschule; passende Schulen lassen sich im Schulinfosystem Hamburg finden.",
          lastVerified: "2026-08-05",
          sourceLabel: "Grundschule in Hamburg anmelden",
          sourceUrl: "https://www.hamburg.de/service/info/111092521/",
        }),
      }),
    },
    sources: [
      {
        label: "hamburg.de: Aufnahme an einer Grundschule",
        url: "https://www.hamburg.de/service/info/111092521/",
        type: "ministerium",
      },
      {
        label: "Geoportal Hamburg: Schulinfosystem",
        url: "https://geoportal-hamburg.de/schulinfosystem/?isinitopen=filter",
        type: "schulportal",
      },
      {
        label: "Schulinformationszentrum Hamburg: Einschulung",
        url: "https://www.hamburg.de/service/info/11330100/",
        type: "ministerium",
      },
      {
        label: "hamburg.de: Schulferien und Feiertage in Hamburg",
        url: "https://www.hamburg.de/leben-in-hamburg/ferien-feiertage-termine-378818",
        type: "ferien",
      },
      {
        label: "Hamburg Welcome Center: Einschulung und Schulpflicht",
        url: "https://welcome.hamburg.de/leben-in-hamburg/kinder-und-familie/schulpflicht-417398",
        type: "ministerium",
      },
    ],
  },
  hessen: {
    slug: "hessen",
    name: "Hessen",
    url: "/einschulung-hessen/",
    displayOrder: 7,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "07-01",
      cutoffLabel: "1. Juli",
      type: "optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Kann-Kind auf Antrag",
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Für Kinder in Hessen, die bis einschließlich 1. Juli geboren sind und damit bis zum 30. Juni das sechste Lebensjahr vollenden, beginnt am 1. August die Schulpflicht. Jüngere Kinder können auf Antrag vorzeitig eingeschult werden.",
      ruleVersion: "2026-06",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "Dienstag, 11. August 2026",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 10. August 2026",
        note:
          "Die Einschulung liegt meist am Dienstag nach dem ersten Schultag; den genauen Termin legt die zuständige Grundschule fest.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-05",
        summerHolidays: {
          start: "Montag, 29. Juni 2026",
          end: "Freitag, 7. August 2026",
          label: "Montag, 29. Juni – Freitag, 7. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "März/April im Jahr vor der Einschulung",
          placeLabel: "zuständige Grundschule im Wohnbezirk",
          note:
            "Die zuständige Grundschule informiert die Eltern schriftlich und lädt zur verpflichtenden Anmeldung ein. Dabei können auch die deutschen Sprachkenntnisse festgestellt werden.",
          lastVerified: "2026-08-05",
          sourceLabel: "Schulanmeldung Hessen",
          sourceUrl: "https://kultus.hessen.de/schulsystem/schulformen-und-bildungsgaenge/grundschule/grundschule",
        }),
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        summerHolidays: summerHolidayPeriods2027.hessen,
        enrollment: null,
        enrollmentLabel: "voraussichtlich Dienstag, 10. August 2027",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 9. August 2027",
        note:
          "Die hessischen Ferientermine und der allgemeine erste Schultag sind offiziell bestätigt. Die Einschulung der Erstklässlerinnen und Erstklässler liegt in Hessen meist am Dienstag nach dem ersten Schultag; den konkreten Ablauf legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-05",
        registration: createRegistrationFacts({
          timingLabel: "März/April im Jahr vor der Einschulung",
          placeLabel: "zuständige Grundschule im Wohnbezirk",
          note:
            "Die zuständige Grundschule informiert die Eltern schriftlich und lädt zur verpflichtenden Anmeldung ein. Dabei können auch die deutschen Sprachkenntnisse festgestellt werden.",
          sourceStatus: "offiziell bestätigt",
          lastVerified: "2026-08-05",
          sourceLabel: "Schulanmeldung Hessen",
          sourceUrl: "https://kultus.hessen.de/schulsystem/schulformen-und-bildungsgaenge/grundschule/grundschule",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        summerHolidays: summerHolidayPeriods2028.hessen,
        enrollment: null,
        enrollmentLabel: "voraussichtlich Dienstag, 15. August 2028",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 14. August 2028",
        note:
          "Die hessischen Ferientermine und der allgemeine erste Schultag sind offiziell bestätigt. Die Einschulung der Erstklässlerinnen und Erstklässler liegt in Hessen meist am Dienstag nach dem ersten Schultag; den konkreten Ablauf legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-05",
        registration: createRegistrationFacts({
          timingLabel: "März/April im Jahr vor der Einschulung",
          placeLabel: "zuständige Grundschule im Wohnbezirk",
          note:
            "Die zuständige Grundschule informiert die Eltern schriftlich und lädt zur verpflichtenden Anmeldung ein. Dabei können auch die deutschen Sprachkenntnisse festgestellt werden.",
          lastVerified: "2026-08-05",
          sourceLabel: "Schulanmeldung Hessen",
          sourceUrl: "https://kultus.hessen.de/schulsystem/schulformen-und-bildungsgaenge/grundschule/grundschule",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        summerHolidays: summerHolidayPeriods2029.hessen,
        enrollment: null,
        enrollmentLabel: "voraussichtlich Dienstag, 28. August 2029",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 27. August 2029",
        note:
          "Die hessischen Ferientermine und der allgemeine erste Schultag sind offiziell bestätigt. Die Einschulung der Erstklässlerinnen und Erstklässler liegt in Hessen meist am Dienstag nach dem ersten Schultag; den konkreten Ablauf legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-05",
        registration: createRegistrationFacts({
          timingLabel: "März/April im Jahr vor der Einschulung",
          placeLabel: "zuständige Grundschule im Wohnbezirk",
          note:
            "Die zuständige Grundschule informiert die Eltern schriftlich und lädt zur verpflichtenden Anmeldung ein. Dabei können auch die deutschen Sprachkenntnisse festgestellt werden.",
          lastVerified: "2026-08-05",
          sourceLabel: "Schulanmeldung Hessen",
          sourceUrl: "https://kultus.hessen.de/schulsystem/schulformen-und-bildungsgaenge/grundschule/grundschule",
        }),
      }),
    },
    sources: [
      {
        label: "Hessisches Kultusministerium: Einschulung und Grundschule",
        url: "https://kultus.hessen.de/schulsystem/schulformen-und-bildungsgaenge/grundschule/grundschule",
        type: "ministerium",
      },
      {
        label: "Hessisches Kultusministerium: Ferientermine",
        url: "https://kultus.hessen.de/schulsystem/ferien/ferientermine",
        type: "ferien",
      },
      {
        label: "Hessisches Kultusministerium: verbindliche Ferientermine bis 2029/2030",
        url: "https://kultus.hessen.de/presse/pressearchiv/neue-ferientermine-bis-zum-jahr-2030",
        type: "ferien",
      },
      {
        label: "Verwaltungsportal Hessen: Grundschule",
        url: "https://verwaltungsportal.hessen.de/leistung?leistung_id=L100001_8968918",
        type: "ministerium",
      },
      {
        label: "Staatliche Schulämter Hessen: Schulamtsbezirke und Schulangebot",
        url: "https://schulaemter.hessen.de/schulbesuch/schulangebot",
        type: "schulportal",
      },
      {
        label: "Staatliche Schulämter Hessen: Antrag auf Gestattung Grundschule",
        url: "https://schulaemter.hessen.de/schulbesuch/schulbezirke/antrag-auf-gestattung-grundschule",
        type: "schulportal",
      },
      {
        label: "Hessisches Schulgesetz: § 58 Beginn der Vollzeitschulpflicht",
        url: "https://www.rv.hessenrecht.hessen.de/bshe/document/jlr-SchulGHE2022pP58",
        type: "gesetz",
      },
    ],
  },
  "mecklenburg-vorpommern": {
    slug: "mecklenburg-vorpommern",
    name: "Mecklenburg-Vorpommern",
    url: "/einschulung-mecklenburg-vorpommern/",
    displayOrder: 8,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "06-30",
      cutoffLabel: "30. Juni",
      type: "optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Kann-Kind auf Antrag",
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Kinder, die bis zum 30. Juni eines Jahres sechs Jahre alt werden, werden mit dem 1. August desselben Jahres schulpflichtig. Jüngere Kinder können auf Antrag aufgenommen werden, wenn sie körperlich, geistig und verhaltensmäßig hinreichend entwickelt sind.",
      ruleVersion: "2026-08",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: null,
        enrollmentLabel: "ab Samstag, 22. August 2026",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 24. August 2026",
        note:
          "Die Sommerferien in Mecklenburg-Vorpommern enden am Samstag, 22. August 2026. Die Einschulungsfeier findet entweder am letzten Samstag der Sommerferien oder am Ende der ersten Schulwoche statt; die Schulkonferenz legt den konkreten Termin fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        summerHolidays: {
          start: "Montag, 13. Juli 2026",
          end: "Samstag, 22. August 2026",
          label: "Montag, 13. Juli – Samstag, 22. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "bis 31. Oktober 2025",
          placeLabel: "örtlich zuständige Grundschule in staatlicher Trägerschaft",
          note:
            "In Mecklenburg-Vorpommern muss die Anmeldung bis zum 31. Oktober des Jahres vor Beginn der Schulpflicht erfolgen. Auch bei gewünschter freier Schule ist parallel die Anmeldung an der örtlich zuständigen staatlichen Grundschule erforderlich.",
          lastVerified: "2026-08-06",
          sourceLabel: "Einschulung Mecklenburg-Vorpommern",
          sourceUrl: "https://www.bildung-mv.de/schule/schularten/grundschule/einschulung/",
        }),
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        enrollment: null,
        enrollmentLabel: "ab Samstag, 14. August 2027",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 16. August 2027",
        note:
          "Die Sommerferien in Mecklenburg-Vorpommern enden am Samstag, 14. August 2027. Der erste reguläre Schultag ist Montag, 16. August 2027. Die Einschulungsfeier findet entweder am letzten Samstag der Sommerferien oder am Ende der ersten Schulwoche statt; die Schulkonferenz legt den konkreten Termin fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        summerHolidays: summerHolidayPeriods2027["mecklenburg-vorpommern"],
        registration: createRegistrationFacts({
          timingLabel: "bis 31. Oktober 2026",
          placeLabel: "örtlich zuständige Grundschule in staatlicher Trägerschaft",
          note:
            "In Mecklenburg-Vorpommern muss die Anmeldung bis zum 31. Oktober des Jahres vor Beginn der Schulpflicht erfolgen. Auch bei gewünschter freier Schule ist parallel die Anmeldung an der örtlich zuständigen staatlichen Grundschule erforderlich.",
          lastVerified: "2026-08-06",
          sourceLabel: "Einschulung Mecklenburg-Vorpommern",
          sourceUrl: "https://www.bildung-mv.de/schule/schularten/grundschule/einschulung/",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        enrollment: null,
        enrollmentLabel: "ab Samstag, 5. August 2028",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 7. August 2028",
        note:
          "Die Sommerferien in Mecklenburg-Vorpommern enden am Samstag, 5. August 2028. Der erste reguläre Schultag ist Montag, 7. August 2028. Die Einschulungsfeier findet entweder am letzten Samstag der Sommerferien oder am Ende der ersten Schulwoche statt; die Schulkonferenz legt den konkreten Termin fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        summerHolidays: summerHolidayPeriods2028["mecklenburg-vorpommern"],
        registration: createRegistrationFacts({
          timingLabel: "bis 31. Oktober 2027",
          placeLabel: "örtlich zuständige Grundschule in staatlicher Trägerschaft",
          note:
            "In Mecklenburg-Vorpommern muss die Anmeldung bis zum 31. Oktober des Jahres vor Beginn der Schulpflicht erfolgen. Auch bei gewünschter freier Schule ist parallel die Anmeldung an der örtlich zuständigen staatlichen Grundschule erforderlich.",
          lastVerified: "2026-08-06",
          sourceLabel: "Einschulung Mecklenburg-Vorpommern",
          sourceUrl: "https://www.bildung-mv.de/schule/schularten/grundschule/einschulung/",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        enrollment: null,
        enrollmentLabel: "ab Samstag, 28. Juli 2029",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 30. Juli 2029",
        note:
          "Die Sommerferien in Mecklenburg-Vorpommern enden am Samstag, 28. Juli 2029. Der erste reguläre Schultag ist Montag, 30. Juli 2029. Die Einschulungsfeier findet entweder am letzten Samstag der Sommerferien oder am Ende der ersten Schulwoche statt; die Schulkonferenz legt den konkreten Termin fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        summerHolidays: summerHolidayPeriods2029["mecklenburg-vorpommern"],
        registration: createRegistrationFacts({
          timingLabel: "bis 31. Oktober 2028",
          placeLabel: "örtlich zuständige Grundschule in staatlicher Trägerschaft",
          note:
            "In Mecklenburg-Vorpommern muss die Anmeldung bis zum 31. Oktober des Jahres vor Beginn der Schulpflicht erfolgen. Auch bei gewünschter freier Schule ist parallel die Anmeldung an der örtlich zuständigen staatlichen Grundschule erforderlich.",
          lastVerified: "2026-08-06",
          sourceLabel: "Einschulung Mecklenburg-Vorpommern",
          sourceUrl: "https://www.bildung-mv.de/schule/schularten/grundschule/einschulung/",
        }),
      }),
    },
    sources: [
      {
        label: "Bildungsserver Mecklenburg-Vorpommern: Einschulung",
        url: "https://www.bildung-mv.de/schule/schularten/grundschule/einschulung/",
        type: "ministerium",
      },
      {
        label: "Regierungsportal Mecklenburg-Vorpommern: Mein Kind kommt in die Schule",
        url: "https://www.regierung-mv.de/Landesregierung/bm/Kindertagesfoerderung/Uebergang-in-die-Schule/Von-der-Kita-in-die-Schule/",
        type: "ministerium",
      },
      {
        label: "Regierungsportal Mecklenburg-Vorpommern: Einschulung",
        url: "https://www.regierung-mv.de/Landesregierung/bm/Schule/Unterricht/Einschulung/",
        type: "ministerium",
      },
      {
        label: "Regierungsportal Mecklenburg-Vorpommern: Ferientermine",
        url: "https://www.regierung-mv.de/Landesregierung/bm/Schule/Schulorganisation/Ferientermine/",
        type: "ferien",
      },
      {
        label: "Landesrecht Mecklenburg-Vorpommern: § 43 Beginn der Schulpflicht",
        url: "https://www.landesrecht-mv.de/bsmv/document/jlr-SchulGMV2010V15P43",
        type: "gesetz",
      },
      {
        label: "LAIV Mecklenburg-Vorpommern: Schulstandorte und Schulortsuche",
        url: "https://www.laiv-mv.de/Statistik/Zahlen-und-Fakten/Gesellschaft-%26-Staat/Bildung-und-Kultur/Atlanten/",
        type: "schulportal",
      },
      {
        label: "Regierungsportal Mecklenburg-Vorpommern: Staatliche Schulämter",
        url: "https://www.regierung-mv.de/Landesregierung/bm/Ministerium/Beh%C3%B6rden-%26-Institutionen/Staatliche-Schul%C3%A4mter",
        type: "schulportal",
      },
    ],
  },
  niedersachsen: {
    slug: "niedersachsen",
    name: "Niedersachsen",
    url: "/einschulung-niedersachsen/",
    displayOrder: 9,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "09-30",
      cutoffLabel: "30. September",
      type: "flexible_window",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Flexibler Einschulungszeitraum",
      specialWindow: {
        from: "07-01",
        to: "09-30",
        label: "Flexibler Einschulungszeitraum",
      },
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Kinder, die zwischen dem 1. Juli und dem 30. September sechs Jahre alt werden, können den Schulbesuch um ein Jahr hinausschieben. Der 1.-Oktober-Sonderfall ist rechtlich gesondert zu beachten.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "Samstag, 15. August 2026",
        enrollmentQualifier: null,
        firstSchoolDay: "Donnerstag, 13. August 2026",
        note:
          "Kinder, die zwischen dem 1. Juli und 30. September sechs Jahre alt werden, können den Schulbesuch um ein Jahr hinausschieben; der 1.-Oktober-Sonderfall ist rechtlich gesondert zu beachten.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-05-17",
        summerHolidays: {
          start: "Donnerstag, 2. Juli 2026",
          end: "Mittwoch, 12. August 2026",
          label: "Donnerstag, 2. Juli – Mittwoch, 12. August",
        },
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        enrollment: "Samstag, 21. August 2027",
        enrollmentQualifier: null,
        firstSchoolDay: "Donnerstag, 19. August 2027",
        note:
          "Die Sommerferien in Niedersachsen enden am Mittwoch, 18. August 2027. Der erste Schultag nach den Sommerferien ist Donnerstag, 19. August 2027. Die Einschulung der Erstklässlerinnen und Erstklässler ist offiziell für Samstag, 21. August 2027 genannt.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-03",
        summerHolidays: summerHolidayPeriods2027.niedersachsen,
        registration: createRegistrationFacts({
          timingLabel: "etwa 15 Monate vor der Einschulung",
          placeLabel: "zuständige Grundschule; Termin durch Schulträger oder Schule",
          note:
            "In Niedersachsen werden Eltern etwa 15 Monate vor der Einschulung zur Anmeldung in die zuständige Grundschule eingeladen. Den genauen Termin teilt der Schulträger oder die Grundschule mit.",
          sourceLabel: "Vor der Einschulung",
          sourceUrl: "https://www.mk.niedersachsen.de/startseite/schule/unsere_schulen/allgemein_bildende_schulen/grundschule/vor_der_einschulung/vor-der-schule-149343.html",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        enrollment: "Samstag, 2. September 2028",
        enrollmentQualifier: null,
        firstSchoolDay: "Donnerstag, 31. August 2028",
        note:
          "Die Sommerferien in Niedersachsen enden am Mittwoch, 30. August 2028. Der erste Schultag nach den Sommerferien ist Donnerstag, 31. August 2028. Die Einschulung der Erstklässlerinnen und Erstklässler ist offiziell für Samstag, 2. September 2028 genannt.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-03",
        summerHolidays: summerHolidayPeriods2028.niedersachsen,
        registration: createRegistrationFacts({
          timingLabel: "etwa 15 Monate vor der Einschulung",
          placeLabel: "zuständige Grundschule; Termin durch Schulträger oder Schule",
          note:
            "In Niedersachsen werden Eltern etwa 15 Monate vor der Einschulung zur Anmeldung in die zuständige Grundschule eingeladen. Den genauen Termin teilt der Schulträger oder die Grundschule mit.",
          sourceLabel: "Vor der Einschulung",
          sourceUrl: "https://www.mk.niedersachsen.de/startseite/schule/unsere_schulen/allgemein_bildende_schulen/grundschule/vor_der_einschulung/vor-der-schule-149343.html",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        enrollment: "Samstag, 1. September 2029",
        enrollmentQualifier: null,
        firstSchoolDay: "Donnerstag, 30. August 2029",
        note:
          "Die Sommerferien in Niedersachsen enden am Mittwoch, 29. August 2029. Der erste Schultag nach den Sommerferien ist Donnerstag, 30. August 2029. Die Einschulung der Erstklässlerinnen und Erstklässler ist offiziell für Samstag, 1. September 2029 genannt.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-03",
        summerHolidays: summerHolidayPeriods2029.niedersachsen,
        registration: createRegistrationFacts({
          timingLabel: "etwa 15 Monate vor der Einschulung",
          placeLabel: "zuständige Grundschule; Termin durch Schulträger oder Schule",
          note:
            "In Niedersachsen werden Eltern etwa 15 Monate vor der Einschulung zur Anmeldung in die zuständige Grundschule eingeladen. Den genauen Termin teilt der Schulträger oder die Grundschule mit.",
          sourceLabel: "Vor der Einschulung",
          sourceUrl: "https://www.mk.niedersachsen.de/startseite/schule/unsere_schulen/allgemein_bildende_schulen/grundschule/vor_der_einschulung/vor-der-schule-149343.html",
        }),
      }),
    },
    sources: [
      {
        label: "Niedersächsische Ferienordnung 2024/2025 bis 2029/2030",
        url: "https://voris.wolterskluwer-online.de/browse/document/64f127ad-df93-37fc-bc33-1607363a4202",
        type: "ferien",
      },
      {
        label: "Niedersächsisches Kultusministerium: Vor der Einschulung",
        url: "https://www.mk.niedersachsen.de/startseite/schule/unsere_schulen/allgemein_bildende_schulen/grundschule/vor_der_einschulung/vor-der-schule-149343.html",
        type: "ministerium",
      },
    ],
  },
  "nordrhein-westfalen": {
    slug: "nordrhein-westfalen",
    name: "Nordrhein-Westfalen",
    url: "/einschulung-nordrhein-westfalen/",
    displayOrder: 10,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "09-30",
      cutoffLabel: "30. September",
      type: "optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Kann-Kind auf Antrag",
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Kinder nach dem Stichtag können auf Antrag vorzeitig eingeschult werden; die Entscheidung trifft die Schulleitung.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "2.–3. September 2026",
        enrollmentLabel: "spätestens Donnerstag, 3. September 2026",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Mittwoch, 2. September 2026",
        note:
          "Die Einschulung findet in der Regel spätestens am zweiten Schultag nach den Sommerferien statt; der konkrete Termin ist schulabhängig.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-05-17",
        summerHolidays: {
          start: "Montag, 20. Juli 2026",
          end: "Dienstag, 1. September 2026",
          label: "Montag, 20. Juli – Dienstag, 1. September",
        },
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        enrollment: "spätestens Donnerstag, 2. September 2027",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Mittwoch, 1. September 2027",
        note:
          "Die Sommerferien in Nordrhein-Westfalen enden am Dienstag, 31. August 2027. Der erste Schultag nach den Sommerferien ist Mittwoch, 1. September 2027. Die Einschulung findet in Nordrhein-Westfalen spätestens am zweiten Schultag nach den Sommerferien statt; der konkrete Termin und Ablauf sind schulabhängig.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-03",
        summerHolidays: summerHolidayPeriods2027["nordrhein-westfalen"],
        registration: createRegistrationFacts({
          timingLabel: "bis 15. November 2026",
          placeLabel: "Grundschule; genaue Hinweise durch Kommune oder Schule",
          note:
            "In Nordrhein-Westfalen müssen Kinder, die im folgenden Jahr schulpflichtig werden, bis zum 15. November angemeldet sein. Die konkreten Anmeldewege und Termine werden örtlich mitgeteilt.",
          sourceLabel: "Anmeldung zur Grundschule",
          sourceUrl: "https://www.schulministerium.nrw/anmeldung-zur-grundschule",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        enrollment: "spätestens Donnerstag, 24. August 2028",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Mittwoch, 23. August 2028",
        note:
          "Die Sommerferien in Nordrhein-Westfalen enden am Dienstag, 22. August 2028. Der erste Schultag nach den Sommerferien ist Mittwoch, 23. August 2028. Die Einschulung findet in Nordrhein-Westfalen spätestens am zweiten Schultag nach den Sommerferien statt; der konkrete Termin und Ablauf sind schulabhängig.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-03",
        summerHolidays: summerHolidayPeriods2028["nordrhein-westfalen"],
        registration: createRegistrationFacts({
          timingLabel: "bis 15. November 2027",
          placeLabel: "Grundschule; genaue Hinweise durch Kommune oder Schule",
          note:
            "In Nordrhein-Westfalen müssen Kinder, die im folgenden Jahr schulpflichtig werden, bis zum 15. November angemeldet sein. Für das Schuljahr 2028/2029 ergibt sich daraus die Anmeldung bis 15. November 2027.",
          sourceLabel: "Anmeldung zur Grundschule",
          sourceUrl: "https://www.schulministerium.nrw/anmeldung-zur-grundschule",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        enrollment: "spätestens Donnerstag, 16. August 2029",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Mittwoch, 15. August 2029",
        note:
          "Die Sommerferien in Nordrhein-Westfalen enden am Dienstag, 14. August 2029. Der erste Schultag nach den Sommerferien ist Mittwoch, 15. August 2029. Die Einschulung findet in Nordrhein-Westfalen spätestens am zweiten Schultag nach den Sommerferien statt; der konkrete Termin und Ablauf sind schulabhängig.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-03",
        summerHolidays: summerHolidayPeriods2029["nordrhein-westfalen"],
        registration: createRegistrationFacts({
          timingLabel: "bis 15. November 2028",
          placeLabel: "Grundschule; genaue Hinweise durch Kommune oder Schule",
          note:
            "In Nordrhein-Westfalen müssen Kinder, die im folgenden Jahr schulpflichtig werden, bis zum 15. November angemeldet sein. Für das Schuljahr 2029/2030 ergibt sich daraus die Anmeldung bis 15. November 2028.",
          sourceLabel: "Anmeldung zur Grundschule",
          sourceUrl: "https://www.schulministerium.nrw/anmeldung-zur-grundschule",
        }),
      }),
    },
    sources: [
      {
        label: "Ministerium für Schule und Bildung NRW: Wann wird mein Kind schulpflichtig?",
        url: "https://www.schulministerium.nrw/wann-wird-mein-kind-schulpflichtig",
        type: "ministerium",
      },
      {
        label: "BASS NRW: Ferienordnung für die Schuljahre 2026/2027 bis 2029/2030",
        url: "https://bass.schule.nrw/Stichwort/Ebene5?Ebene1=B&Ebene2=BE&Ebene3=Bewegliche+Ferientage&Ebene4=Ferienordnung+NRW",
        type: "ferien",
      },
      {
        label: "Ministerium für Schule und Bildung NRW: Anmeldung zur Grundschule",
        url: "https://www.schulministerium.nrw/anmeldung-zur-grundschule",
        type: "ministerium",
      },
    ],
  },
  "rheinland-pfalz": {
    slug: "rheinland-pfalz",
    name: "Rheinland-Pfalz",
    url: "/einschulung-rheinland-pfalz/",
    displayOrder: 11,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "08-31",
      cutoffLabel: "31. August",
      type: "optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Kann-Kind auf Antrag",
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Kinder, die bis zum 31. August sechs Jahre alt werden, sind schulpflichtig. Jüngere Kinder können auf Antrag aufgenommen werden, wenn ihre Entwicklung eine erfolgreiche Teilnahme erwarten lässt.",
      ruleVersion: "2026-08",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "Montag, 10. August 2026",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 10. August 2026",
        note:
          "Die Sommerferien und der erste reguläre Schultag sind offiziell bestätigt. Den konkreten Termin und Ablauf der Einschulung legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        summerHolidays: {
          start: "Montag, 29. Juni 2026",
          end: "Freitag, 7. August 2026",
          label: "Montag, 29. Juni – Freitag, 7. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "Februar 2025 für schulpflichtige Kinder; zweite Februarhälfte 2026 für Kann-Kinder",
          placeLabel: "zuständige Grundschule im Schulbezirk",
          note:
            "Schulpflichtig werdende Kinder werden im Kalenderjahr vor der Einschulung im Februar an der zuständigen Grundschule angemeldet. Die Aufforderung kommt vom Schulträger; die Schule nennt den genauen Termin.",
          lastVerified: "2026-08-06",
          sourceLabel: "Schulanmeldung Rheinland-Pfalz",
          sourceUrl: "https://service.rlp.de/detail?areaId=37780&pstId=8965528&ouId=&infotype=0",
        }),
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        summerHolidays: summerHolidayPeriods2027["rheinland-pfalz"],
        enrollment: null,
        enrollmentLabel: "ab Montag, 9. August 2027",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 9. August 2027",
        note:
          "Die Sommerferien und der erste reguläre Schultag sind offiziell bestätigt. Den konkreten Termin und Ablauf der Einschulung legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        registration: createRegistrationFacts({
          timingLabel: "Februar 2026 für schulpflichtige Kinder; Februar 2027 für Kann-Kinder",
          placeLabel: "zuständige Grundschule im Schulbezirk",
          note:
            "Schulpflichtig werdende Kinder werden im Kalenderjahr vor der Einschulung im Februar an der zuständigen Grundschule angemeldet. Die Aufforderung kommt vom Schulträger; Kann-Kinder werden in der zweiten Februarhälfte vor Schuljahresbeginn angemeldet.",
          lastVerified: "2026-08-06",
          sourceLabel: "Schulanmeldung Rheinland-Pfalz",
          sourceUrl: "https://service.rlp.de/detail?areaId=37780&pstId=8965528&ouId=&infotype=0",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        summerHolidays: summerHolidayPeriods2028["rheinland-pfalz"],
        enrollment: null,
        enrollmentLabel: "ab Montag, 14. August 2028",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 14. August 2028",
        note:
          "Die Sommerferien und der erste reguläre Schultag sind offiziell bestätigt. Den konkreten Termin und Ablauf der Einschulung legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        registration: createRegistrationFacts({
          timingLabel: "Februar 2027 für schulpflichtige Kinder; Februar 2028 für Kann-Kinder",
          placeLabel: "zuständige Grundschule im Schulbezirk",
          note:
            "Schulpflichtig werdende Kinder werden im Kalenderjahr vor der Einschulung im Februar an der zuständigen Grundschule angemeldet. Die Aufforderung kommt vom Schulträger; Kann-Kinder werden in der zweiten Februarhälfte vor Schuljahresbeginn angemeldet.",
          lastVerified: "2026-08-06",
          sourceLabel: "Schulanmeldung Rheinland-Pfalz",
          sourceUrl: "https://service.rlp.de/detail?areaId=37780&pstId=8965528&ouId=&infotype=0",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        summerHolidays: summerHolidayPeriods2029["rheinland-pfalz"],
        enrollment: null,
        enrollmentLabel: "ab Montag, 27. August 2029",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 27. August 2029",
        note:
          "Die Sommerferien und der erste reguläre Schultag sind offiziell bestätigt. Den konkreten Termin und Ablauf der Einschulung legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        registration: createRegistrationFacts({
          timingLabel: "Februar 2028 für schulpflichtige Kinder; Februar 2029 für Kann-Kinder",
          placeLabel: "zuständige Grundschule im Schulbezirk",
          note:
            "Schulpflichtig werdende Kinder werden im Kalenderjahr vor der Einschulung im Februar an der zuständigen Grundschule angemeldet. Die Aufforderung kommt vom Schulträger; Kann-Kinder werden in der zweiten Februarhälfte vor Schuljahresbeginn angemeldet.",
          lastVerified: "2026-08-06",
          sourceLabel: "Schulanmeldung Rheinland-Pfalz",
          sourceUrl: "https://service.rlp.de/detail?areaId=37780&pstId=8965528&ouId=&infotype=0",
        }),
      }),
    },
    sources: [
      {
        label: "Ministerium für Bildung Rheinland-Pfalz: Grundschule",
        url: "https://bm.rlp.de/schule/bildungswege/grundschule",
        type: "ministerium",
      },
      {
        label: "Ministerium für Bildung Rheinland-Pfalz: Ferientermine",
        url: "https://bm.rlp.de/service/ferientermine/seite",
        type: "ferien",
      },
      {
        label: "Bildungsserver Rheinland-Pfalz: Übergang vom Kindergarten zur Grundschule",
        url: "https://bildung.rlp.de/grundschule/uebergaenge",
        type: "schulportal",
      },
      {
        label: "Bildungsserver Rheinland-Pfalz: Ablauf der Anmeldung zum Schulbesuch",
        url: "https://bildung.rlp.de/grundschule/uebergaenge/vorgezogene-schulanmeldung-sprachliche-kompetenzen/ablauf-der-anmeldung-zum-schulbesuch",
        type: "schulportal",
      },
      {
        label: "Serviceportal Rheinland-Pfalz: Aufnahme an einer Grundschule anmelden",
        url: "https://service.rlp.de/portaldeeplink?tsa_gebiet_id=8955851&tsa_leistung_id=8965528&tsa_sprache=de_DE",
        type: "ministerium",
      },
      {
        label: "Serviceportal Rheinland-Pfalz: Einschulungsuntersuchung teilnehmen",
        url: "https://service.rlp.de/portaldeeplink?tsa_gebiet_id=8959846&tsa_leistung_id=8965514&tsa_sprache=de_DE",
        type: "ministerium",
      },
      {
        label: "Schuldatenbank Rheinland-Pfalz",
        url: "https://bildung.rlp.de/schulen",
        type: "schulportal",
      },
      {
        label: "Schulgesetz Rheinland-Pfalz: §§ 57 und 58 Schulpflicht",
        url: "https://landesrecht.rlp.de/bsrp/document/jlr-SchulGRP2004rahmen",
        type: "gesetz",
      },
    ],
  },
  saarland: {
    slug: "saarland",
    name: "Saarland",
    url: "/einschulung-saarland/",
    displayOrder: 12,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "06-30",
      cutoffLabel: "30. Juni",
      type: "optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Kann-Kind auf Antrag",
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote: "Kinder nach dem Stichtag können auf Antrag vorzeitig eingeschult werden.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: null,
        enrollmentLabel: "schulabhängig ab Montag, 10. August 2026",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 10. August 2026",
        note:
          "Die Sommerferien im Saarland enden am Freitag, 7. August 2026. Der erste reguläre Schultag ist Montag, 10. August 2026. Den konkreten Einschulungstermin und Ablauf für Erstklässlerinnen und Erstklässler legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        summerHolidays: {
          start: "Montag, 29. Juni 2026",
          end: "Freitag, 7. August 2026",
          label: "Montag, 29. Juni – Freitag, 7. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "Termin durch zuständige Grundschule",
          placeLabel: "zuständige Grundschule",
          note:
            "Im Saarland melden Eltern ihr Kind bei der zuständigen Grundschule an. Die Erziehungsberechtigten sind nach dem Schulpflichtgesetz verpflichtet, schulpflichtige Kinder bei der zuständigen Schule an- und abzumelden. Konkrete Fristen und Unterlagen werden örtlich mitgeteilt.",
          sourceStatus: "offiziell bestätigt",
          lastVerified: "2026-08-06",
          sourceLabel: "Schultermine Saarland",
          sourceUrl: "https://www.saarland.de/mbk/DE/portale/bildungsserver/service/schultermine",
        }),
      }),
      "2027/2028": createProjectedSchoolYearFacts({
        schoolYear: "2027/2028",
        summerHolidays: summerHolidayPeriods2027.saarland,
        firstSchoolDayLabel: "Montag, 9. August 2027",
        enrollmentLabel: "schulabhängig ab Montag, 9. August 2027",
        note:
          "Die Sommerferien im Saarland enden am Freitag, 6. August 2027. Der erste Schultag ist Montag, 9. August 2027. Der konkrete Einschulungstermin kann je nach Schule abweichen und wird nicht als landesweit fixer Termin dargestellt.",
        lastVerified: "2026-08-06",
        sourceStatus: "offiziell bestätigt",
        registration: createRegistrationFacts({
          timingLabel: "Termin durch Schule oder Schulträger",
          placeLabel: "zuständige Grundschule",
          note:
            "Für das Saarland werden die konkreten Termine zur Schulanmeldung durch die zuständige Grundschule oder den Schulträger mitgeteilt. Eltern sollten die Hinweise der Kommune und der zuständigen Grundschule beachten.",
          sourceStatus: "offiziell bestätigt",
          lastVerified: "2026-08-06",
          sourceLabel: "Schultermine Saarland",
          sourceUrl: "https://www.saarland.de/mbk/DE/portale/bildungsserver/service/schultermine",
        }),
      }),
      "2028/2029": createProjectedSchoolYearFacts({
        schoolYear: "2028/2029",
        summerHolidays: summerHolidayPeriods2028.saarland,
        firstSchoolDayLabel: "Montag, 14. August 2028",
        enrollmentLabel: "schulabhängig ab Montag, 14. August 2028",
        note:
          "Die Sommerferien im Saarland enden am Freitag, 11. August 2028. Der erste Schultag ist Montag, 14. August 2028. Den konkreten Termin für die Erstklässlerinnen und Erstklässler teilt die zuständige Grundschule mit.",
        lastVerified: "2026-08-06",
        sourceStatus: "offiziell bestätigt",
        registration: createRegistrationFacts({
          timingLabel: "Termin durch Schule oder Schulträger",
          placeLabel: "zuständige Grundschule",
          note:
            "Die Schulanmeldung erfolgt bei der zuständigen Schule. Konkrete Fristen, Unterlagen und organisatorische Hinweise werden örtlich bekanntgegeben.",
          sourceStatus: "offiziell bestätigt",
          lastVerified: "2026-08-06",
          sourceLabel: "Schultermine Saarland",
          sourceUrl: "https://www.saarland.de/mbk/DE/portale/bildungsserver/service/schultermine",
        }),
      }),
      "2029/2030": createProjectedSchoolYearFacts({
        schoolYear: "2029/2030",
        summerHolidays: summerHolidayPeriods2029.saarland,
        firstSchoolDayLabel: "Montag, 27. August 2029",
        enrollmentLabel: "schulabhängig ab Montag, 27. August 2029",
        note:
          "Die Sommerferien im Saarland enden am Freitag, 24. August 2029. Der erste Schultag ist Montag, 27. August 2029. Den konkreten Termin für die Erstklässlerinnen und Erstklässler teilt die zuständige Grundschule mit.",
        lastVerified: "2026-08-06",
        sourceStatus: "offiziell bestätigt",
        registration: createRegistrationFacts({
          timingLabel: "Termin durch Schule oder Schulträger",
          placeLabel: "zuständige Grundschule",
          note:
            "Die Schulanmeldung erfolgt bei der zuständigen Schule. Konkrete Fristen, Unterlagen und organisatorische Hinweise werden örtlich bekanntgegeben.",
          sourceStatus: "offiziell bestätigt",
          lastVerified: "2026-08-06",
          sourceLabel: "Schultermine Saarland",
          sourceUrl: "https://www.saarland.de/mbk/DE/portale/bildungsserver/service/schultermine",
        }),
      }),
    },
    sources: [
      {
        label: "Saarland Bildungsserver: Schultermine",
        url: "https://www.saarland.de/mbk/DE/portale/bildungsserver/service/schultermine",
        type: "ferien",
      },
      {
        label: "Saarland Bildungsserver: Rechtsvorschriften",
        url: "https://www.saarland.de/mbk/DE/portale/bildungsserver/service/rechtsvorschriften",
        type: "ministerium",
      },
      {
        label: "Bürgerservice Saarland: Schulpflichtgesetz",
        url: "https://recht.saarland.de/bssl/document/jlr-SchulPflGSLrahmen",
        type: "gesetz",
      },
      {
        label: "Saarland Bildungsserver: Grundschule",
        url: "https://www.saarland.de/mbk/DE/portale/bildungsserver/schulen-und-bildungswege/schulen/grundschule",
        type: "ministerium",
      },
      {
        label: "Saarland Bildungsserver: Schuldatenbank",
        url: "https://www.saarland.de/mbk/DE/portale/bildungsserver/service/schuldatenbank",
        type: "schulportal",
      },
    ],
  },
  sachsen: {
    slug: "sachsen",
    name: "Sachsen",
    url: "/einschulung-sachsen/",
    displayOrder: 13,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "06-30",
      cutoffLabel: "30. Juni",
      type: "registration_window",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Anmeldung bis 30. September möglich",
      specialWindow: {
        from: "07-01",
        to: "09-30",
        label: "Anmeldung bis 30. September möglich",
      },
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "In Sachsen gilt der 30. Juni als regulärer Stichtag. Kinder, die bis zum 30. September sechs Jahre alt werden, können durch Anmeldung der Eltern ebenfalls schulpflichtig werden.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "Samstag, 15. August 2026",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 17. August 2026",
        note:
          "Die Schuleinführung ist offiziell für Samstag, 15. August 2026 genannt. Der erste Schultag ist Montag, 17. August 2026.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: {
          start: "Samstag, 4. Juli 2026",
          end: "Freitag, 14. August 2026",
          label: "Samstag, 4. Juli – Freitag, 14. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "1. August bis 15. September 2025",
          placeLabel: "zuständige Grundschule; Ort und Zeit durch Stadt oder Gemeinde",
          note:
            "In Sachsen geben Städte und Gemeinden Ort und Zeit der Schulanmeldung bekannt. Die Anmeldungen sollen im Zeitraum vom 1. August bis 15. September im Jahr vor der Einschulung stattfinden.",
          lastVerified: "2026-08-04",
          sourceLabel: "sachsen.de: Aufnahme in die Schule",
          sourceUrl: "https://schule.sachsen.de/aufnahme-in-die-schule-4012.html",
        }),
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        enrollment: "Samstag, 21. August 2027",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 23. August 2027",
        summerHolidays: summerHolidayPeriods2027.sachsen,
        note:
          "Die Sommerferien in Sachsen enden am Freitag, 20. August 2027. Die Schuleinführung ist offiziell für Samstag, 21. August 2027 genannt; der erste Schultag ist Montag, 23. August 2027.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        registration: createRegistrationFacts({
          timingLabel: "1. August bis 15. September 2026",
          placeLabel: "zuständige Grundschule; online über Amt24 möglich",
          note:
            "In Sachsen geben Städte und Gemeinden Ort und Zeit der Schulanmeldung bekannt. Die Anmeldungen sollen im Zeitraum 1. August bis 15. September im Jahr vor der Einschulung stattfinden. Seit dem 1. August 2026 ist erstmals auch eine digitale Schulanmeldung über Amt24 möglich.",
          lastVerified: "2026-08-04",
          sourceLabel: "Schulanmeldung online",
          sourceUrl: "https://amt24.sachsen.de/zufi/leistungen/6000057",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        enrollment: "Samstag, 2. September 2028",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 4. September 2028",
        note:
          "Die Sommerferien in Sachsen enden am Freitag, 1. September 2028. Die Schuleinführung ist offiziell für Samstag, 2. September 2028 genannt; der erste Schultag ist Montag, 4. September 2028.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2028.sachsen,
        registration: createRegistrationFacts({
          timingLabel: "1. August bis 15. September 2027",
          placeLabel: "zuständige Grundschule; online über Amt24 möglich",
          note:
            "In Sachsen geben Städte und Gemeinden Ort und Zeit der Schulanmeldung bekannt. Die Anmeldungen sollen im Zeitraum 1. August bis 15. September im Jahr vor der Einschulung stattfinden. Die digitale Schulanmeldung ist über Amt24 vorgesehen, sofern die Voraussetzungen erfüllt sind.",
          lastVerified: "2026-08-04",
          sourceLabel: "Schulanmeldung online",
          sourceUrl: "https://amt24.sachsen.de/zufi/leistungen/6000057",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        enrollment: "Samstag, 1. September 2029",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 3. September 2029",
        note:
          "Die Sommerferien in Sachsen enden am Freitag, 31. August 2029. Die Schuleinführung ist offiziell für Samstag, 1. September 2029 genannt; der erste Schultag ist Montag, 3. September 2029.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: summerHolidayPeriods2029.sachsen,
        registration: createRegistrationFacts({
          timingLabel: "1. August bis 15. September 2028",
          placeLabel: "zuständige Grundschule; online über Amt24 möglich",
          note:
            "In Sachsen geben Städte und Gemeinden Ort und Zeit der Schulanmeldung bekannt. Die Anmeldungen sollen im Zeitraum 1. August bis 15. September im Jahr vor der Einschulung stattfinden. Die digitale Schulanmeldung ist über Amt24 vorgesehen, sofern die Voraussetzungen erfüllt sind.",
          lastVerified: "2026-08-04",
          sourceLabel: "Schulanmeldung online",
          sourceUrl: "https://amt24.sachsen.de/zufi/leistungen/6000057",
        }),
      }),
    },
    sources: [
      {
        label: "sachsen.de: Aufnahme in die Schule",
        url: "https://schule.sachsen.de/aufnahme-in-die-schule-4012.html",
        type: "ministerium",
      },
      {
        label: "Schulanmeldung online",
        url: "https://amt24.sachsen.de/zufi/leistungen/6000057",
        type: "schulportal",
      },
      {
        label: "sachsen.de: Schuljahrestermine und Schuleinführung",
        url: "https://www.schule.sachsen.de/schuljahrestermine-4793.html",
        type: "ferien",
      },
      {
        label: "Sächsisches Schulgesetz",
        url: "https://www.revosax.sachsen.de/vorschrift/4192-Saechsisches-Schulgesetz",
        type: "gesetz",
      },
    ],
  },
  "sachsen-anhalt": {
    slug: "sachsen-anhalt",
    name: "Sachsen-Anhalt",
    url: "/einschulung-sachsen-anhalt/",
    displayOrder: 14,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "06-30",
      cutoffLabel: "30. Juni",
      type: "optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Kann-Kind auf Antrag",
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Kinder nach dem Stichtag können auf Antrag vorzeitig eingeschult werden, wenn die erforderlichen Voraussetzungen vorliegen.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "Samstag, 15. August 2026",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 17. August 2026",
        note:
          "Das Ministerium für Bildung Sachsen-Anhalt nennt den 15. August 2026 als Tag der Einschulung und den 17. August 2026 als Unterrichtsbeginn. Den konkreten Ablauf vor Ort legt die zuständige Grundschule fest.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        summerHolidays: {
          start: "Samstag, 4. Juli 2026",
          end: "Freitag, 14. August 2026",
          label: "Samstag, 4. Juli – Freitag, 14. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "bis 1. März des Vorjahres",
          placeLabel: "zuständige Grundschule; ggf. Serviceportal Schule Sachsen-Anhalt",
          note:
            "In Sachsen-Anhalt erfolgt die Anmeldung schulpflichtig werdender Kinder grundsätzlich bis zum 1. März des Vorjahres. Das Serviceportal Schule kann genutzt werden, wenn der zuständige Schulträger diesen Weg freigegeben hat.",
          sourceLabel: "Serviceportal Schule",
          sourceUrl: "https://sps.bms-lsa.de/",
        }),
      }),
      "2027/2028": createProjectedSchoolYearFacts({
        schoolYear: "2027/2028",
        summerHolidays: summerHolidayPeriods2027["sachsen-anhalt"],
        firstSchoolDayLabel: "Montag, 23. August 2027",
        enrollmentLabel: "voraussichtlich Samstag, 21. August 2027",
        note:
          "Die Sommerferien in Sachsen-Anhalt enden am Freitag, 20. August 2027. Der erste Schultag ist Montag, 23. August 2027. Die Einschulung wird voraussichtlich am Samstag davor stattfinden; der konkrete Einschulungstermin bleibt durch Land oder Schule zu bestätigen.",
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        registration: createRegistrationFacts({
          timingLabel: "bis 1. März 2026",
          placeLabel: "zuständige Grundschule; ggf. Serviceportal Schule Sachsen-Anhalt",
          note:
            "Für Sachsen-Anhalt muss die Anmeldung zur Einschulung 2027/2028 bis zum 1. März 2026 an der zuständigen Grundschule erfolgen. Das Serviceportal Schule Sachsen-Anhalt kann genutzt werden, wenn der Schulträger es freigegeben hat.",
          sourceLabel: "Serviceportal Schule",
          sourceUrl: "https://sps.bms-lsa.de/",
        }),
      }),
      "2028/2029": createProjectedSchoolYearFacts({
        schoolYear: "2028/2029",
        summerHolidays: summerHolidayPeriods2028["sachsen-anhalt"],
        firstSchoolDayLabel: "Montag, 4. September 2028",
        enrollmentLabel: "voraussichtlich Samstag, 2. September 2028",
        note:
          "Die Sommerferien in Sachsen-Anhalt enden am Freitag, 1. September 2028. Der erste Schultag ist Montag, 4. September 2028. Der Einschulungstermin wird ergänzt, sobald das Land oder die zuständige Schule ihn bestätigt.",
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        registration: createRegistrationFacts({
          timingLabel: "bis 1. März 2027",
          placeLabel: "zuständige Grundschule; ggf. Serviceportal Schule Sachsen-Anhalt",
          note:
            "Die gesetzliche Anmeldefrist in Sachsen-Anhalt liegt grundsätzlich beim 1. März des Vorjahres. Für das Schuljahr 2028/2029 ist daher der 1. März 2027 als Orientierung relevant; verbindliche Hinweise gibt die zuständige Grundschule oder der Schulträger.",
          sourceLabel: "Serviceportal Schule",
          sourceUrl: "https://sps.bms-lsa.de/",
        }),
      }),
      "2029/2030": createProjectedSchoolYearFacts({
        schoolYear: "2029/2030",
        summerHolidays: summerHolidayPeriods2029["sachsen-anhalt"],
        firstSchoolDayLabel: "Montag, 3. September 2029",
        enrollmentLabel: "voraussichtlich Samstag, 1. September 2029",
        note:
          "Die Sommerferien in Sachsen-Anhalt enden am Freitag, 31. August 2029. Der erste Schultag ist Montag, 3. September 2029. Der konkrete Einschulungstermin bleibt anhand offizieller Schuljahrestermine zu prüfen.",
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-04",
        registration: createRegistrationFacts({
          timingLabel: "bis 1. März 2028",
          placeLabel: "zuständige Grundschule; ggf. Serviceportal Schule Sachsen-Anhalt",
          note:
            "Für das Schuljahr 2029/2030 ist nach der allgemeinen Anmelderegel in Sachsen-Anhalt der 1. März 2028 als Orientierung für die Anmeldung relevant. Ob die Online-Anmeldung im Serviceportal freigeschaltet ist, hängt vom Schulträger ab.",
          sourceLabel: "Serviceportal Schule",
          sourceUrl: "https://sps.bms-lsa.de/",
        }),
      }),
    },
    sources: [
      {
        label: "Ministerium für Bildung Sachsen-Anhalt: Einschulung und Anmeldung 2027/2028",
        url: "https://presse.sachsen-anhalt.de/bildungsministerium/2026/01/23/einschulung-zum-schuljahr-2027-2028-kinder-bis-zum-1-maerz-2026-ueber-das-serviceportal-schule-anmelden",
        type: "ministerium",
      },
      {
        label: "Kultusministerkonferenz: Ferientermine der Länder",
        url: "https://www.kmk.org/service/ferien.html",
        type: "ferien",
      },
      {
        label: "Serviceportal Schule Sachsen-Anhalt",
        url: "https://sps.bms-lsa.de/",
        type: "schulportal",
      },
    ],
  },
  "schleswig-holstein": {
    slug: "schleswig-holstein",
    name: "Schleswig-Holstein",
    url: "/einschulung-schleswig-holstein/",
    displayOrder: 15,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "06-30",
      cutoffLabel: "30. Juni",
      type: "optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Kann-Kind auf Antrag",
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Kinder, die bis zum 30. Juni des laufenden Kalenderjahres sechs Jahre alt werden, sind schulpflichtig. Jüngere Kinder können auf Antrag aufgenommen werden; aus gesundheitlichen Gründen ist im Ausnahmefall eine zeitlich begrenzte Beurlaubung möglich.",
      ruleVersion: "2026-08",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: "Mittwoch, 19. August 2026",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 17. August 2026",
        note:
          "Die Sommerferien und der erste reguläre Schultag sind offiziell bestätigt. Nach dem SH-Erlass werden Grundschulkinder am dritten Schultag nach den Ferien eingeschult.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        summerHolidays: {
          start: "Samstag, 4. Juli 2026",
          end: "Samstag, 15. August 2026",
          label: "Samstag, 4. Juli – Samstag, 15. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "nach den Herbstferien; Termin per Post, Presse oder zuständige Grundschule",
          placeLabel: "zuständige Grundschule im Wohnbezirk",
          note:
            "Die Termine zur Anmeldung erfahren Eltern aus der Presse, per Post oder durch die zuständige Grundschule im Wohnbezirk. Die Schulleitung ist Ansprechperson für Anmeldung, vorzeitige Einschulung und Beurlaubung.",
          lastVerified: "2026-08-06",
          sourceLabel: "Einschulung Schleswig-Holstein",
          sourceUrl: "https://www.schleswig-holstein.de/DE/fachinhalte/S/schulsystem/einschulung",
        }),
      }),
      "2027/2028": createSchoolYearFacts({
        schoolYear: "2027/2028",
        summerHolidays: summerHolidayPeriods2027["schleswig-holstein"],
        enrollment: "Mittwoch, 18. August 2027",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 16. August 2027",
        note:
          "Die Sommerferien und der erste reguläre Schultag sind offiziell bestätigt. Nach dem SH-Erlass werden Grundschulkinder am dritten Schultag nach den Ferien eingeschult.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        registration: createRegistrationFacts({
          timingLabel: "nach den Herbstferien; Termin per Post, Presse oder zuständige Grundschule",
          placeLabel: "zuständige Grundschule im Wohnbezirk",
          note:
            "Die Termine zur Anmeldung erfahren Eltern aus der Presse, per Post oder durch die zuständige Grundschule im Wohnbezirk. Die Schulleitung ist Ansprechperson für Anmeldung, vorzeitige Einschulung und Beurlaubung.",
          lastVerified: "2026-08-06",
          sourceLabel: "Einschulung Schleswig-Holstein",
          sourceUrl: "https://www.schleswig-holstein.de/DE/fachinhalte/S/schulsystem/einschulung",
        }),
      }),
      "2028/2029": createSchoolYearFacts({
        schoolYear: "2028/2029",
        summerHolidays: summerHolidayPeriods2028["schleswig-holstein"],
        enrollment: "Mittwoch, 9. August 2028",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 7. August 2028",
        note:
          "Die Sommerferien und der erste reguläre Schultag sind offiziell bestätigt. Nach dem SH-Erlass werden Grundschulkinder am dritten Schultag nach den Ferien eingeschult.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        registration: createRegistrationFacts({
          timingLabel: "nach den Herbstferien; Termin per Post, Presse oder zuständige Grundschule",
          placeLabel: "zuständige Grundschule im Wohnbezirk",
          note:
            "Die Termine zur Anmeldung erfahren Eltern aus der Presse, per Post oder durch die zuständige Grundschule im Wohnbezirk. Die Schulleitung ist Ansprechperson für Anmeldung, vorzeitige Einschulung und Beurlaubung.",
          lastVerified: "2026-08-06",
          sourceLabel: "Einschulung Schleswig-Holstein",
          sourceUrl: "https://www.schleswig-holstein.de/DE/fachinhalte/S/schulsystem/einschulung",
        }),
      }),
      "2029/2030": createSchoolYearFacts({
        schoolYear: "2029/2030",
        summerHolidays: summerHolidayPeriods2029["schleswig-holstein"],
        enrollment: "Mittwoch, 8. August 2029",
        enrollmentQualifier: null,
        firstSchoolDay: "Montag, 6. August 2029",
        note:
          "Die Sommerferien und der erste reguläre Schultag sind offiziell bestätigt. Nach dem SH-Erlass werden Grundschulkinder am dritten Schultag nach den Ferien eingeschult.",
        hasConfirmedDate: true,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        registration: createRegistrationFacts({
          timingLabel: "nach den Herbstferien; Termin per Post, Presse oder zuständige Grundschule",
          placeLabel: "zuständige Grundschule im Wohnbezirk",
          note:
            "Die Termine zur Anmeldung erfahren Eltern aus der Presse, per Post oder durch die zuständige Grundschule im Wohnbezirk. Die Schulleitung ist Ansprechperson für Anmeldung, vorzeitige Einschulung und Beurlaubung.",
          lastVerified: "2026-08-06",
          sourceLabel: "Einschulung Schleswig-Holstein",
          sourceUrl: "https://www.schleswig-holstein.de/DE/fachinhalte/S/schulsystem/einschulung",
        }),
      }),
    },
    sources: [
      {
        label: "Land Schleswig-Holstein: Einschulung",
        url: "https://www.schleswig-holstein.de/DE/fachinhalte/S/schulsystem/einschulung",
        type: "ministerium",
      },
      {
        label: "Land Schleswig-Holstein: Ferientermine bis 2030/2031",
        url: "https://www.schleswig-holstein.de/DE/landesregierung/themen/bildung-hochschulen/ferientermine/ferientermine_node.html",
        type: "ferien",
      },
      {
        label: "Land Schleswig-Holstein: Einschulungstermine an allgemein bildenden Schulen",
        url: "https://www.schleswig-holstein.de/DE/fachinhalte/S/schulrecht/Downloads/Erlasse/Downloads/Einschulungstermine_allgemein_bildende_Schulen.pdf?__blob=publicationFile&v=1",
        type: "ministerium",
      },
      {
        label: "Land Schleswig-Holstein: Schuleingangsuntersuchungen",
        url: "https://www.schleswig-holstein.de/DE/landesregierung/themen/bildung-hochschulen/schuleingangsuntersuchungen/schule_eingangsuntersuchung",
        type: "ministerium",
      },
      {
        label: "Land Schleswig-Holstein: Grundschule",
        url: "https://www.schleswig-holstein.de/DE/fachinhalte/S/schulsystem/grundschulen?nn=82dce63e-c81e-4731-91c4-bd51570dada5",
        type: "ministerium",
      },
      {
        label: "Land Schleswig-Holstein: Schulsuche",
        url: "https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/III/Service/Schulsuche/schule_node.html",
        type: "schulportal",
      },
      {
        label: "Zuständigkeitsfinder Schleswig-Holstein: Aufnahme an einer Grundschule anmelden",
        url: "https://www.schleswig.de/wir-fuer-sie/was-erledige-ich-wo/zustaendigkeitsfinder/vorgang/aufnahme-an-einer-grundschule-anmelden-413",
        type: "ministerium",
      },
    ],
  },
  thueringen: {
    slug: "thueringen",
    name: "Thüringen",
    url: "/einschulung-thueringen/",
    displayOrder: 16,
    dataStatus: DATA_STATUS,
    rules: {
      cutoff: "08-01",
      cutoffLabel: "1. August",
      type: "optional",
      regularStatusLabel: "Regulär schulpflichtig",
      specialRuleLabel: "Kann-Kind auf Antrag",
      allowsEarlyEnrollment: true,
      allowsDeferral: true,
      legalNote:
        "Eine vorzeitige Einschulung kann auf Antrag geprüft werden; die Entscheidung liegt bei der Schulleitung im Benehmen mit dem Schularzt.",
      ruleVersion: "2026-05",
    },
    schoolYears: {
      "2026/2027": createSchoolYearFacts({
        schoolYear: "2026/2027",
        enrollment: null,
        enrollmentLabel: "schulabhängig ab Montag, 17. August 2026",
        enrollmentQualifier: "schulabhängig",
        firstSchoolDay: "Montag, 17. August 2026",
        note:
          "Die Sommerferien in Thüringen enden am Freitag, 14. August 2026. Der erste Unterrichtstag ist Montag, 17. August 2026. Den konkreten Ablauf der Schuleinführung legt die zuständige Grundschule fest.",
        hasConfirmedDate: false,
        sourceStatus: "offiziell bestätigt",
        lastVerified: "2026-08-06",
        summerHolidays: {
          start: "Samstag, 4. Juli 2026",
          end: "Freitag, 14. August 2026",
          label: "Samstag, 4. Juli – Freitag, 14. August",
        },
        registration: createRegistrationFacts({
          timingLabel: "2. bis 10. Mai 2025",
          placeLabel: "Grundschule des Schulbezirks; ggf. vorgesehene Gemeinschaftsschule",
          note:
            "In Thüringen erfolgt die Anmeldung für schulpflichtige Kinder in der Regel vom 2. bis 10. Mai des Kalenderjahres vor der Einschulung. Zuständig ist die Grundschule des Schulbezirks; konkrete Abläufe und Unterlagen werden örtlich bekanntgegeben.",
          lastVerified: "2026-08-06",
          sourceLabel: "Grundschule Thüringen",
          sourceUrl: "https://bildung.thueringen.de/schule/schularten/grundschule",
        }),
      }),
      "2027/2028": createProjectedSchoolYearFacts({
        schoolYear: "2027/2028",
        summerHolidays: summerHolidayPeriods2027.thueringen,
        firstSchoolDayLabel: "Montag, 23. August 2027",
        enrollmentLabel: "schulabhängig ab Montag, 23. August 2027",
        note:
          "Die Sommerferien in Thüringen enden am Freitag, 20. August 2027. Der erste Schultag ist Montag, 23. August 2027. Der konkrete Schuleinführungstermin und Ablauf werden örtlich durch die zuständige Grundschule festgelegt.",
        lastVerified: "2026-08-06",
        sourceStatus: "offiziell bestätigt",
        registration: createRegistrationFacts({
          timingLabel: "2. bis 10. Mai 2026",
          placeLabel: "Grundschule des Schulbezirks; ggf. vorgesehene Gemeinschaftsschule",
          note:
            "In Thüringen liegt der Anmeldezeitraum für die Klassenstufe 1 im Schuljahr 2027/2028 vom 2. bis 10. Mai 2026. Die Anmeldung erfolgt an der zuständigen Grundschule des Schulbezirks oder an einer vom Schulträger vorgesehenen Gemeinschaftsschule.",
          lastVerified: "2026-08-06",
          sourceLabel: "Grundschule Thüringen",
          sourceUrl: "https://bildung.thueringen.de/schule/schularten/grundschule",
        }),
      }),
      "2028/2029": createProjectedSchoolYearFacts({
        schoolYear: "2028/2029",
        summerHolidays: summerHolidayPeriods2028.thueringen,
        firstSchoolDayLabel: "Montag, 4. September 2028",
        enrollmentLabel: "schulabhängig ab Montag, 4. September 2028",
        note:
          "Die Sommerferien in Thüringen enden am Freitag, 1. September 2028. Der erste Schultag ist Montag, 4. September 2028. Der konkrete Schuleinführungstermin und Ablauf werden örtlich durch die zuständige Grundschule festgelegt.",
        lastVerified: "2026-08-06",
        sourceStatus: "offiziell bestätigt",
        registration: createRegistrationFacts({
          timingLabel: "2. bis 10. Mai 2027",
          placeLabel: "Grundschule des Schulbezirks; ggf. vorgesehene Gemeinschaftsschule",
          note:
            "Für das Schuljahr 2028/2029 liegt die Anmeldung in Thüringen voraussichtlich im Zeitraum 2. bis 10. Mai 2027. Maßgeblich sind die Hinweise der zuständigen Grundschule und des Schulträgers.",
          sourceStatus: "voraussichtlich",
          lastVerified: "2026-08-06",
          sourceLabel: "Grundschule Thüringen",
          sourceUrl: "https://bildung.thueringen.de/schule/schularten/grundschule",
        }),
      }),
      "2029/2030": createProjectedSchoolYearFacts({
        schoolYear: "2029/2030",
        summerHolidays: summerHolidayPeriods2029.thueringen,
        firstSchoolDayLabel: "Montag, 3. September 2029",
        enrollmentLabel: "schulabhängig ab Montag, 3. September 2029",
        note:
          "Die Sommerferien in Thüringen enden am Freitag, 31. August 2029. Der erste Schultag ist Montag, 3. September 2029. Der konkrete Schuleinführungstermin und Ablauf werden örtlich durch die zuständige Grundschule festgelegt.",
        lastVerified: "2026-08-06",
        sourceStatus: "offiziell bestätigt",
        registration: createRegistrationFacts({
          timingLabel: "2. bis 10. Mai 2028",
          placeLabel: "Grundschule des Schulbezirks; ggf. vorgesehene Gemeinschaftsschule",
          note:
            "Für das Schuljahr 2029/2030 liegt die Anmeldung in Thüringen voraussichtlich im Zeitraum 2. bis 10. Mai 2028. Maßgeblich sind die Hinweise der zuständigen Grundschule und des Schulträgers.",
          sourceStatus: "voraussichtlich",
          lastVerified: "2026-08-06",
          sourceLabel: "Grundschule Thüringen",
          sourceUrl: "https://bildung.thueringen.de/schule/schularten/grundschule",
        }),
      }),
    },
    sources: [
      {
        label: "Thüringer Ministerium für Bildung: Ferien in Thüringen",
        url: "https://bildung.thueringen.de/schule/schulwesen/ferien",
        type: "ferien",
      },
      {
        label: "Thüringer Ministerium für Bildung: Thüringer Schulgesetz",
        url: "https://bildung.thueringen.de/fileadmin/ministerium/publikationen/thueringer_schulgesetz.pdf",
        type: "gesetz",
      },
      {
        label: "Bürgerservice Thüringen: Thüringer Schulgesetz",
        url: "https://landesrecht.thueringen.de/bsth/document/jlr-SchulGTH2003rahmen",
        type: "gesetz",
      },
      {
        label: "Bürgerservice Thüringen: Schulordnung § 119 Anmeldung zur Einschulung",
        url: "https://landesrecht.thueringen.de/bsth/document/jlr-SchulOTH1994V12P119",
        type: "gesetz",
      },
      {
        label: "Thüringer Ministerium für Bildung: Grundschule",
        url: "https://bildung.thueringen.de/schule/schularten/grundschule",
        type: "ministerium",
      },
      {
        label: "eGesundheitsamt Thüringen: Schuleingangsuntersuchung",
        url: "https://e-gesundheitsamt.thueringen.de/themen/eltern-kinder/schuleingangsuntersuchung",
        type: "sonstige",
      },
    ],
  },
} satisfies Record<StateSlug, StateFactSheet>;

export const stateFactSheetList = Object.values(stateFactSheets).sort(
  (a, b) => a.displayOrder - b.displayOrder,
);

export function getStateFactSheet(slug: StateSlug): StateFactSheet {
  const factSheet = stateFactSheets[slug];

  if (!factSheet) {
    throw new Error(`No state fact sheet found for slug: ${slug}`);
  }

  return factSheet;
}

export function getStateSchoolYearFacts(
  slug: StateSlug,
  schoolYear: SchoolYear = CURRENT_SCHOOL_YEAR,
): StateSchoolYearFacts {
  const factSheet = getStateFactSheet(slug);
  const schoolYearFacts = factSheet.schoolYears[schoolYear];

  if (!schoolYearFacts) {
    throw new Error(`No school year facts found for ${slug} and ${schoolYear}`);
  }

  return schoolYearFacts;
}

export function getQuickFactCards(
  slug: StateSlug,
  schoolYear: SchoolYear = CURRENT_SCHOOL_YEAR,
): QuickFactCard[] {
  const factSheet = getStateFactSheet(slug);
  const schoolYearFacts = getStateSchoolYearFacts(slug, schoolYear);

  return [
    {
      title: "Stichtag",
      value: factSheet.rules.cutoffLabel,
      text: "Kinder, die bis zu diesem Datum sechs Jahre alt werden, werden in der Regel schulpflichtig.",
      variant: "highlight",
    },
    {
      title: "Nächste Einschulung",
      value: schoolYearFacts.enrollmentLabel,
      text: schoolYearFacts.note,
    },
    {
      title: "Erster Schultag",
      value: schoolYearFacts.firstSchoolDayLabel,
      text: `Erster Schultag im Schuljahr ${schoolYear}.`,
    },
    {
      title: "Sommerferien",
      value: schoolYearFacts.summerHolidays.label,
      text: "Angegeben sind der erste und der letzte Ferientag.",
      variant: "season",
    },
    {
      title: "Sonderregel",
      value: factSheet.rules.specialRuleLabel,
      text:
        factSheet.rules.legalNote ??
        "Die konkrete Entscheidung trifft die zuständige Schule nach Prüfung.",
    },
    {
      title: factSheet.rules.type === "flexible_window" ? "Flexibilität" : "Zurückstellung",
      value:
        factSheet.rules.type === "flexible_window"
          ? "Flexibler Einschulungszeitraum"
          : "Zurückstellung möglich",
      text: factSheet.rules.allowsDeferral
        ? "Eine spätere Einschulung kann je nach Landesregelung und Einzelfall geprüft werden."
        : "Eine Zurückstellung ist nur nach den jeweiligen Landesvorgaben möglich.",
    },
  ];
}

export function getCalculatorResultFacts(
  slug: StateSlug,
  schoolYear: SchoolYear,
): StateSchoolYearFacts {
  return getStateSchoolYearFacts(slug, schoolYear);
}
