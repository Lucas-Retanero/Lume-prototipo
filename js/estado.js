// Estado do protótipo. Tudo fica no navegador; nada é enviado a servidor algum.
const CHAVE = 'lume.prototipo.v2';

const PAPEIS = { MORADOR: 'Morador', PORTARIA: 'Porteiro', SINDICO: 'Síndico' };
const ORDEM_DOS_PAPEIS = ['SINDICO', 'PORTARIA', 'MORADOR'];

const App = {
  db: null,
  modo: 'mobile',
  sessao: { usuarioId: null, condominioId: null, papel: null },
  rota: { pagina: 'BOAS_VINDAS' },
  pilha: [],
  tela: {},      // estado passageiro da tela aberta: campos, filtros, seleções
  dialogo: null,
  menu: null,    // lista suspensa aberta
  aviso: null,   // mensagem breve no rodapé
};

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ dia: hojeIso(), db: App.db, sessao: App.sessao }));
  } catch { /* sem armazenamento: a demonstração segue só em memória */ }
}

function carregar() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    // As datas da massa são relativas ao dia; no dia seguinte ela é recriada.
    if (guardado && guardado.dia === hojeIso()) {
      App.db = guardado.db;
      App.sessao = guardado.sessao;
      return;
    }
  } catch { /* dados antigos ou ilegíveis: recomeça */ }
  App.db = criarDados();
}

function reiniciarDados() {
  App.db = criarDados();
  App.sessao = { usuarioId: null, condominioId: null, papel: null };
  salvar();
}

const proximoId = (colecao) => App.db[colecao].reduce((maior, x) => Math.max(maior, x.id), 0) + 1;
const achar = (colecao, id) => App.db[colecao].find((x) => x.id === Number(id));
const eu = () => achar('usuarios', App.sessao.usuarioId);
const autenticado = () => !!eu();
const meusVinculos = () => App.db.vinculos.filter((v) => v.usuarioId === App.sessao.usuarioId);

function meusCondominios() {
  const aprovados = meusVinculos().filter((v) => v.status === 'Aprovado');
  return [...new Set(aprovados.map((v) => v.condominioId))].map((id) => {
    const doCondominio = aprovados.filter((v) => v.condominioId === id);
    const papeis = ORDEM_DOS_PAPEIS.filter((p) => doCondominio.some((v) => v.papel === p));
    const unidades = doCondominio.filter((v) => v.apartamentoId).map((v) => nomeDaUnidade(v.apartamentoId));
    return { ...achar('condominios', id), papeis, unidade: unidades.join(', ') };
  });
}

const condominioAtivo = () => meusCondominios().find((c) => c.id === App.sessao.condominioId) || null;
const papel = () => (condominioAtivo() ? App.sessao.papel : 'MORADOR');
const acessaPortaria = () => !!condominioAtivo() && (papel() === 'PORTARIA' || papel() === 'SINDICO');
const gerenciaEquipamentos = () => !!condominioAtivo() && papel() === 'SINDICO';

function minhasUnidades() {
  return meusVinculos()
    .filter((v) => v.status === 'Aprovado' && v.condominioId === App.sessao.condominioId && v.apartamentoId)
    .map((v) => v.apartamentoId);
}

function nomeDaUnidade(id) {
  const a = achar('apartamentos', id);
  return a ? `Bloco ${a.bloco} · ${a.numero}` : '';
}
const unidadeCurta = (id) => {
  const a = achar('apartamentos', id);
  return a ? `${a.bloco} ${a.numero}` : '';
};

function usarCondominio(id) {
  const c = meusCondominios().find((x) => x.id === Number(id));
  App.sessao.condominioId = c ? c.id : null;
  App.sessao.papel = c ? c.papeis[0] : null;
  salvar();
}

