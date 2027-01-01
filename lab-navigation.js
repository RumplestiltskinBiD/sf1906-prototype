// One registry for the published laboratories. Separate pages retain their
// existing renderer, state, deep links, printed output and browser history.
export const LAB_PAGES = Object.freeze([
  { id: 'tiles', label: 'Тайлы', href: 'physical-tile-lab.html?batch=all&nav=1&v=42' },
  { id: 'goals', label: 'Карты целей', href: 'physical-goal-lab.html?nav=1&v=35' },
  { id: 'partners', label: 'Партнёры', href: 'physical-partnership-lab.html?nav=1&v=14' },
  { id: 'icons', label: 'Иконки', href: 'physical-icon-lab.html?nav=1&v=35' },
  { id: 'map', label: 'Редактор карты', href: 'physical-map-lab.html?nav=1', title: 'Отдельный редактор физических мест, не актуальная игровая карта' },
  { id: 'catastrophe', label: 'Катастрофа', href: 'catastrophe.html?nav=1&v=recovery44', title: 'Отдельная экспериментальная лаборатория Phase II' },
  { id: 'geography', label: 'География (архив)', href: 'physical-geographic-requirement-lab.html?nav=1&v=35', title: 'Отложенный эксперимент с мини-картами на тайлах' },
].map(Object.freeze));

export function mountLabNavigation(nav) {
  const d = nav.ownerDocument;
  const inner = d.createElement('div');
  inner.className = 'lab-nav-inner';
  for (const page of LAB_PAGES) {
    const link = d.createElement('a');
    link.href = page.href;
    link.textContent = page.label;
    if (page.title) link.title = page.title;
    if (nav.dataset.current === page.id) {
      link.setAttribute('aria-current', 'page');
      // Keep the current deep link/filter if the user activates this tab.
      link.href = d.location.href;
      link.addEventListener('click', event => {
        if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) event.preventDefault();
      });
    }
    inner.append(link);
  }
  nav.replaceChildren(inner);
}
if (typeof document !== 'undefined') {
  document.querySelectorAll('nav[data-lab-navigation]').forEach(mountLabNavigation);
}
