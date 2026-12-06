// Componentes compartilhados, com os mesmos nomes dos que existem no aplicativo.
const Telas = {};
const Acoes = {};

const ac = (acao, arg) => (acao ? ` data-ac="${acao}"${arg === undefined || arg === null ? '' : ` data-a="${esc(arg)}"`}` : '');

const mascote = (expressao = 'normal', { claro = false, classe = '', animado = true } = {}) =>
  `<svg class="lumi lumi-${expressao}${animado ? ' viva' : ''} ${classe}" viewBox="56 16 289 400" aria-hidden="true">${MASCOTE[claro ? 'branco' : 'vermelho'][expressao]}</svg>`;

const marca = (clara = false) =>
  `<span class="marca${clara ? ' clara' : ''}">${mascote('normal', { claro: clara, animado: false })}<b>lume.</b></span>`;

const legenda = (texto) => `<span class="legenda">${esc(texto)}</span>`;
const secao = (texto) => `<h2 class="secao">${esc(texto)}</h2>`;

const cabecalho = (titulo, descricao, contexto) => `<header class="cabecalho">
  ${contexto ? `<span class="contexto">${esc(contexto)}</span>` : ''}
  <h1>${esc(titulo)}</h1>
  ${descricao ? `<p>${esc(descricao)}</p>` : ''}
</header>`;

const pagina = (conteudo, classe = '') => `<div class="pagina ${classe}" data-rolagem="pagina"><div class="miolo">${conteudo}</div></div>`;

const painel = (conteudo, classe = '') => `<section class="painel ${classe}">${conteudo}</section>`;

const grade = (itens, minimo = 155, classe = '') =>
  itens.length ? `<div class="grade ${classe}" style="--min:${minimo}px">${itens.join('')}</div>` : '';

const duasColunas = (principal, lateral) =>
  `<div class="duas"><div class="coluna">${principal}</div><div class="coluna">${lateral}</div></div>`;

function botao(texto, acao, arg, { tipo = 'primario', desabilitado = false, classe = '', icone: nomeDoIcone = '' } = {}) {
  const carregando = desabilitado && /(…|\.\.\.)$/.test(texto);
  return `<button type="button" class="botao ${tipo} ${carregando ? 'carregando' : ''} ${classe}"${ac(acao, arg)}${desabilitado ? ' disabled' : ''}>
    ${carregando ? '<i class="giro"></i>' : ''}${nomeDoIcone ? icone(nomeDoIcone) : ''}<span>${esc(texto)}</span></button>`;
}
const secundario = (texto, acao, arg, opcoes = {}) => botao(texto, acao, arg, { ...opcoes, tipo: 'secundario' });
const link = (texto, acao, arg, classe = '', desabilitado = false) =>
  `<button type="button" class="link ${classe}"${ac(acao, arg)}${desabilitado ? ' disabled' : ''}>${esc(texto)}</button>`;

const selo = (nomeDoIcone, classe = '') => `<span class="selo-icone ${classe}">${icone(nomeDoIcone)}</span>`;

const linha = (titulo, detalhe, nomeDoIcone, acao, arg) => `<button type="button" class="linha"${ac(acao, arg)}>
  ${selo(nomeDoIcone, 'areia')}<span class="texto"><b>${esc(titulo)}</b><small>${esc(detalhe)}</small></span>${icone('arrow', 'seta')}</button>`;

const atalho = (titulo, nomeDoIcone, acao, arg) =>
  `<button type="button" class="atalho"${ac(acao, arg)}>${selo(nomeDoIcone, 'terracota')}<b>${esc(titulo)}</b></button>`;

const indicador = (valor, rotulo, nomeDoIcone, acao, arg) => `<button type="button" class="indicador"${ac(acao, arg)}>
  ${selo(nomeDoIcone, 'areia')}<span><b class="${String(valor).length > 8 ? 'menor' : ''}">${esc(valor)}</b><small>${esc(rotulo)}</small></span></button>`;

const acaoRapida = (titulo, nomeDoIcone, acao, arg) => `<button type="button" class="acao-rapida"${ac(acao, arg)}>
  ${selo(nomeDoIcone, 'creme')}<b>${esc(titulo)}</b>${icone('arrow', 'seta')}</button>`;

const destaque = (titulo, rotuloDoLink, estado, acao, arg) => `<button type="button" class="destaque"${ac(acao, arg)}>
  <span class="texto">${estado ? `<small>${esc(estado)}</small>` : ''}<b>${esc(titulo)}</b><span class="pilula">${esc(rotuloDoLink)}</span></span>
  <span class="medalha">${mascote('feliz', { claro: true })}</span></button>`;

const grupoDeDados = (titulo, dados) => painel(
  `${titulo ? `<h3>${esc(titulo)}</h3>` : ''}${grade(dados.map(([r, v]) => `<div class="dado"><small>${esc(r)}</small><span>${esc(v)}</span></div>`), 200, 'folgada')}`,
);

