const theme = document.querySelector('#theme');
const root = document.documentElement;
function setTheme(light) {
  root.dataset.theme = light ? 'light' : 'dark';
  theme.textContent = light ? '☾' : '☀';
  theme.title = 'Switch to ' + (light ? 'dark' : 'light') + ' mode';
  theme.setAttribute('aria-label', theme.title);
}
setTheme(root.dataset.theme === 'light');
theme.onclick = () => {
  setTheme(root.dataset.theme !== 'light');
  try { localStorage.setItem('portfolioTheme', root.dataset.theme); } catch {}
};

