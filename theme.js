const theme = document.querySelector('#theme');
const root = document.documentElement;
function setTheme(light) {
  root.dataset.theme = light ? 'light' : 'dark';
  theme.textContent = light ? '☾' : '☀';
  theme.title = 'Switch to ' + (light ? 'dark' : 'light') + ' mode';
  theme.setAttribute('aria-label', theme.title);
}
setTheme(root.dataset.theme === 'light');
let switching = false;
theme.onclick = async () => {
  if (switching) return;
  const light = root.dataset.theme !== 'light';
  const apply = () => {
    setTheme(light);
    try { localStorage.setItem('portfolioTheme', root.dataset.theme); } catch {}
  };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply();
    return;
  }
  const rect = theme.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
  root.style.setProperty('--reveal-origin', x + 'px ' + y + 'px');
  root.style.setProperty('--reveal-radius', radius + 'px');
  switching = true;
  root.classList.add('switching');
  try {
    const transition = document.startViewTransition(apply);
    await transition.finished;
  } catch {
    apply();
  } finally {
    root.classList.remove('switching');
    switching = false;
  }
};
