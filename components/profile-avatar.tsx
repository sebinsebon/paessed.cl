import { UserRound } from "lucide-react";

export function ProfileAvatar({ name, large = false }: { name?: string | null; large?: boolean }) {
  const words = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : ""]
    .map(word => Array.from(word || "")[0] ?? "").join("").toLocaleUpperCase("es-CL");
  return <span aria-hidden="true" className={`inline-grid shrink-0 place-items-center bg-[var(--surface-3)] font-extrabold text-[var(--text)] ${large ? "size-12 rounded-full text-xl sm:size-16 sm:text-2xl" : "size-8 rounded-[10px] text-[12px]"}`}>
    {initials || <UserRound size={large ? 34 : 17} strokeWidth={2.2} />}
  </span>;
}
