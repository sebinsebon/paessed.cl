"use client";

import { Palette, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const KEY = "paessed-fondo";
/* Cada campo se publica como variable CSS en <html>; glass.css usa la del tema activo. */
const themes = [
  { title: "Modo oscuro", fields: [["--bg-oscuro", "Fondo", "#171717"], ["--grid-oscuro", "Cuadrícula", "#ffffff"]] },
  { title: "Modo claro", fields: [["--bg-claro", "Fondo", "#faf9f6"], ["--grid-claro", "Cuadrícula", "#1e1914"]] },
] as const;

type Colors = Record<string, string>;

function read(): Colors {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}

function apply(colors: Colors) {
  const root = document.documentElement;
  for (const theme of themes) for (const [name] of theme.fields) {
    if (colors[name]) root.style.setProperty(name, colors[name]);
    else root.style.removeProperty(name);
  }
  // Un color de cuadrícula elegido a mano se dibuja más marcado, para que se note.
  root.toggleAttribute("data-grid-claro", Boolean(colors["--grid-claro"]));
  root.toggleAttribute("data-grid-oscuro", Boolean(colors["--grid-oscuro"]));
}

/** Herramienta del modo local, como «Modo demo»: probar colores de fondo y cuadrícula. */
export function FondoEditor() {
  const [open, setOpen] = useState(false);
  const [colors, setColors] = useState<Colors>({});

  useEffect(() => { apply(read()); }, []);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const save = (next: Colors) => {
    setColors(next);
    apply(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Los colores duran lo que dure la pestaña. */ }
  };

  return <>
    <button type="button" className="demo-toggle" aria-label="Colores del fondo" aria-expanded={open}
      onClick={() => { setColors(read()); setOpen(!open); }}><Palette size={19}/><span>Colores del fondo</span></button>
    {open && createPortal(<div role="dialog" aria-label="Colores del fondo" className="fondo-editor">
      <header><strong>Colores del fondo</strong><button type="button" aria-label="Cerrar" onClick={() => setOpen(false)}><X size={16}/></button></header>
      {themes.map(theme => <fieldset key={theme.title}>
        <legend>{theme.title}</legend>
        {theme.fields.map(([name, label, initial]) => <label key={name}>{label}
          <input type="color" value={colors[name] ?? initial} onChange={event => save({ ...colors, [name]: event.target.value })}/>
        </label>)}
      </fieldset>)}
      <button type="button" className="fondo-reset" onClick={() => save({})}>Volver a los originales</button>
    </div>, document.body)}
  </>;
}
