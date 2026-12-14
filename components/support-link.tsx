import { Heart } from "lucide-react";

export const repositoryUrl = "https://github.com/sebinsebon/paessed.cl";

export function SupportLink({ className }: { className?: string }) {
  return <a className={className} href="https://fintoc.me/sebinsebon" target="_blank" rel="noopener noreferrer"
    title="Apoyar a Paessed con una donación voluntaria en Fintoc">
    <Heart size={19} aria-hidden="true" />Apoyar
  </a>;
}
