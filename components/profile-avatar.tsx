import { UserRound } from "lucide-react";

export function ProfileAvatar({ name, large = false }: { name?: string | null; large?: boolean }) {
  const words = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : ""]
    .map(word => Array.from(word || "")[0] ?? "").join("").toLocaleUpperCase("es-CL");
  return <span aria-hidden="true" className={`inline-grid shrink-0 place-items-center bg-[var(--primary-soft)] font-extrabold text-orange-800 ring-1 ring-inset ring-orange-500/25 [html.dark_&]:text-orange-300 ${large ? "size-16 rounded-[20px] text-2xl sm:size-20 sm:text-3xl" : "size-8 rounded-[10px] text-[12px]"}`}>
    {initials || <UserRound size={large ? 34 : 17} strokeWidth={2.2} />}
  </span>;
}
