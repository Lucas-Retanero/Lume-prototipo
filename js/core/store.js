let db;
try {
  db = JSON.parse(localStorage.getItem('lume.mobile.3'));
} catch {}
db ||= structuredClone(initial);
db.log ||= [];
db.prefs ||= {};
function save() {
  try {
    localStorage.setItem('lume.mobile.3', JSON.stringify(db));
  } catch {}
}
let role = -1,
  uid = 1,
  route = 'splash',
  stack = [],
  stage = 0,
  chosen = day,
  month = '2026-11',
  slot = '',
  filter = 'Todos',
  search = '',
  pendingUser = 0,
  selectedCond = 1,
  after = '',
  draft = {},
  timer;
const me = () => db.users.find((x) => x.id === uid) || db.users[0],
  unit = () => Number(me().unidade || 1),
  get = (m, id) => db[m]?.find((x) => x.id == id),
  allowed = (m) => role >= 0 && modules[role].includes(m),
  writableMod = (m) => role >= 0 && writable[role].includes(m);
function visible(m, r) {
  if (!r || !scopeVisible(m, r)) return false;
  if (role === 2 && m === 'users') return r.papel === 'Morador';
  if (role !== 0) return true;
  if (m === 'condos') return r.id == get('units', unit())?.cond;
  if (m === 'units') return r.id === unit();
  if (m === 'pays') return get('bills', r.cobranca)?.unidade == unit();
  if (['books', 'issues', 'visits'].includes(m)) return r.usuario == uid;
  if ('unidade' in r) return r.unidade == unit();
  if (m === 'spaces') return r.cond == get('units', unit())?.cond;
  return true;
}
function title(m, r) {
  if (!r) return 'Registro indisponível';
  if (m === 'units') return 'Bloco ' + r.bloco + ' · ' + r.numero;
  if (m === 'links') return title('users', get('users', r.usuario));
  if (m === 'pays') return mono(r.valor) + ' · ' + r.formaPagamento;
  if (m === 'books') return title('spaces', get('spaces', r.area));
  return String(r[S[m][4]] || S[m][1]);
}
function fmt(k, v) {
  if (v == null || v === '') return '—';
  if (rel[k]) return title(rel[k], get(rel[k], v));
  if (k === 'valor') return mono(v);
  if (/^\d{4}-\d\d-\d\d/.test(v))
    return (
      String(v).slice(0, 10).split('-').reverse().join('/') +
      (String(v).includes('T') ? ' · ' + String(v).slice(11, 16) : '')
    );
  if (k === 'competencia') return String(v).split('-').reverse().join('/');
  return String(v);
}
function summary(m, r) {
  return (
    {
      units: r.andar + ' andar',
      users: r.papel,
      spaces: r.tipo + ' · ' + r.capacidade + ' pessoas',
      books: fmt('inicio', r.inicio),
      visits: fmt('unidade', r.unidade),
      parcels: r.descricao,
      issues: r.categoria,
      bills: mono(r.valor) + ' · ' + fmt('vencimento', r.vencimento),
      pays: fmt('dataPagamento', r.dataPagamento),
      costs: mono(r.valor),
      condos: r.bairro + ' · ' + r.cidade,
      links: fmt('unidade', r.unidade),
      cars: r.placa,
      deps: r.parentesco,
      pets: r.especie,
    }[m] ||
    r.prioridade ||
    r.publico ||
    r.slug ||
    fmt('inicio', r.inicio) ||
    ''
  );
}
