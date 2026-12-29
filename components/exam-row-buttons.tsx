import type { ButtonHTMLAttributes } from "react";
import { Button, Glass } from "glisse";
import { ChevronDown } from "lucide-react";

export function DetailsButton({ open, ...props }: { open: boolean } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  return <Button {...props} type="button" className="exam-more" aria-expanded={open}>
    Detalles <ChevronDown size={16} className={open ? "rotate-180" : ""} />
  </Button>;
}

/** Vidrio naranjo detrás de un enlace: se ve como botón de Glisse y sigue siendo enlace. */
export function ActionGlass() {
  return <Glass interactive tint="rgb(255 130 45 / .34)" className="exam-go" aria-hidden="true" />;
}
