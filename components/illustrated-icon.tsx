/** Local Streamline Flex Color navigation and Microsoft Fluent Flat illustrations, recolored for PAESSED.
 * Credits: /paessed-icons/credits.html.
 */
export type IllustratedIconName = "home" | "learn" | "exams" | "playground" | "profile" | "target" | "rocket";

export function IllustratedIcon({ name, size = 28, className }: {
  name: IllustratedIconName;
  size?: number;
  className?: string;
}) {
  return <img src={`/paessed-icons/${name}.svg`} alt="" aria-hidden="true" width={size} height={size}
    className={`shrink-0 object-contain ${className ?? ""}`} draggable={false} />;
}
