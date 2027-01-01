import katex from "@/lib/paessed-runtime/katex.js";
import { splitPublicMath } from "@/lib/public-math";
import styles from "./resources.module.css";

// The same bundled KaTeX used by the study app. Render at SSR as well as in
// interactive questions; only explicit delimiters are parsed (CLP $ is prose).
export function MathText({ text }: { text: string }) {
  return <>{splitPublicMath(text).map((part, i) => part.math
    ? <span key={i} className={styles.math} dangerouslySetInnerHTML={{ __html: katex.renderToString("\\displaystyle " + part.text, { throwOnError: true, trust: false, output: "htmlAndMathml" }) }} />
    : part.text)}</>;
}
