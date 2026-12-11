import { scopedStorageKey, devSandboxActive } from "./sync/local.ts";
import { personalSourceHash } from "./personal-source.ts";

export type ImportedExamSummary = {
  sourceHash?: string;
  id: string;
  title: string;
  fileName: string;
  fileSizeBytes?: number;
  questionCount: number;
  idCount: number;
  answerCount: number;
  verifiedAnswerCount?: number;
  curriculumCount?: number;
  curriculumPendingCount?: number;
  curriculumDoubtfulCount?: number;
  assetCount: number;
  referencedAssetCount: number;
  importedAt: string;
  sourceKind: "paessed" | "zip" | "json";
  issues: string[];
  preview: Array<{ id: string; text: string }>;
};

export type ImportedExamRecord = {
  summary: ImportedExamSummary;
  finalJson: unknown;
  archive?: Blob;
};

// WebKit on Windows cannot reliably persist Blob/File data in IndexedDB.
// Keep binary bytes in storage and restore the public Blob API at the boundary.
// Existing records with a Blob remain readable without a database migration.
type StoredImportedExam = Omit<ImportedExamRecord, "archive"> & { archive?: Blob | ArrayBuffer; archiveType?: string };
function restored(record: StoredImportedExam): ImportedExamRecord {
  const { archiveType, ...value } = record;
  return { ...value, archive: value.archive instanceof ArrayBuffer ? new Blob([value.archive], { type: archiveType }) : value.archive };
}
function archiveSize(record: StoredImportedExam): number | undefined {
  return record.archive instanceof ArrayBuffer ? record.archive.byteLength : record.archive?.size;
}

function refreshed(record:ImportedExamRecord):ImportedExamRecord {
  const data=record.finalJson as {format?:unknown;questions?:Array<{answer?:{label?:unknown;status?:unknown};curriculum?:{eje?:unknown;subeje?:unknown;en_temario?:unknown}}>};
  if(data?.format!=='paessed-benchmark'||!Array.isArray(data.questions))return record;
  const questions=data.questions;
  return {...record,summary:{...record.summary,
    answerCount:questions.filter(q=>typeof q.answer?.label==='string'&&q.answer.label.length>0).length,
    verifiedAnswerCount:questions.filter(q=>typeof q.answer?.label==='string'&&q.answer.status==='verified').length,
    curriculumCount:questions.filter(q=>typeof q.curriculum?.eje==='string'&&typeof q.curriculum.subeje==='string').length,
    curriculumPendingCount:questions.filter(q=>!q.curriculum?.eje||!q.curriculum?.subeje).length,
    curriculumDoubtfulCount:questions.filter(q=>!!q.curriculum?.eje&&q.curriculum.en_temario==='dudoso').length,
  }};
}

const DB_NAME = "paessed-local";
const DB_VERSION = 1;
const STORE = "imported-exams";
export const IMPORTED_EXAM_PROGRESS_PREFIX = "paessed-imported-essay-progress-v1-";

export type ImportedExamProgressSummary = {
  answeredCount: number;
  status: "not-started" | "in-progress" | "all-answered" | "completed";
  completedAt?: string;
};

export function readImportedExamAnswers(id: string, questionCount: number): {
  answers: Record<string, string>; completedAt?: string; pendingRestore?: boolean;
} {
  try {
    const raw = localStorage.getItem(scopedStorageKey(IMPORTED_EXAM_PROGRESS_PREFIX + id));
    const saved = JSON.parse(raw ?? "null");
    const completedAt = typeof saved?.completedAt === "string" && Number.isFinite(Date.parse(saved.completedAt))
      ? saved.completedAt : undefined;
    const snapshot = (completedAt && saved?.submittedAnswers) || saved?.answers;
    const answers = Object.fromEntries(Object.entries(snapshot ?? {}).filter(([index, answer]) =>
      /^\d+$/.test(index) && Number(index) < questionCount && typeof answer === "string" && answer.length > 0
    )) as Record<string, string>;
    return { answers, completedAt, pendingRestore: typeof saved?.pendingRestore === "string" };
  } catch {
    return { answers: {} };
  }
}

export function readImportedExamProgress(id: string, questionCount: number): ImportedExamProgressSummary {
  const { answers, completedAt } = readImportedExamAnswers(id, questionCount);
  const answeredCount = Object.keys(answers).length;
  const status = completedAt ? "completed"
    : answeredCount === 0 ? "not-started"
    : answeredCount >= questionCount ? "all-answered" : "in-progress";
  return { answeredCount, status, completedAt };
}


