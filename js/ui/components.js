const assets = {
  normal: 'assets/mascots/vermelho/normal.svg',
  feliz: 'assets/mascots/vermelho/feliz.svg',
  duvida: 'assets/mascots/vermelho/duvida.svg',
  sono: 'assets/mascots/vermelho/sono.svg',
  triste: 'assets/mascots/vermelho/triste.svg',
  alerta: 'assets/mascots/vermelho/alerta.svg',
  branco: 'assets/mascots/branco/normal.svg',
  acolher: 'assets/mascots/branco/feliz.svg',
  privado: 'assets/mascots/branco/sono.svg',
};
const $ = (s) => document.querySelector(s),
  E = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
const icon = (k) =>
  '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  (paths[k] || paths.grid) +
  '"/></svg>';
const brand =
  '<span class="brand"><img class="brand-lumi" src="' +
  assets.normal +
  '" alt="" aria-hidden="true">Lume</span>';
const art = (k, c = 'mascenter') =>
  '<img alt="Lumi, mascote do Lume" class="lumi ' + c + '" src="' + assets[k] + '">';
const act = (text, to, cls = 'primary') =>
  '<button type="button" class="' + cls + '" data-go="' + E(to) + '">' + text + '</button>';
const row = (name, sub, to, ic = 'grid') =>
  act(
    icon(ic) +
      '<span class="main"><strong>' +
      E(name) +
      '</strong><small>' +
      E(sub) +
      '</small></span><span class="end">›</span>',
    to,
    'row',
  );
const tile = (name, to, ic) => act(icon(ic) + E(name), to, 'tile');
const btn = (name, cmd, cls = 'outline') =>
  '<button type="button" class="' + cls + '" data-cmd="' + E(cmd) + '">' + name + '</button>';
const head = (ey, title, sub = '') =>
  '<div class="ey">' +
  E(ey) +
  '</div><h1>' +
  E(title) +
  '</h1>' +
  (sub ? '<p class="sub">' + E(sub) + '</p>' : '');
const tip = (s) => '<p class="tip">' + E(s) + '</p>';
const note = (s) => '<p class="note">' + E(s) + '</p>';
const kv = (k, v) => '<div class="kv"><span>' + E(k) + '</span><b>' + E(v) + '</b></div>';
const badge = (s) =>
  '<span class="tag ' +
  (/Aprov|Ativ|Conferido|Paga|Autorizado|Resolvida/.test(s)
    ? 'good'
    : /Vencida|Recus|Cancel|Desativ/.test(s)
      ? 'warn'
      : '') +
  '">' +
  E(s) +
  '</span>';
const mono = (s) =>
  Number(s || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const day = '2026-11-04',
  stamp = () => new Date().toLocaleString('pt-BR'),
  norm = (s) =>
    String(s ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