// Menu por perfil, nas mesmas condições do MenuService do sistema: [criar, editar, excluir].
function menu() {
  const c = !!condominioAtivo();
  const p = papel();
  const s = c && p === 'SINDICO';
  const g = c && p === 'PORTARIA';
  const m = c && p === 'MORADOR';
  const item = (id, titulo, icone, mostra, criar = false, editar = false, excluir = false) =>
    mostra ? { id, titulo, icone, criar, editar, excluir } : null;
  return [
    item('condominios', 'Condomínios', 'building', true, true, s, s),
    item('apartamentos', p === 'MORADOR' ? 'Minha unidade' : 'Unidades', 'home', c, s, s, s),
    item('usuarios', 'Usuários', 'person', s, true, true, true),
    item('membros', 'Membros', 'person', s || g),
    item('ocupacoes', 'Moradores por unidade', 'home', s, true),
    item('vinculos', 'Pedidos de acesso', 'link', true, true),
    item('areascomuns', 'Áreas comuns', 'sun', c, s, s, s),
    item('reservas', 'Reservas', 'cal', s || m, true, true, true),
    item('ocorrencias', 'Ocorrências', 'flag', c, true, true, true),
    item('visitantes', 'Visitantes', 'pass', c, true, true, true),
    item('visitas', p === 'MORADOR' ? 'Minhas visitas' : 'Visitas e acessos', 'clock', c, true),
    item('encomendas', 'Encomendas', 'box', c, g, g, s),
    item('cobrancas', 'Cobranças', 'wallet', s || m, s, s, s),
    item('pagamentos', 'Pagamentos registrados', 'wallet', s || m, s, s, s),
    item('despesas', 'Despesas', 'chart', s, true, true, true),
  ].filter(Boolean);
}
const modulo = (id) => menu().find((m) => m.id === id) || null;

// Registros visíveis ao perfil no condomínio em uso.
function registros(colecao) {
  const cid = App.sessao.condominioId;
  const p = papel();
  const unidades = minhasUnidades();
  const noCondominio = (App.db[colecao] || []).filter((x) => x.condominioId === cid);
  switch (colecao) {
    case 'condominios':
      return meusCondominios().map((c) => achar('condominios', c.id));
    case 'apartamentos':
      return p === 'MORADOR' ? noCondominio.filter((a) => unidades.includes(a.id)) : noCondominio;
    case 'usuarios': {
      const ids = App.db.vinculos.filter((v) => v.condominioId === cid && v.status === 'Aprovado' && v.papel !== 'SINDICO').map((v) => v.usuarioId);
      return App.db.usuarios.filter((u) => ids.includes(u.id));
    }
    case 'visitantes':
      return p === 'MORADOR' ? noCondominio.filter((v) => v.criadoPor === App.sessao.usuarioId) : noCondominio;
    case 'visitas':
    case 'encomendas':
    case 'cobrancas':
      return p === 'MORADOR' ? noCondominio.filter((x) => unidades.includes(x.apartamentoId)) : noCondominio;
    case 'pagamentos':
      return p === 'MORADOR' ? noCondominio.filter((x) => unidades.includes(achar('cobrancas', x.cobrancaId)?.apartamentoId)) : noCondominio;
    case 'ocorrencias':
      if (p === 'SINDICO') return noCondominio;
      return noCondominio.filter((o) => o.autorId === App.sessao.usuarioId || o.visibilidade === 'CONDOMINIO' || (p === 'PORTARIA' && o.visibilidade === 'PORTARIA'));
    default:
      return noCondominio;
  }
}

const dispositivosDoCondominio = () => App.db.dispositivos.filter((d) => d.condominioId === App.sessao.condominioId);
const movimentosDe = (dispositivoId) => App.db.movimentos.filter((m) => m.dispositivoId === dispositivoId).sort((a, b) => b.id - a.id);
const comandosDe = (dispositivoId) => App.db.comandos.filter((m) => m.dispositivoId === dispositivoId).sort((a, b) => b.id - a.id);

const STATUS_DE_VISITA = {
  AUTORIZADA: 'Autorizada', LIBERADA_PELA_PORTARIA: 'Liberada pela portaria', ENTRADA_REGISTRADA: 'No condomínio',
  FINALIZADA: 'Finalizada', CANCELADA: 'Cancelada', RECUSADA: 'Recusada', EXPIRADA: 'Expirada',
};
const emAberto = (v) => ['AUTORIZADA', 'LIBERADA_PELA_PORTARIA', 'ENTRADA_REGISTRADA'].includes(v.status);
const visitasEsperadas = (dia = hojeIso()) =>
  App.db.visitas
    .filter((v) => v.condominioId === App.sessao.condominioId && (v.inicio.slice(0, 10) <= dia && v.fim.slice(0, 10) >= dia))
    .sort((a, b) => (emAberto(b) - emAberto(a)) || a.inicio.localeCompare(b.inicio));

const pendencias = () => App.db.vinculos.filter((v) => v.condominioId === App.sessao.condominioId && v.status === 'Aguardando');