const VERDES = ['Aprovada', 'Aprovado', 'Autorizado', 'Autorizada', 'Liberado', 'Liberada pela portaria', 'Ativado', 'Paga', 'Conferido', 'Resolvida', 'Ativa', 'Publicado'];
const VERMELHOS = ['Vencida', 'Recusada', 'Recusado', 'Cancelada', 'Desativado', 'Indisponível'];
const situacao = (texto) =>
  texto ? `<span class="situacao ${VERDES.includes(texto) ? 'verde' : VERMELHOS.includes(texto) ? 'vermelha' : ''}">${esc(texto)}</span>` : '';

const TIPOS_DE_AVISO = { info: 'bell', confirmacao: 'check', portao: 'gate', atencao: 'alert', erro: 'alert', acesso: 'lock' };
const aviso = (texto, tipo = 'info') => `<div class="aviso ${tipo}" role="status">${icone(TIPOS_DE_AVISO[tipo])}<span>${esc(texto)}</span></div>`;

const estadoVazio = (titulo, texto = '', expressao = 'duvida', acaoTexto, acao, arg) => `<div class="vazio">
  ${mascote(expressao, { animado: false })}<b>${esc(titulo)}</b>${texto ? `<p>${esc(texto)}</p>` : ''}
  ${acaoTexto ? botao(acaoTexto, acao, arg, { classe: 'estreito' }) : ''}</div>`;

const guiaLumi = (texto) => `<aside class="guia">${mascote('duvida')}<p>${esc(texto)}</p></aside>`;

const progresso = () => '<div class="progresso"><i></i></div>';

const fotoOuIniciais = (foto, nome, classe = '') => foto
  ? `<span class="foto ${classe}"><img src="${esc(foto)}" alt="Fotografia de ${esc(nome)}"></span>`
  : `<span class="foto sem ${classe}"><b>${esc(iniciais(nome))}</b><small>sem foto</small></span>`;

const fotoDoCondominio = (classe = '') => `<span class="foto predio ${classe}">${icone('building')}</span>`;

// ---------- Campos de formulário ----------
const valorDoCampo = (nome, padrao = '') => (App.tela.campos && nome in App.tela.campos ? App.tela.campos[nome] : padrao);
const erroDoCampo = (nome) => App.tela.erros?.[nome];

const mensagemDeCampo = (texto) => (texto ? `<span class="erro-campo">${icone('alert')}${esc(texto)}</span>` : '');

function campo(nome, rotulo, { tipo = 'text', dica = '', erro, limite, desabilitado = false, padrao = '', modo = '' } = {}) {
  const valor = valorDoCampo(nome, padrao);
  const falha = erro ?? erroDoCampo(nome);
  const longo = tipo === 'text' && /^(Descrição|Observa|Motivo|Resposta)/.test(rotulo);
  const senha = tipo === 'password';
  const visivel = senha && App.tela.visiveis?.[nome];
  const comum = `data-campo="${nome}" aria-label="${esc(rotulo)}"${limite ? ` maxlength="${limite}"` : ''}${desabilitado ? ' disabled' : ''}`;
  const entrada = longo
    ? `<textarea rows="3" ${comum} placeholder="${esc(dica)}">${esc(valor)}</textarea>`
    : `<input ${comum} type="${senha ? (visivel ? 'text' : 'password') : tipo}" value="${esc(valor)}" placeholder="${esc(dica)}"${modo ? ` inputmode="${modo}"` : ''} autocomplete="off">`;
  return `<label class="campo ${falha ? 'invalido' : ''} ${longo ? 'longo' : ''}"><span class="rotulo">${esc(rotulo)}</span>
    <span class="caixa">${entrada}${senha ? `<button type="button" class="olho"${ac('verSenha', nome)}>${visivel ? 'Ocultar' : 'Mostrar'}</button>` : ''}</span>
    ${mensagemDeCampo(falha)}${longo && limite ? `<span class="contador">${String(valor).length}/${limite}</span>` : ''}</label>`;
}

function selecao(nome, rotulo, opcoes, { dica = 'Selecione', padrao = '', erro } = {}) {
  const valor = String(valorDoCampo(nome, padrao) ?? '');
  const escolhida = opcoes.find(([v]) => String(v) === valor);
  const aberta = App.menu === 'sel:' + nome;
  const falha = erro ?? erroDoCampo(nome);
  return `<div class="campo selecao ${falha ? 'invalido' : ''}"><span class="rotulo">${esc(rotulo)}</span>
    <button type="button" class="caixa ${escolhida ? '' : 'vazia'}"${ac('menu', 'sel:' + nome)} aria-expanded="${aberta}" aria-label="${esc(rotulo)}">
      <span>${esc(escolhida ? escolhida[1] : dica)}</span>${icone('arrow', aberta ? 'cima' : 'baixo')}</button>
    ${aberta ? `<div class="suspensa" data-rolagem="sel-${nome}">${opcoes.length
      ? opcoes.map(([v, t]) => `<button type="button" class="${String(v) === valor ? 'marcada' : ''}"${ac('escolher', nome + '|' + v)}>${esc(t)}</button>`).join('')
      : '<span class="nada">Nada para escolher.</span>'}</div>` : ''}
    ${mensagemDeCampo(falha)}</div>`;
}

