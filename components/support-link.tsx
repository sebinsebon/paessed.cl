// Donations are paused until a payment flow can protect the recipient’s personal information.
export const repositoryUrl = "https://github.com/sebinsebon/paessed.cl";

// Keep existing consumers buildable without exposing a payment link.
export function SupportLink(_props: { className?: string }) {
  return null;
}
