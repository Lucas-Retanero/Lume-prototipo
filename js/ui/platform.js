function chooseView(value) {
  document.body.dataset.view = value;
  document
    .querySelectorAll('[data-mode]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === value)));
  try {
    localStorage.setItem('lume.view', value);
  } catch {}
}
let initialView = window.matchMedia('(min-width: 900px)').matches ? 'web' : 'mobile';
try {
  let pref = localStorage.getItem('lume.view');
  if (['mobile', 'web', 'desktop'].includes(pref)) initialView = pref;
} catch {}
chooseView(initialView);
document.querySelector('.switch').addEventListener('click', (e) => {
  let b = e.target.closest('[data-mode]');
  if (b) chooseView(b.dataset.mode);
});
