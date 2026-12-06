// Casca do aplicativo depois do login: menu lateral, barra superior, faixa do condomínio e rodapé.
const L = (texto, icone, pagina, extras = {}) => ({ texto, icone, pagina, extras });

const LINKS = {
  inicio: L('Início', 'home', 'INICIO'),
  servicos: L('Serviços', 'grid', 'SERVICOS'),
  perfil: L('Meu perfil', 'person', 'PERFIL'),
  portaria: L('Portaria', 'gate', 'CENTRAL'),
  dispositivos: L('Dispositivos', 'camera', 'DISPOSITIVOS'),
  equipamentos: L('Equipamentos', 'camera', 'EQUIPAMENTOS'),
  condominios: L('Meus condomínios', 'building', 'PRIMEIRO', { etapa: 'MEUS' }),
  como: L('Como funciona', 'flag', 'COMO'),
  sair: L('Sair', 'exit', 'SAIR'),
};

function linksPrincipais() {
  if (!condominioAtivo()) return [LINKS.inicio, LINKS.perfil];
  if (papel() === 'PORTARIA') return [LINKS.inicio, LINKS.dispositivos, LINKS.portaria, LINKS.servicos, LINKS.perfil];
  if (acessaPortaria()) return [LINKS.inicio, LINKS.portaria, LINKS.servicos, LINKS.perfil];
  return [LINKS.inicio, LINKS.servicos, LINKS.perfil];
}

function linkAtivo(l) {
  const r = App.rota;
  if (l.pagina === 'SERVICOS' && r.modulo) return true;
  if (l.pagina === 'CENTRAL') return r.pagina === 'CENTRAL';
  if (l.pagina === 'PRIMEIRO') return r.pagina === 'PRIMEIRO' && r.etapa === 'MEUS';
  return r.pagina === l.pagina && !r.modulo;
}

const destinoDe = (l) => l.pagina + (l.extras.etapa ? ':' + l.extras.etapa : '');

const linkDoMenu = (l, ativo = linkAtivo(l)) => `<button type="button" class="item-menu ${ativo ? 'ativo' : ''}"${ac('principal', destinoDe(l))}${ativo ? ' aria-current="page"' : ''}>
  ${icone(l.icone)}<span>${esc(l.texto)}</span></button>`;

function tituloDaPagina() {
  const m = App.rota.modulo && modulo(App.rota.modulo);
  if (m) return m.titulo;
  const l = [...linksPrincipais(), LINKS.equipamentos].find((x) => x.pagina === App.rota.pagina);
  return l ? l.texto : '';
}

function moldura(conteudo) {
  const principais = linksPrincipais();
  const gestao = gerenciaEquipamentos() ? [LINKS.equipamentos] : [];
  const doCondominio = condominioAtivo();
  const daConta = [LINKS.condominios, LINKS.como, LINKS.sair];
  const busca = App.buscaDoMenu || '';
  const servicos = menu().filter((m) => contem(m.titulo, busca));
  const contexto = doCondominio ? [PAPEIS[papel()], doCondominio.unidade].filter(Boolean).join(' · ') : '';
  const lista = (links) => links.map((l) => linkDoMenu(l)).join('');
  const suspensa = (nome, links) => App.menu === nome ? `<div class="suspensa direita">${links.map((l) =>
    `<button type="button"${ac('principal', destinoDe(l))}>${icone(l.icone)}${esc(l.texto)}</button>`).join('')}</div>` : '';

  return `<div class="casca">
    <nav class="lateral" data-rolagem="lateral" aria-label="Menu lateral">
      ${marca(true)}
      <div class="itens">${lista(principais)}${lista(daConta)}</div>
      <div class="itens">
        ${App.modo === 'desktop' ? `<label class="campo busca-menu"><span class="rotulo">Localizar serviço</span><span class="caixa"><input data-menu-busca value="${esc(busca)}" placeholder="Nome do serviço" aria-label="Localizar serviço"></span></label>` : ''}
        ${lista(gestao)}
        ${servicos.map((s) => `<button type="button" class="item-menu ${App.rota.modulo === s.id ? 'ativo' : ''}"${ac('lista', s.id)}>${icone(s.icone)}<span>${esc(s.titulo)}</span></button>`).join('')}
      </div>
    </nav>
    <div class="centro">
      <div class="topo">
        ${App.rota.pagina !== 'INICIO' ? `<button type="button" class="so-icone"${ac('voltar')} aria-label="Voltar">${icone('back')}</button>` : ''}
        <div class="ancora recolhido"><button type="button" class="so-icone"${ac('menu', 'navegacao')} aria-label="Abrir navegação">${icone('menu')}</button>
          ${App.menu === 'navegacao' ? `<div class="suspensa">${[...principais, ...gestao, ...daConta].map((l) => `<button type="button"${ac('principal', destinoDe(l))}>${icone(l.icone)}${esc(l.texto)}</button>`).join('')}</div>` : ''}</div>
        <span class="marca-do-topo">${marca()}</span><b class="titulo-do-topo">${esc(tituloDaPagina())}</b>
        <span class="mola"></span>
        <div class="atalhos-do-topo">${lista(principais)}</div>
        <div class="ancora"><button type="button" class="conta"${ac('menu', 'conta')} aria-expanded="${App.menu === 'conta'}">${icone('person')}Conta</button>
          ${suspensa('conta', [LINKS.perfil, ...daConta])}</div>
      </div>
      ${doCondominio ? `<div class="faixa">${icone('building')}<span class="texto"><b>${esc(doCondominio.nome)}</b><small>${esc(contexto)}</small></span>
        <button type="button" class="link"${ac('principal', 'PRIMEIRO:MEUS')}><span class="longo-rotulo">Trocar condomínio</span><span class="curto-rotulo">Trocar</span></button></div>` : ''}
      <main class="conteudo">${conteudo}${App.aviso ? `<div class="brinde" role="status">${icone('check')}${esc(App.aviso)}</div>` : ''}</main>
      <nav class="rodape" aria-label="Navegação principal">${principais.map((l) => `<button type="button" class="${linkAtivo(l) ? 'ativo' : ''}"${ac('principal', destinoDe(l))}>
        <i>${icone(l.icone)}</i><span>${esc(l.texto)}</span></button>`).join('')}</nav>
    </div>
  </div>`;
}

Acoes.principal = (destino) => {
  const [paginaDestino, etapa] = destino.split(':');
  if (paginaDestino === 'SAIR') return sair();
  if (paginaDestino === 'INICIO') return trocar('INICIO');
  ir(paginaDestino, etapa ? { etapa } : {});
};
Acoes.voltar = () => voltar();
Acoes.lista = (id) => ir('LISTA', { modulo: id });
Acoes.ir = (alvo) => {
  const [paginaDestino, m, id] = alvo.split(':');
  ir(paginaDestino, { modulo: m || undefined, id: id ? Number(id) : undefined });
};
Acoes.menu = (nome) => (App.menu = App.menu === nome ? null : nome);
Acoes.escolher = (par) => {
  const [nome, ...resto] = par.split('|');
  App.tela.campos[nome] = resto.join('|');
  if (App.tela.erros) delete App.tela.erros[nome];
  App.menu = null;
  App.tela.aoEscolher?.(nome);
};
Acoes.verSenha = (nome) => (App.tela.visiveis[nome] = !App.tela.visiveis[nome]);
Acoes.dialogo = (indice) => {
  const d = App.dialogo;
  const b = d.botoes[Number(indice)];
  if (b.valido && !b.valido(d.campos)) return;
  App.dialogo = null;
  b.acao?.(d.campos);
};
