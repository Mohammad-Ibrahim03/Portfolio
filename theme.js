const theme = document.querySelector('#theme');
const root = document.documentElement;
function setTheme(light) {
  root.dataset.theme = light ? 'light' : 'dark';
  theme.textContent = light ? '☾' : '☀';
  theme.title = tr(light ? 'Switch to dark mode' : 'Switch to light mode');
  theme.setAttribute('aria-label', theme.title);
}
setTheme(root.dataset.theme === 'light');
// Cache a soft cloud mask. Animate its size, never the page contents.
let smokeMask;
function makeSmokeMask() {
  const canvas = document.createElement('canvas');
  const size = canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(size, size);
  const field = new Float32Array(size * size);
  const smooth = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  // Layer broad wisps and fine variations at successively smaller scales.
  for (let cells = 6, weight = .23; cells <= 96; cells *= 2, weight *= .59) {
    const stride = cells + 1;
    const grid = Float32Array.from({length: stride ** 2}, () => Math.random() * 2 - 1);
    for (let y = 0; y < size; y++) {
      const v = y * cells / size;
      const fy = smooth(v % 1);
      for (let x = 0; x < size; x++) {
        const u = x * cells / size;
        const i = Math.floor(v) * stride + Math.floor(u);
        const fx = smooth(u % 1);
        field[y * size + x] += weight * mix(mix(grid[i], grid[i+1], fx),
          mix(grid[i+stride], grid[i+stride+1], fx), fy);
      }
    }
  }
  for (let i = 0; i < field.length; i++) {
    const distance = Math.hypot(i % size - 256, Math.floor(i / size) - 256) / 256;
    const edge = Math.max(.61, .71 + field[i]);
    const opacity = Math.min((edge - distance) / .24 + .5, (1 - distance) / .14);
    pixels.data[i * 4 + 3] = 255 * smooth(Math.max(0, Math.min(1, opacity)));
  }
  ctx.putImageData(pixels, 0, 0);
  return 'url("' + canvas.toDataURL() + '")';
}
let switching = false;
theme.onclick = async () => {
  if (switching) return;
  const light = root.dataset.theme !== 'light';
  const apply = () => {
    setTheme(light);
    try { localStorage.setItem('portfolioTheme', root.dataset.theme); } catch {}
  };
  if (!document.startViewTransition || !CSS.supports('mask-size','cover') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply();
    return;
  }
  const rect = theme.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
  switching = true;
  root.classList.add('switching');
  try {
    smokeMask ??= makeSmokeMask();
    root.style.setProperty('--smoke', smokeMask);
    root.style.setProperty('--origin-x', x + 'px');
    root.style.setProperty('--origin-y', y + 'px');
    root.style.setProperty('--extent', radius * 2.1 + 'px');
    const transition = document.startViewTransition(apply);
    await transition.finished;
  } catch {
    apply();
  } finally {
    root.classList.remove('switching');
    root.style.removeProperty('--smoke');
    switching = false;
  }
};

document.addEventListener('languagechange',()=>setTheme(root.dataset.theme==='light'));