const filtros = (opcoes, atual, acao) => `<div class="filtros" data-rolagem="filtros">${opcoes.map(([v, t]) =>
  `<button type="button" class="filtro ${v === atual ? 'ativo' : ''}" aria-pressed="${v === atual}"${ac(acao, v)}>${v === atual ? icone('check') : ''}${esc(t)}</button>`).join('')}</div>`;

// ---------- Diálogos e mensagens ----------
function abrirDialogo(dialogo) {
  App.dialogo = { campos: {}, ...dialogo };
  App.menu = null;
}
const fecharDialogo = () => (App.dialogo = null);

function mensagem(titulo, texto, tipo = 'info', botaoTexto = 'Entendi') {
  abrirDialogo({ icone: tipo, titulo, texto, botoes: [{ texto: botaoTexto, estilo: 'primario' }] });
}

function confirmar(titulo, texto, aoConfirmar, { textoConfirmar = 'Confirmar', perigo = false, tipo } = {}) {
  const ehPortao = /portão|abertura/i.test(titulo);
  abrirDialogo({
    icone: tipo || (perigo ? 'atencao' : ehPortao ? 'portao' : 'confirmacao'), titulo, texto,
    botoes: [{ texto: 'Cancelar', estilo: 'contorno' }, { texto: textoConfirmar, estilo: perigo ? 'perigo' : 'primario', acao: aoConfirmar }],
  });
}

let relogioDoAviso;
function avisar(texto) {
  App.aviso = texto;
  clearTimeout(relogioDoAviso);
  relogioDoAviso = setTimeout(() => { App.aviso = null; render(); }, 3500);
}

function desenharDialogo() {
  const d = App.dialogo;
  if (!d) return '';
  const botoes = d.botoes.map((b, i) =>
    `<button type="button" class="botao-dialogo ${b.estilo}"${ac('dialogo', i)}${b.valido && !b.valido(d.campos) ? ' disabled' : ''}>${esc(b.texto)}</button>`).join('');
  return `<div class="veu"><div class="dialogo ${d.corpo ? 'com-corpo' : ''}" role="dialog" aria-modal="true" aria-label="${esc(d.titulo)}" data-rolagem="dialogo">
    ${d.icone ? `<span class="circulo ${d.icone}">${icone(TIPOS_DE_AVISO[d.icone])}</span>` : ''}
    <h2>${esc(d.titulo)}</h2>
    ${d.texto ? `<p>${esc(d.texto)}</p>` : ''}
    ${d.corpo ? `<div class="corpo">${d.corpo(d.campos)}</div>` : ''}
    <div class="botoes">${botoes}</div></div></div>`;
}

// Campos que vivem dentro de um diálogo.
function campoDeDialogo(nome, rotulo, dica = '', limite = 255) {
  return `<label class="campo longo"><span class="rotulo">${esc(rotulo)}</span><span class="caixa">
    <textarea rows="3" maxlength="${limite}" data-dialogo="${nome}" placeholder="${esc(dica)}" aria-label="${esc(rotulo)}">${esc(App.dialogo.campos[nome] || '')}</textarea></span></label>`;
}
function selecaoDeDialogo(nome, rotulo, opcoes, dica = 'Padrão do sistema') {
  const valor = App.dialogo.campos[nome] || '';
  return `<label class="campo"><span class="rotulo">${esc(rotulo)}</span><span class="caixa"><select data-dialogo="${nome}" aria-label="${esc(rotulo)}">
    <option value="">${esc(dica)}</option>${opcoes.map(([v, t]) => `<option value="${v}"${v === valor ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></span></label>`;
}

// ---------- Navegação ----------
function limparTela() {
  App.tela = { campos: {}, erros: {}, visiveis: {} };
  App.menu = null;
  App.dialogo = null;
}
function ir(pagina, extras = {}) {
  App.pilha.push({ rota: App.rota, tela: App.tela });
  App.rota = { pagina, ...extras };
  limparTela();
}
function trocar(pagina, extras = {}) {
  App.pilha = [];
  App.rota = { pagina, ...extras };
  limparTela();
}
function voltar() {
  const anterior = App.pilha.pop();
  if (!anterior) return trocar('INICIO');
  App.rota = anterior.rota;
  App.tela = anterior.tela;
  App.menu = null;
  App.dialogo = null;
}
