import { ImportedExamViewer } from "@/components/imported-exam-viewer";

export default async function ExamPage({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pregunta?: string; repetir?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const position = Number(query.pregunta) - 1;
  const initialIndex = Number.isInteger(position) && position >= 0 ? position : undefined;
  return <ImportedExamViewer key={JSON.stringify([id, query.repetir, initialIndex])}
    id={id} initialIndex={initialIndex} repeat={query.repetir === "1"} />;
}