function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(`${devSandboxActive() ? "paessed-dev:" : ""}${DB_NAME}`, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) {
        database.createObjectStore(STORE, { keyPath: "summary.id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("No se pudo abrir IndexedDB."));
  });
}

export async function saveImportedExam(record: ImportedExamRecord): Promise<void> {
  const sourceHash = await personalSourceHash(record);
  const value: StoredImportedExam = { ...refreshed(record), summary: { ...refreshed(record).summary, sourceHash }, archive: record.archive ? await record.archive.arrayBuffer() : undefined, archiveType: record.archive?.type };
  const database = await openDatabase();
  try { await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE, "readwrite");
    transaction.objectStore(STORE).put(value);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("No se pudo guardar el ensayo."));
    transaction.onabort = () => reject(transaction.error ?? new Error("No se pudo guardar el ensayo."));
  }); } finally { database.close(); }
}

export async function listImportedExams(): Promise<ImportedExamSummary[]> {
  const database = await openDatabase();
  const records = await new Promise<StoredImportedExam[]>((resolve, reject) => {
    const transaction = database.transaction(STORE, "readonly");
    const request = transaction.objectStore(STORE).getAll();
    request.onsuccess = () => resolve(request.result as StoredImportedExam[]);
    request.onerror = () => reject(request.error ?? new Error("No se pudieron leer los ensayos importados."));
  });
  database.close();
  return records.map((record) => {
    const summary = refreshed(restored(record)).summary;
    return { ...summary, fileSizeBytes: summary.fileSizeBytes ?? archiveSize(record) };
  }).sort((a, b) => b.importedAt.localeCompare(a.importedAt));
}

export async function getImportedExam(id: string): Promise<ImportedExamRecord | null> {
  const database = await openDatabase();
  const record = await new Promise<StoredImportedExam | undefined>((resolve, reject) => {
    const transaction = database.transaction(STORE, "readonly");
    const request = transaction.objectStore(STORE).get(id);
    request.onsuccess = () => resolve(request.result as StoredImportedExam | undefined);
    request.onerror = () => reject(request.error ?? new Error("No se pudo leer el ensayo importado."));
  });
  database.close();
  return record ? refreshed(restored(record)) : null;
}

export async function deleteImportedExam(id: string): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE, "readwrite");
      transaction.objectStore(STORE).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("No se pudo eliminar el ensayo."));
      transaction.onabort = () => reject(transaction.error ?? new Error("La eliminación fue cancelada."));
    });
  } finally {
    database.close();
  }
  // Delete the corresponding answers, bookmarks and drawings after the package is gone.
  try { localStorage.removeItem(scopedStorageKey(IMPORTED_EXAM_PROGRESS_PREFIX + id)); } catch { /* Storage may be unavailable. */ }
}

export type ImportedExamStorageUsage = {
  id: string;
  title: string;
  fileName: string;
  importedAt: string;
  questionCount: number;
  archiveBytes: number;
  estimatedBytes: number;
};

function utf8Size(value: unknown): number {
  try { return new TextEncoder().encode(JSON.stringify(value) ?? "").byteLength; }
  catch { return 0; }
}

/** Estimate bytes actually represented by each stored record, not just source file size. */
export async function listImportedExamStorageUsage(): Promise<ImportedExamStorageUsage[]> {
  const database = await openDatabase();
  let records: StoredImportedExam[];
  try {
    records = await new Promise<StoredImportedExam[]>((resolve, reject) => {
      const transaction = database.transaction(STORE, "readonly");
      const request = transaction.objectStore(STORE).getAll();
      request.onsuccess = () => resolve(request.result as StoredImportedExam[]);
      request.onerror = () => reject(request.error ?? new Error("No se pudo medir la biblioteca local."));
    });
  } finally {
    database.close();
  }
  return records.map((record) => {
    const archiveBytes = archiveSize(record) ?? 0;
    return {
      id: record.summary.id,
      title: record.summary.title,
      fileName: record.summary.fileName,
      importedAt: record.summary.importedAt,
      questionCount: record.summary.questionCount,
      archiveBytes,
      estimatedBytes: archiveBytes + utf8Size(record.finalJson) + utf8Size(record.summary),
    };
  }).sort((a, b) => b.estimatedBytes - a.estimatedBytes);
}
