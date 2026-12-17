// Measure actual buttons, including after font loads, zoom, wrapping and direction changes.
// The SVG is decorative. Names and dependencies also appear in the HTML.
function pathBetween(from, to, vertical, reverse, skip) {
  const box = element => {
    const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = element;
    return vertical ? [y, x, h, w] : [x, y, w, h];
  };
  const [a, b, w, h] = box(from);
  const [c, d, u, v] = box(to);
  const x = reverse ? a : a + w;
  const y = b + h / 2;
  const end = reverse ? c + u : c;
  const target = d + v / 2;
  const point = (main, cross) => vertical ? `${cross},${main}` : `${main},${cross}`;
  if (skip) {
    // Older predecessors bypass intervening stops along the outside rail.
    const delta = reverse ? -14 : 14;
    const gutter = vertical ? 9 : from.parentElement.offsetHeight - 10;
    return `M${point(x, y)} L${point(x + delta, y)} L${point(x + delta, gutter)}
      L${point(end - delta, gutter)} L${point(end - delta, target)} L${point(end, target)}`;
  }
  const turn = (end - x) * 0.62;
  return `M${point(x, y)} C${point(x + turn, y)} ${point(end - turn, target)} ${point(end, target)}`;
}

class FinixMap extends HTMLElement {
  #frame;
  // Changing orientation can itself change the observed sizes. Do it after
  // the current resize delivery, and coalesce all the affected buttons.
  #resize = new ResizeObserver(() => {
    cancelAnimationFrame(this.#frame);
    this.#frame = requestAnimationFrame(() => this.draw());
  });

  connectedCallback() {
    this.#resize.observe(this);
    for (const child of this.children) this.#resize.observe(child);
    this.draw();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this.#frame);
    this.#resize.disconnect();
  }

  draw() {
    const style = getComputedStyle(this);
    const vertical = style.getPropertyValue('--vertical').trim() === '1';
    this.toggleAttribute('data-vertical', vertical);
    if (!this.offsetWidth || (vertical && this.hasAttribute('data-wide'))) return;
    const reverse = !vertical && style.direction === 'rtl';
    for (const path of this.querySelectorAll('path[data-from]')) {
      const from = this.querySelector(`[data-id="${path.dataset.from}"]`);
      const to = this.querySelector(`[data-id="${path.dataset.to}"]`);
      const skip = to.dataset.layer - from.dataset.layer > 1;
      path.setAttribute('d', pathBetween(from, to, vertical, reverse, skip));
      const mid = path.getTotalLength() / 2;
      const { x, y } = path.getPointAtLength(mid);
      const next = path.getPointAtLength(mid + 1);
      const angle = Math.atan2(next.y - y, next.x - x) * 180 / Math.PI;
      path.nextElementSibling.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
    }
  }
}

// Explicit opt-in keeps the production build independent of side-effect imports.
export function registerFinixMap() {
  if (!customElements.get('finix-map')) customElements.define('finix-map', FinixMap);
}
