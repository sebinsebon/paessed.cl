// Dialogs and their underlying study session can unmount in either order.
let locks = 0;
let overflow = "";
let gutter = "";

export function lockPageScroll() {
  if (locks++ === 0) {
    overflow = document.body.style.overflow;
    gutter = document.documentElement.style.scrollbarGutter;
    document.body.style.overflow = "hidden";
    document.documentElement.style.scrollbarGutter = "auto";
  }
  return () => {
    if (--locks === 0) {
      document.body.style.overflow = overflow;
      document.documentElement.style.scrollbarGutter = gutter;
    }
  };
}
