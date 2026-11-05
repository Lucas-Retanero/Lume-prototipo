function notify(s) {
  $('#toast').innerHTML = '<span class="toast-inner">' + art('feliz', '') + E(s) + '</span>';
  clearTimeout(timer);
  timer = setTimeout(() => ($('#toast').textContent = ''), 2600);
}
const routeScroll = new Map();
let sessionKey = 0;
function historyPage(replace) {
  let s = { lume: true, sessionKey, role, uid, route, stack: stack.slice() };
  try {
    history[replace ? 'replaceState' : 'pushState'](s, '', '');
  } catch {}
}
function go(to, replace = false) {
  if (!replace) captureDraft();
  routeScroll.set(route, $('#screen').scrollTop);
  if (!replace && to !== route) stack.push(route);
  replace = replace || to === route;
  route = to;
  search = '';
  filter = 'Todos';
  render();
  historyPage(replace);
}
function back() {
  if (stack.length && history.state?.lume && history.state.sessionKey === sessionKey) {
    history.back();
    return;
  }
  go(role >= 0 ? 'home' : 'welcome', true);
}
window.addEventListener('popstate', (e) => {
  end();
  let s = e.state;
  if (s?.lume && s.sessionKey === sessionKey && s.role === role && s.uid === uid) {
    route = s.route;
    stack = s.stack.slice();
    filter = 'Todos';
    search = '';
    render();
    $('#screen').scrollTop = routeScroll.get(route) || 0;
  } else {
    stack = [];
    go(role >= 0 ? 'home' : 'welcome', true);
  }
});
function enter(i, id = i + 1) {
  sessionKey++;
  routeScroll.clear();
  role = i;
  uid = id;
  stack = [];
  go('home', true);
}
function dialog(title, body) {
  let d = $('#modal');
  d.innerHTML =
    '<div class="modal-head">' +
    art(title === 'Confira os dados' ? 'duvida' : 'normal', '') +
    '<h2>' +
    E(title) +
    '</h2></div>' +
    body +
    btn('Fechar', 'close', 'quiet');
  if (!d.open) d.showModal();
}
function end() {
  if ($('#modal').open) $('#modal').close();
}
function record(m, r, event) {
  r.hist ||= [];
  r.hist.push(stamp() + ' · ' + event);
  db.log.unshift(stamp() + ' · ' + me().nome + ' · ' + event + ' · ' + title(m, r));
  save();
}
const proposed = new Set(['links', 'cars', 'deps', 'pets']);
function provenance(m) {
  if (['maintenance', 'notices', 'tickets', 'pages'].includes(m))
    return tip('Evolução proposta · dados e ações simulados neste navegador.');
  if (m === 'books')
    return tip(
      'Base na API · período, área e responsável. Evolução proposta · disponibilidade e aprovação.',
    );
  if (proposed.has(m)) return tip('Evolução proposta · módulo demonstrativo.');
  if (role === 0 && m === 'pays')
    return tip('Evolução proposta · consulta restrita à sua unidade.');
  return '';
}
function empty(msg) {
  return (
    '<div class="center">' +
    art('sono') +
    '<h2>' +
    E(msg) +
    '</h2><p class="sub">Os registros aparecerão aqui.</p></div>'
  );
}
function nav() {
  let items = [
    ['home', 'Início', 'home'],
    ['services', 'Serviços', 'grid'],
    [
      role === 1 ? 'list/visits' : role === 0 ? 'list/books' : 'report',
      role === 1 ? 'Acessos' : role === 0 ? 'Reservas' : 'Indicadores',
      role === 1 ? 'pass' : role === 0 ? 'cal' : 'chart',
    ],
    ['profile', 'Perfil', 'person'],
  ];
  if (role === 3) items[2] = ['admin', 'Administrar', 'building'];
  $('#nav').innerHTML =
    role < 0
      ? ''
      : items.map(([r, t, i]) => act(icon(i) + t, r, route === r ? 'sel' : '')).join('');
}
