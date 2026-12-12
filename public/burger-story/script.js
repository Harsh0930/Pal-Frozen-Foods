export function initBurgerStory(root) {
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const images = Array(257);
  let target = 0, current = 0, painted = -1, raf = 0, active = true, started = false, next = 0;
  const path = (n) => new URL(`../images/burger-explode/ezgif-frame-${String(n + 1).padStart(3, '0')}.jpg`, import.meta.url).href;
  function draw(index) {
    const img = images[index];
    if (!img?.complete || !img.naturalWidth) return;
    const w = canvas.width, h = canvas.height;
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    ctx.fillStyle = '#171717'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, (w - img.naturalWidth * scale) / 2, (h - img.naturalHeight * scale) / 2, img.naturalWidth * scale, img.naturalHeight * scale);
    painted = index;
  }
  function resize() {
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr);
    painted = -1; schedule();
  }
  function tick() {
    raf = 0;
    current = reduced.matches ? 0 : current + (target - current) * 0.12;
    if (Math.abs(target - current) < 0.05) current = target;
    let index = Math.round(current);
    if (!images[index]?.naturalWidth) {
      for (let distance = 1; distance < 257; distance++) {
        const candidate = [index - distance, index + distance].find((i) => i >= 0 && i < 257 && images[i]?.naturalWidth);
        if (candidate !== undefined) { index = candidate; break; }
      }
    }
    if (index !== painted) draw(index);
    if (current !== target && !reduced.matches) schedule();
  }
  function schedule() { if (active && !raf) raf = requestAnimationFrame(tick); }
  function update() {
    const rect = root.getBoundingClientRect();
    target = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - innerHeight))) * 256;
    schedule();
  }
  function preload() {
    if (started) return; started = true;
    const load = () => {
      if (!active || next >= (reduced.matches ? 1 : 257)) return;
      const index = next++, img = new Image(); images[index] = img;
      img.onload = () => { schedule(); load(); }; img.onerror = load; img.src = path(index);
    };
    for (let i = 0; i < 4; i++) load();
  }
  const observer = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { preload(); update(); } }, { rootMargin: '1000px' });
  function motionChange() { if (!reduced.matches && started && next < 257) { started = false; preload(); } update(); }
  observer.observe(root); window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', resize); reduced.addEventListener('change', motionChange);
  resize(); update();
  return () => { active = false; observer.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('scroll', update); window.removeEventListener('resize', resize); reduced.removeEventListener('change', motionChange); };
}

const standalone = document.querySelector('[data-burger-standalone]');
if (standalone) {
  initBurgerStory(standalone);
  const nav = document.querySelector('.story-nav');
  const updateNav = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', updateNav, { passive: true }); updateNav();
}
