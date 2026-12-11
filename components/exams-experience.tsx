"use client";

import Link from "next/link";
import { ImportExamPanel } from "@/components/import-exam";
import { useEffect, useId, useRef, useState, ViewTransition, type DragEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileArchive,
  RotateCcw,
  Trash2,
  Upload,
  Search,
  X,
} from "lucide-react";
import { ExamsListSkeleton } from "./page-skeletons";
import { PendingLabel } from "./loading-state";
import { sileo } from "sileo";
import { AppShell } from "@/components/app-shell";
import { PageHeadingTransition } from "@/components/app-page-transition";
import { ExamSettingsDialog } from "@/components/exam-settings-dialog";
import { type ImportedExamSummary, type ImportedExamProgressSummary, deleteImportedExam, getImportedExam, listImportedExams, readImportedExamProgress } from "@/lib/local-imports";
import { DEFAULT_EXAMS } from "@/lib/default-exams";
import { listPracticeSessions, LOCAL_CHANGED } from "@/lib/sync/local";
import { DEFAULT_QUESTION_INDEX, loadDefaultExam } from "@/lib/learning/catalog";
import { listExamSessions, type SavedDefaultExamSession } from "@/lib/learning/exam-repository";
import { convertImportedExamQuestions, type BankQuestion } from "@/lib/playground-imports";
import { getQuestions, isRecord } from "@/lib/imported-question-content";
import { originalQuestionNumber, personalQuestionReference } from "@/lib/personal-source";
import { PaessedBlocks } from "@/components/paessed-blocks";
import { useImportedResourceUrls } from "@/components/use-imported-resource-urls";
import { LOCAL_OWNER_CHANGED, type PracticeSession } from "@/lib/sync/local";
import { type ImportedExamRecord, readImportedExamAnswers } from "@/lib/local-imports";
import styles from "./exams-catalog.module.css";

type ExamQuestion = { number: number; correct: string | null; marked?: string };
type ExamRow = {
  id: string;
  title: string;
  dateValue: number;
  dateLabel: string;
  completedAt?: string;
  questionCount: number;
  questions: ExamQuestion[];
  href: string;
  imported?: ImportedExamSummary;
};

type QuestionState = "correct" | "wrong" | "omitted" | "unanswered" | "answered";
const stateLabels: Record<QuestionState, string> = {
  correct: "Buena", wrong: "Mala", omitted: "Omitida", unanswered: "Sin responder", answered: "Respondida",
};

function questionState(question: ExamQuestion, completed: boolean): QuestionState {
  if (!question.marked) return completed ? "omitted" : "unanswered";
  if (!completed || !question.correct) return "answered";
  return question.marked === question.correct ? "correct" : "wrong";
}

type ExamSource = "default" | "local";
type SortOrder = "catalog" | "recent" | "oldest" | "score-high" | "score-low" | "name";
type UploadFeedback = { kind: "success" | "error"; message: string };

const EXAMS_PER_PAGE = 5;

function formatFileSize(bytes?: number): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return "No disponible";
  if (bytes < 1024) return bytes + " B";
  const exponent = Math.min(3, Math.floor(Math.log(bytes) / Math.log(1024)));
  return new Intl.NumberFormat("es-CL", { maximumFractionDigits: 1 }).format(bytes / 1024 ** exponent)
    + " " + ["B", "KB", "MB", "GB"][exponent];
}

function displayDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function normalizeSearch(value: string): string {
  return value.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function buildDefaultRows(sessions: Record<string, SavedDefaultExamSession>): ExamRow[] {
  return DEFAULT_EXAMS.map(exam => {
    const session = sessions[exam.id];
    return {
      id: exam.id,
      title: exam.title,
      dateValue: Date.parse(exam.publishedAt ?? `${exam.year}-01-01`) || 0,
      dateLabel: "Admisión " + exam.year,
      completedAt: session?.completedAt,
      questionCount: exam.questionCount,
      href: exam.href,
      questions: DEFAULT_QUESTION_INDEX.filter(question => question.examId === exam.id).map(question => ({
        number: question.number, correct: question.correct, marked: session?.answers[question.id],
      })),
    };
  });
}

function buildLocalRows(imports: ImportedExamSummary[], records: Record<string, ImportedExamRecord>, sessions: Record<string, PracticeSession>): ExamRow[] {
  return imports.map(exam => {
    const record = records[exam.id];
    const hash = exam.sourceHash;
    const saved = readImportedExamAnswers(exam.id, exam.questionCount);
    const synced = hash && !saved.pendingRestore ? sessions[hash] : undefined;
    const questions = record ? convertImportedExamQuestions(exam.id, exam.title, record.finalJson) : [];
    const originals = getQuestions(record?.finalJson);
    return {
      id: "imported-" + exam.id,
      title: exam.title,
      dateValue: Date.parse(exam.importedAt) || 0,
      dateLabel: "Importado el " + displayDate(exam.importedAt),
      completedAt: synced ? synced.completedAt : saved.completedAt,
      questionCount: exam.questionCount,
      href: "/app/ensayos/importado/" + encodeURIComponent(exam.id),
      imported: exam,
      questions: questions.map((question, index) => ({
        number: originalQuestionNumber(originals[index], index),
        correct: question.correct,
        marked: synced && record && hash
          ? synced.answers[personalQuestionReference(record, hash, originalQuestionNumber(originals[index], index))]
          : saved.answers[index],
      })),
    };
  });
}

function counts(exam: ExamRow) {
  const result = { correct: 0, wrong: 0, omitted: 0, unanswered: 0, answered: 0 };
  for (const question of exam.questions) result[questionState(question, !!exam.completedAt)]++;
  return result;
}

function QuestionDetail({ exam, index, record, onClose, onNext }: {
  exam: ExamRow; index: number; record?: ImportedExamRecord; onClose: () => void; onNext?: () => void;
}) {
  const [loaded, setLoaded] = useState<ImportedExamRecord | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const source = record ?? loaded;
  const { resourceUrls, resourceError, resourcesLoading } = useImportedResourceUrls(source);
  useEffect(() => {
    if (record || exam.imported) return;
    let active = true;
    void loadDefaultExam(exam.id).then(value => { if (active) setLoaded(value); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [exam.id, exam.imported, record, retry]);
  useEffect(() => { heading.current?.focus(); }, [index]);

  const item = exam.questions[index];
  const originals = getQuestions(source?.finalJson);
  const raw = exam.imported ? originals[index]
    : originals.find((question, position) => originalQuestionNumber(question, position) === item.number);
  const question: BankQuestion | undefined = source && raw !== undefined
    ? convertImportedExamQuestions(exam.id, exam.title, { ...source.finalJson as object, questions: [raw] })[0]
    : undefined;
  const explanation = isRecord(raw) && isRecord(raw.explanation) ? raw.explanation : null;
  const explanationBlocks = Array.isArray(explanation?.blocks) ? explanation.blocks : question?.explanationBlocks;
  const state = questionState(item, !!exam.completedAt);
  const alternative = (label: string) => {
    const position = question?.optionLabels?.indexOf(label) ?? -1;
    const blocks = question?.optionBlocks?.[position];
    return <>{label}{blocks?.length
      ? <PaessedBlocks blocks={blocks} assetUrls={resourceUrls.byId} loadingAssets={resourcesLoading} />
      : question?.options[position] ? ` · ${question.options[position]}` : ""}</>;
  };
  return <section className={styles.detail} aria-label={`Detalle de la pregunta ${item.number}`}>
    <div className={styles.detailHeader}>
      <h3 ref={heading} tabIndex={-1}>Pregunta {item.number} · {stateLabels[state]}</h3>
      <button type="button" className="editorial-text-link" onClick={onClose}>Cerrar</button>
    </div>
    {error ? <p role="alert">No se pudo cargar la pregunta. <button type="button" className="editorial-text-link" onClick={() => { setError(false); setRetry(value => value + 1); }}>Reintentar</button></p>
      : !question ? <p role="status">{source ? "Pregunta no disponible en el archivo." : "Cargando pregunta…"}</p>
      : <div className={styles.question}>
        <p className={styles.meta}>{question.axis}</p>
        {question.stemBlocks?.length
          ? <PaessedBlocks blocks={question.stemBlocks} assetUrls={resourceUrls.byId} loadingAssets={resourcesLoading} />
          : <p>{question.stem}</p>}
        {resourceError && <p role="status">{resourceError}</p>}
        {exam.completedAt ? <>
          <div><strong>Marcaste </strong>{item.marked ? alternative(item.marked) : "Omitida"}</div>
          <div><strong>Correcta </strong>{item.correct ? alternative(item.correct) : "Clave no disponible"}</div>
          {explanationBlocks?.length || question.explanation ? <div>
            <strong>{explanation?.status === "verified" ? "Explicación verificada" : "Explicación provisional"}</strong>
            {explanationBlocks?.length ? <PaessedBlocks blocks={explanationBlocks} assetUrls={resourceUrls.byId} loadingAssets={resourcesLoading} /> : <p>{question.explanation}</p>}
          </div> : <p className={styles.meta}>Explicación no disponible.</p>}
        </> : <Link className="editorial-text-link" href={`${exam.href}?pregunta=${index + 1}`}>Abrir en el visor</Link>}
      </div>}
    {onNext && <button type="button" className="editorial-button" onClick={onNext}>Siguiente error</button>}
  </section>;
}

function ExamCard({ exam, expanded, onToggle, onSettings, onDelete, progress, record }: {
  exam: ExamRow; expanded: boolean; onToggle: () => void; onSettings: () => void;
  onDelete: (button: HTMLButtonElement) => void; progress?: ImportedExamProgressSummary; record?: ImportedExamRecord;
}) {
  const [selection, setSelection] = useState<number | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const headingId = useId();
  const detailsId = useId();
  const map = useRef<HTMLDivElement>(null);
  const completed = !!exam.completedAt;
  const result = counts(exam);
  const started = result.answered > 0 || !!progress?.answeredCount;
  const errors = exam.questions.flatMap((question, index) => {
    const state = questionState(question, completed);
    return state === "wrong" || state === "omitted" ? [index] : [];
  });
  const currentError = selection === null ? -1 : errors.indexOf(selection);
  const next = reviewing && currentError >= 0 ? errors[currentError + 1] : undefined;
  const action = completed ? "Repetir" : started ? "Continuar" : "Practicar";
  return <article className={styles.row} aria-labelledby={headingId}>
    <div className={styles.columns}>
      <div>
        <ViewTransition name={`paessed-essay-default-${exam.id}`} share="paessed-essay-open" default="none">
          <h2 id={headingId}>{exam.title}</h2>
        </ViewTransition>
        <p className={styles.result}>{completed
          ? exam.questions.length
            ? result.answered ? `${result.correct} correctas` : `${result.correct} de ${exam.questionCount}`
            : "Rendido"
          : started ? "En curso" : "Sin rendir"}</p>
        <p className={styles.meta}>{completed && exam.questions.length
          ? `${result.wrong} ${result.wrong === 1 ? "mala" : "malas"}, ${result.omitted} ${result.omitted === 1 ? "omitida" : "omitidas"}.${result.answered ? ` ${result.answered} sin clave.` : ""} ${displayDate(exam.completedAt!)}`
          : started ? `${result.answered || progress?.answeredCount} de ${exam.questionCount} respondidas`
          : `${exam.questionCount} preguntas`}</p>
      </div>
      <div ref={map} className={styles.map} role="group" aria-label="Mapa de preguntas">
        {exam.questions.length ? exam.questions.map((question, index) =>
          <button key={index} type="button" data-state={questionState(question, completed)}
            aria-label={`Pregunta ${question.number} · ${stateLabels[questionState(question, completed)]}`}
            aria-pressed={selection === index}
            onClick={() => { setReviewing(false); setSelection(index); }}>{question.number}</button>
        ) : <p className={styles.unavailable}>{exam.questionCount ? "Mapa de preguntas no disponible." : "No se detectaron preguntas."}</p>}
      </div>
      <div className={styles.actions}>
        <Link href={exam.href + (completed ? "?repetir=1" : "")} aria-label={`${action}: ${exam.title}`}
          className="editorial-button" data-primary={!completed}>{action}</Link>
        {completed && errors.length > 0 && <button type="button" className="editorial-button" onClick={() => { setReviewing(true); setSelection(errors[0]); }}>Ver errores</button>}
        <button type="button" className="editorial-text-link" aria-expanded={expanded} aria-controls={expanded ? detailsId : undefined} onClick={onToggle}>Detalles</button>
      </div>
    </div>
    {selection !== null && exam.questions[selection] && <QuestionDetail exam={exam} index={selection} record={record}
      onNext={next === undefined ? undefined : () => setSelection(next)}
      onClose={() => { setSelection(null); map.current?.querySelectorAll("button")[selection]?.focus(); }} />}
    {expanded && <div id={detailsId} className={styles.detail}>
      <p>{exam.dateLabel} · {exam.questionCount} preguntas</p>
      {exam.imported && <>
        <p className={styles.filename}>{exam.imported.fileName} · {formatFileSize(exam.imported.fileSizeBytes)}</p>
        <p>{exam.imported.answerCount} claves · {exam.imported.assetCount} recursos</p>
        {!!exam.imported.issues.length && <p>{exam.imported.issues.length} advertencias de importaci?n</p>}
        <div className={styles.detailActions}>
          <button type="button" className="editorial-button" onClick={onSettings} aria-label={"Abrir ajustes del ensayo " + exam.title}>Ajustes</button>
          <button type="button" className="editorial-button" data-destructive onClick={event => onDelete(event.currentTarget)} aria-label={"Eliminar ensayo " + exam.title}>Eliminar</button>
        </div>
      </>}
    </div>}
  </article>;
}

export function ExamsExperience() {
  const reduceMotion = useReducedMotion();
  const [source, setSource] = useState<ExamSource>("default");
  const [sourceChosen, setSourceChosen] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(true);
  const [importedExams, setImportedExams] = useState<ImportedExamSummary[]>([]);
  const [importError, setImportError] = useState(false);
  const [defaultSessions, setDefaultSessions] = useState<Record<string, SavedDefaultExamSession>>({});
  const [importSessions, setImportSessions] = useState<Record<string, PracticeSession>>({});
  const [localRecords, setLocalRecords] = useState<Record<string, ImportedExamRecord>>({});
  const [catalogError, setCatalogError] = useState(false);
  const [personalSources, setPersonalSources] = useState<Array<{ hash: string; answers: number }>>([]);
  const [personalSourcesLoading, setPersonalSourcesLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOrder>("catalog");
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [settingsExamId, setSettingsExamId] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [importing, setImporting] = useState(false);
  const importInFlight = useRef(false);
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [feedback, setFeedback] = useState<UploadFeedback | null>(null);
  const [progressById, setProgressById] = useState<Record<string, ImportedExamProgressSummary>>({});
  const [deleteExamId, setDeleteExamId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const deleteCancelRef = useRef<HTMLButtonElement>(null);
  const deleteDialogRef = useRef<HTMLDivElement>(null);
  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    void listImportedExams()
      .then((items) => { if (active) setImportedExams(items); })
      .catch(() => { if (active) setImportError(true); })
      .finally(() => { if (active) setLibraryLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let live = true;
    const refresh = () => { void listPracticeSessions().then(items => {
      if (!live) return;
      const sessions = items.filter(item => item.mode === "exam" && item.sourceId.startsWith("sha256:"));
      setImportSessions(Object.fromEntries(sessions.map(item => [item.sourceId.slice(7), item.session])));
      setPersonalSources(sessions.map(item => ({ hash: item.sourceId.slice(7), answers: Object.keys(item.session.answers).length })));
    }).catch(() => { if (live) setImportError(true); }).finally(() => { if (live) setPersonalSourcesLoading(false); }); };
    refresh();
    window.addEventListener(LOCAL_CHANGED, refresh);
    window.addEventListener(LOCAL_OWNER_CHANGED, refresh);
    return () => {
      live = false;
      window.removeEventListener(LOCAL_CHANGED, refresh);
      window.removeEventListener(LOCAL_OWNER_CHANGED, refresh);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let request = 0;
    const refresh = () => {
      const current = ++request;
      void listExamSessions().then(items => {
        if (active && current === request) { setDefaultSessions(items); setCatalogError(false); }
      }).catch(() => { if (active && current === request) setCatalogError(true); });
    };
    refresh();
    window.addEventListener(LOCAL_CHANGED, refresh);
    window.addEventListener(LOCAL_OWNER_CHANGED, refresh);
    return () => {
      active = false;
      window.removeEventListener(LOCAL_CHANGED, refresh);
      window.removeEventListener(LOCAL_OWNER_CHANGED, refresh);
    };
  }, []);

  useEffect(() => {
    if (source !== "local") return;
    let active = true;
    void Promise.allSettled(importedExams.map(item => getImportedExam(item.id))).then(results => {
      if (!active) return;
      setLocalRecords(Object.fromEntries(results.flatMap(result =>
        result.status === "fulfilled" && result.value ? [[result.value.summary.id, result.value]] : [])));
    });
    return () => { active = false; };
  }, [source, importedExams]);

  useEffect(() => {
    try {
      const requested = new URLSearchParams(window.location.search).get("source");
      const saved = localStorage.getItem("paessed-exams-source-v2");
      // First visit defaults to Default. Later visits remember the user's last choice.
      const initial = requested === "local" || requested === "default" ? requested
        : saved === "local" || saved === "default" ? saved : "default";
      setSource(initial);
      if (requested === "local" || requested === "default") localStorage.setItem("paessed-exams-source-v2", initial);
    } catch { /* Session storage may be unavailable. */ }
    finally { setSourceChosen(true); }
  }, []);

  const selectSource = (next: ExamSource) => {
    setSource(next);
    setSearch("");
    setPage(1);
    setExpandedId(null);
    try { localStorage.setItem("paessed-exams-source-v2", next); } catch { /* Optional preference. */ }
  };

  useEffect(() => {
    setProgressById(Object.fromEntries(importedExams.map((exam) =>
      [exam.id, readImportedExamProgress(exam.id, exam.questionCount)])));
  }, [importedExams, importSessions]);

  useEffect(() => {
    if (!deleteExamId) return;
    if (!deleting) deleteCancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deleting) {
        event.preventDefault();
        setDeleteExamId(null);
        window.requestAnimationFrame(() => deleteTriggerRef.current?.focus());
      }
      if (event.key !== "Tab") return;
      const elements = Array.from(deleteDialogRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
      if (!elements.length) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [deleteExamId, deleting]);

  const closeDelete = () => {
    if (deleting) return;
    setDeleteExamId(null);
    setDeleteError(null);
    window.requestAnimationFrame(() => deleteTriggerRef.current?.focus());
  };

  const confirmDelete = async () => {
    if (!deleteExamId || deleting) return;
    const id = deleteExamId;
    const title = importedExams.find((item) => item.id === id)?.title ?? "Ensayo";
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteImportedExam(id);
      setImportedExams((previous) => previous.filter((item) => item.id !== id));
      setExpandedId(null);
      setSettingsExamId(null);
      setPage(1);
      setDeleteExamId(null);
      setFeedback({ kind: "success", message: "«" + title + "» se eliminó de este navegador junto con su avance." });
      window.requestAnimationFrame(() => document.getElementById("exam-source-local")?.focus());
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "No se pudo eliminar el ensayo.");
    } finally {
      setDeleting(false);
    }
  };

  const selectedForDeletion = importedExams.find((item) => item.id === deleteExamId);
  const defaultRows = buildDefaultRows(defaultSessions);
  const localRows = buildLocalRows(importedExams, localRecords, importSessions);
  const rows = source === "default" ? defaultRows : localRows;
  const term = normalizeSearch(search.trim());
  const matches = rows
    .filter((exam) => !term || normalizeSearch(exam.title + " " + exam.dateLabel + " " + (exam.imported?.fileName ?? "")).includes(term))
    .sort((a, b) => {
      if (sort === "catalog") return 0;
      if (sort === "name") return a.title.localeCompare(b.title, "es");
      if (sort === "score-high" || sort === "score-low") {
        const fraction = (row: ExamRow) => row.completedAt && row.questions.length && !counts(row).answered
          ? counts(row).correct / row.questions.length : null;
        const first = fraction(a), second = fraction(b);
        if (first === null) return second === null ? 0 : 1;
        if (second === null) return -1;
        return sort === "score-high" ? second - first : first - second;
      }
      return sort === "oldest" ? a.dateValue - b.dateValue : b.dateValue - a.dateValue;
    });
  const pageCount = Math.max(1, Math.ceil(matches.length / EXAMS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const visible = matches.slice((currentPage - 1) * EXAMS_PER_PAGE, currentPage * EXAMS_PER_PAGE);
  const emptyLocalDropZone = source === "local" && importedExams.length === 0 && !term && !importError;
  const missingSources = personalSources.filter(item => !importedExams.some(exam => exam.sourceHash === item.hash));
  // A late import notice changes the page origin. Do not project elements through it.
  const stableLayout = !libraryLoading && !personalSourcesLoading && missingSources.length === 0 && !reduceMotion;

  const onDrop = async (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (!file || importInFlight.current) return;
    importInFlight.current = true;
    setImporting(true);
    setFeedback(null);
    try {
      const { importExamFile } = await import("@/components/import-exam");
      const summary = await importExamFile(file);
      setImportedExams(await listImportedExams());
      selectSource("local");
      setSearch("");
      setSort("recent");
      setPage(1);
      sileo.success({ title: "Ensayo importado", description: "«" + summary.title + "» se agregó a tu biblioteca local." });
    } catch (error) {
      setFeedback({ kind: "error", message: error instanceof Error ? error.message : "No se pudo leer el archivo." });
    } finally {
      importInFlight.current = false;
      setImporting(false);
    }
  };

  return (
    <AppShell title="Ensayos" eyebrow="Historial y práctica" wide>
      {!libraryLoading && missingSources.map(item => <section key={item.hash} className="surface mx-auto mb-4 max-w-[1460px] rounded-xl p-4"><h2 className="font-bold">Requiere importar el archivo</h2><p className="mt-2 text-sm text-[var(--muted)]">{item.answers} respuestas guardadas de una fuente personal. Importa el mismo archivo para continuar.</p><p className="mt-2 break-all font-mono text-xs text-[var(--muted)]">{item.hash.slice(0, 16)}…</p><button type="button" className="soft-button mt-3 rounded-xl px-4 py-3 text-sm font-bold" onClick={() => setShowImportPanel(true)}>Importar archivo coincidente</button></section>)}
      <AnimatePresence initial={false} mode={stableLayout ? "popLayout" : "wait"}>
        {!showImportPanel ? (
          <motion.div
            key="exams-home"
            initial={reduceMotion ? false : { opacity: 0, y: stableLayout ? 12 : 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: stableLayout ? -8 : 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={styles.catalog}
          >
        <header className={styles.heading}>
          <div>
            <PageHeadingTransition><h1>Ensayos</h1></PageHeadingTransition>
            <p>Toca un número para ver la pregunta.</p>
          </div>
          <button type="button" className="editorial-button"
            onClick={() => { window.scrollTo({ top: 0, behavior: "instant" }); selectSource("local"); setShowImportPanel(true); }}>
            Importar un ensayo
          </button>
        </header>

        <section aria-label="Filtros de ensayos" className={styles.toolbar}>
          <div role="group" aria-label="Origen de ensayos" className={styles.tabs}>
            {([["default", "Catálogo", defaultRows.length], ["local", "Locales", localRows.length]] as const).map(([id, label, count]) =>
              <button key={id} id={"exam-source-" + id} type="button" aria-pressed={source === id}
                onClick={() => selectSource(id)}>{label} ({count})</button>
            )}
          </div>
          <div className={styles.filters}>
            <label htmlFor="exam-search" className="sr-only">Buscar ensayos</label>
            <input id="exam-search" type="search" value={search} placeholder="Buscar ensayo"
              onChange={event => { setSearch(event.target.value); setPage(1); }} />
            <label htmlFor="exam-sort" className="sr-only">Ordenar ensayos</label>
            <select id="exam-sort" value={sort} onChange={event => { setSort(event.target.value as SortOrder); setPage(1); }}>
              <option value="catalog">{source === "default" ? "Orden del catálogo" : "Orden de la biblioteca"}</option>
              <option value="recent">{source === "default" ? "Admisión más reciente" : "Importados más recientes"}</option>
              <option value="oldest">{source === "default" ? "Admisión más antigua" : "Importados más antiguos"}</option>
              <option value="score-high">Mayor proporción correcta</option>
              <option value="score-low">Menor proporción correcta</option>
              <option value="name">Nombre A-Z</option>
            </select>
          </div>
        </section>

        {!sourceChosen || source === "local" && libraryLoading ? <ExamsListSkeleton /> : <div>
        {visible.length > 0 && <ul aria-label="Estados de las preguntas" className={styles.legend}>
          {Object.entries(stateLabels).map(([state, label]) => <li key={state}><span data-state={state} aria-hidden="true" />{label}</li>)}
        </ul>}
        {catalogError && source === "default" && <p role="alert">No fue posible leer el avance de tus ensayos.</p>}

        {importError && source === "local" && (
          <div role="alert" className="mb-4 flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2.5 text-[12px] text-[var(--text)]">
            <AlertCircle size={16} className="shrink-0 text-amber-500" />
            No fue posible leer la biblioteca local de este navegador.
          </div>
        )}

        {feedback && (
          <div role={feedback.kind === "error" ? "alert" : "status"} className={"mb-4 flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[12px] " + (feedback.kind === "error" ? "border-rose-500/40 bg-rose-500/10" : "border-emerald-500/40 bg-emerald-500/10")}>
            {feedback.kind === "error" ? <AlertCircle size={17} className="shrink-0 text-rose-500" /> : <CheckCircle2 size={17} className="shrink-0 text-emerald-500" />}
            <span className="flex-1 text-[var(--text)]">{feedback.message}</span>
            <button type="button" aria-label="Cerrar mensaje" onClick={() => setFeedback(null)} className="grid h-7 w-7 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-2)]"><X size={15} /></button>
          </div>
        )}

        <section aria-label="Listado de ensayos">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={source} initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={styles.list}>
          <AnimatePresence initial={false} mode="popLayout">
          {visible.length === 0 ? (
            <div
              role={emptyLocalDropZone ? "region" : undefined}
              aria-label={emptyLocalDropZone ? "Zona para importar ensayos locales" : undefined}
              onDragEnter={emptyLocalDropZone ? (event) => { event.preventDefault(); setDragging(true); } : undefined}
              onDragOver={emptyLocalDropZone ? (event) => { event.preventDefault(); event.dataTransfer.dropEffect = "copy"; setDragging(true); } : undefined}
              onDragLeave={emptyLocalDropZone ? (event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); } : undefined}
              onDrop={emptyLocalDropZone ? (event) => { void onDrop(event); } : undefined}
              className={"flex flex-col items-center rounded-[20px] text-center transition-colors duration-200 " +
                (emptyLocalDropZone
                  ? "min-h-[300px] justify-center border-2 border-dashed px-7 py-12 " +
                    (dragging ? "border-[var(--primary)] bg-[var(--primary-soft)] dark:bg-[var(--surface-3)]" : "border-[var(--border-strong)] bg-[var(--surface-2)]/40")
                  : "border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-12")}
            >
              {term ? (
                <>
                  <Search size={23} className="text-[var(--muted)]" />
                  <h2 className="mt-3 text-[16px] font-extrabold">No encontramos ensayos</h2>
                  <p className="mt-1 text-[12px] text-[var(--muted)]">Prueba con otra palabra o vuelve a mostrar todos.</p>
                  <button type="button" onClick={() => { setSearch(""); setPage(1); }} className="soft-button mt-4 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[12px] font-bold">
                    <RotateCcw size={15} /> Limpiar búsqueda
                  </button>
                </>
              ) : (
                <>
                  <FileArchive size={emptyLocalDropZone ? 30 : 23} className={emptyLocalDropZone && dragging ? "text-[var(--primary)]" : "text-[var(--muted)]"} />
                  <h2 className={"mt-3 font-extrabold " + (emptyLocalDropZone ? "text-[20px]" : "text-[16px]")}>
                    {emptyLocalDropZone ? <PendingLabel pending={importing} label="Importando…">{dragging ? "Suelta el archivo aquí" : "Aún no tienes ensayos locales"}</PendingLabel> : source === "local" ? "Aún no tienes ensayos locales" : "Próximamente: ensayos Gold"}
                  </h2>
                  <p className={"mt-1 text-[var(--muted)] " + (emptyLocalDropZone ? "text-[13px]" : "text-[12px]")}>
                    {source === "local" ? "Importa un archivo .paessed, .zip o .json para verlo aquí." : "Los ensayos verificados aparecerán en este catálogo."}
                  </p>
                  {source === "local" && (
                    <button type="button" onClick={() => setShowImportPanel(true)} disabled={importing} className={"soft-button mt-5 inline-flex items-center gap-2 rounded-xl px-5 text-[12px] font-bold disabled:opacity-50 " + (emptyLocalDropZone ? "min-h-11" : "h-10")}>
                      <Upload size={15} /> Importar ensayo
                    </button>
                  )}
                  {emptyLocalDropZone && <p className="mt-3 text-[11px] text-[var(--muted)]">O arrastra y suelta tu archivo en este recuadro.</p>}
                </>
              )}
            </div>
          ) : visible.map((exam) => (
            <motion.div key={exam.id} layout={stableLayout}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.985 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.23, ease: [0.22, 1, 0.36, 1], layout: { type: "spring", stiffness: 320, damping: 34 } }}>
              <ExamCard
                exam={exam}
                record={exam.imported ? localRecords[exam.imported.id] : undefined}
                expanded={expandedId === exam.id}
                progress={exam.imported ? progressById[exam.imported.id] : undefined}
                onToggle={() => setExpandedId((previous) => previous === exam.id ? null : exam.id)}
                onSettings={() => { if (exam.imported) setSettingsExamId(exam.imported.id); }}
                onDelete={(button) => {
                  if (!exam.imported) return;
                  deleteTriggerRef.current = button;
                  setDeleteError(null);
                  setDeleteExamId(exam.imported.id);
                }}
              />
            </motion.div>
          ))}
          </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </section>

        {pageCount > 1 && (
          <nav aria-label="Paginación de ensayos" className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-semibold text-[var(--muted)]">
              Mostrando {(currentPage - 1) * EXAMS_PER_PAGE + 1}–{Math.min(currentPage * EXAMS_PER_PAGE, matches.length)} de {matches.length}
            </span>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Página anterior" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="soft-button grid h-9 w-9 place-items-center rounded-lg disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft size={17} /></button>
              <span className="min-w-14 text-center text-[12px] font-bold tabular-nums text-[var(--text)]">{currentPage} de {pageCount}</span>
              <button type="button" aria-label="Página siguiente" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className="soft-button grid h-9 w-9 place-items-center rounded-lg disabled:cursor-not-allowed disabled:opacity-40"><ChevronRight size={17} /></button>
            </div>
          </nav>
        )}

        {source === "local" && importedExams.length > 0 && <button
          type="button"
          onClick={() => setShowImportPanel(true)}
          aria-label="Arrastrar un ensayo para importar"
          onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
          onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = "copy"; setDragging(true); }}
          onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
          onDrop={(event) => { void onDrop(event); }}
          className={"mt-5 flex min-h-[75px] w-full items-center gap-3 rounded-[16px] border border-dashed p-4 text-left transition-colors duration-150 hover:border-[var(--primary)] " + (dragging ? "border-[var(--primary)] bg-[var(--primary-soft)] dark:bg-[var(--surface-3)]" : "border-[var(--border-strong)] bg-[var(--surface-2)]/40")}
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
            <FileArchive size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold text-[var(--text)]">
              <PendingLabel pending={importing} label="Importando…">{dragging ? "Suelta el archivo aquí" : "¿Ya tienes un ensayo? Arrástralo aquí"}</PendingLabel>
            </p>
            <p className="mt-0.5 text-[11px] leading-4 text-[var(--muted)]">
              Formatos .paessed, .zip o .json · Se guarda en este navegador
            </p>
          </div>
        </button>}
        </div>}
          </motion.div>
        ) : (
          <motion.div
            key="exams-import"
            initial={reduceMotion ? false : { opacity: 0, y: stableLayout ? 14 : 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: stableLayout ? 12 : 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={styles.catalog}
          >
            <ImportExamPanel
              embedded
              animateHeading={stableLayout}
              onBack={() => {
                setShowImportPanel(false);
                void listImportedExams().then(setImportedExams).catch(() => setImportError(true));
              }}
              onImported={() => {
                void listImportedExams().then((items) => {
                  setImportedExams(items);
                  selectSource("local");
                  setSearch("");
                  setSort("recent");
                  setPage(1);
                }).catch(() => setImportError(true));
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      {settingsExamId && (
        <ExamSettingsDialog
          examId={settingsExamId}
          onClose={() => setSettingsExamId(null)}
          onSaved={async () => { setImportedExams(await listImportedExams()); }}
        />
      )}
      <AnimatePresence initial={false}>
        {selectedForDeletion && (
          <motion.div key="delete-local-exam" className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}>
            <button type="button" aria-label="Cerrar confirmación de eliminación" disabled={deleting}
              onClick={closeDelete} className="absolute inset-0 cursor-default bg-slate-950/60 backdrop-blur-[3px]" />
            <motion.div ref={deleteDialogRef} role="alertdialog" aria-modal="true"
              aria-labelledby="delete-exam-title" aria-describedby="delete-exam-description"
              initial={reduceMotion ? false : { y: 15, scale: 0.965 }}
              animate={{ y: 0, scale: 1 }} exit={reduceMotion ? {} : { y: 9, scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[430px] rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--text)] shadow-2xl sm:p-6">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <Trash2 size={21} />
              </div>
              <h2 id="delete-exam-title" className="text-[21px] font-extrabold tracking-[-.03em]">¿Eliminar este ensayo?</h2>
              <p className="mt-1 break-words text-[13px] font-bold">{selectedForDeletion.title}</p>
              <p id="delete-exam-description" className="mt-3 text-[12px] leading-5 text-[var(--muted)]">
                Tamaño: {formatFileSize(selectedForDeletion.fileSizeBytes)} · {selectedForDeletion.questionCount} preguntas.
                Se borrarán el archivo, las respuestas, las marcas y los dibujos guardados en este navegador.
                Esta acción no se puede deshacer.
              </p>
              {deleteError && <p role="alert" className="mt-3 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-600 dark:text-rose-400">{deleteError}</p>}
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button ref={deleteCancelRef} type="button" disabled={deleting} onClick={closeDelete}
                  className="soft-button min-h-11 rounded-xl px-4 text-[12px] font-bold disabled:opacity-40">
                  Cancelar
                </button>
                <button type="button" disabled={deleting} onClick={() => { void confirmDelete(); }}
                  className="min-h-11 rounded-xl bg-rose-600 px-4 text-[12px] font-extrabold text-white transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:cursor-wait disabled:opacity-60">
                  {deleting ? "Eliminando…" : "Eliminar definitivamente"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
