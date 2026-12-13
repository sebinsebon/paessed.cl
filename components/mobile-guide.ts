/** Place the guide on the edge that leaves the most of the target visible.
 * The page and the question paper scroll independently. Fixed controls never move. */
export function placeMobileGuide(target: HTMLElement, panel: HTMLElement, scroll: Element | null) {
  const gap = 16;
  const height = window.innerHeight;
  const rect = target.getBoundingClientRect();
  const page = scroll === document.scrollingElement;
  const bounds = scroll && !page ? scroll.getBoundingClientRect() : null;
  const top = bounds?.top ?? 0;
  const bottom = bounds?.bottom ?? (page ? document.querySelector(".study-mobile")?.getBoundingClientRect().top : height) ?? height;
  const current = scroll?.scrollTop ?? 0;
  const limit = scroll ? scroll.scrollHeight - scroll.clientHeight : 0;
  const cardHeight = panel.offsetHeight;
  const candidates = [false, true].map(above => {
    const cardTop = above ? 12 : height - cardHeight - 12;
    const start = Math.max(top, above ? cardTop + cardHeight + gap : 0) + 6;
    const end = Math.min(bottom, above ? height : cardTop - gap) - 6;
    const ideal = start + Math.max(0, (end - start - rect.height) / 2);
    const offset = Math.max(0, Math.min(limit, Math.round(current + rect.top - ideal)));
    const shift = current - offset;
    const visibleTop = Math.max(start, rect.top + shift);
    const visibleBottom = Math.min(end, rect.bottom + shift);
    return { cardTop, offset, visibleTop, visibleBottom, visible: visibleBottom - visibleTop };
  });
  const best = candidates[1].visible > candidates[0].visible + 0.5 ? candidates[1] : candidates[0];
  if (scroll && current !== best.offset) scroll.scrollTop = best.offset;
  return {
    cardTop: best.cardTop,
    top: Math.max(3, best.visibleTop - 6),
    bottom: Math.min(height - 3, best.visibleBottom + 6),
    left: Math.max(3, rect.left - 6),
    right: Math.min(window.innerWidth - 3, rect.right + 6),
  };
}
