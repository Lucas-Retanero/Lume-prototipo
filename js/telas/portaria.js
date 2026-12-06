// Central de portaria, dispositivos e equipamentos, com o funcionamento simulado.
const IMAGEM_DA_CAMERA = 'assets/camera/hall.jpg';
const equipamentoAtivo = (d) => d.status === 'ATIVADO';
const situacaoDoEquipamento = (d) => (equipamentoAtivo(d) ? 'Ativado' : 'Desativado');
const ultimaMovimentacao = (d) => movimentosDe(d.id)[0] || null;

// Registra uma movimentação como se o sensor PIR do equipamento a tivesse enviado.
function simularMovimento(dispositivoId) {
  const d = achar('dispositivos', dispositivoId);
  if (!d || !d.condominioId || !equipamentoAtivo(d)) return null;
  const movimento = { id: proximoId('movimentos'), dispositivoId: d.id, em: agoraIso() };
  App.db.movimentos.push(movimento);
  const antigas = movimentosDe(d.id).slice(60).map((m) => m.id);
  if (antigas.length) App.db.movimentos = App.db.movimentos.filter((m) => !antigas.includes(m.id));
  App.pulso = { dispositivoId: d.id, em: Date.now() };
  salvar();
  return movimento;
}

const semAcessoAPortaria = (titulo) => pagina(`${cabecalho(titulo)}<span class="apoio">Disponível para o porteiro e o síndico do condomínio.</span>`);

function equipamentoEscolhido() {
  const lista = dispositivosDoCondominio();
  const id = App.tela.dispositivoId || App.rota.id;
  return lista.find((d) => d.id === id) || lista[0] || null;
}

// ---------- Central ----------
function blocoDoEquipamento(d) {
  const lista = dispositivosDoCondominio();
  if (!d) return estadoVazio('Este condomínio não tem equipamentos vinculados. O controle de visitantes continua disponível.', '', 'sono');
  const nome = d.nome !== d.deviceId ? `${d.nome} · ` : '';
  return `${lista.length > 1 ? filtros(lista.map((x) => [x.id, x.deviceId]), d.id, 'escolherEquipamento') : ''}
    <div class="titulo-equipamento"><b>${esc(d.deviceId)}</b>${situacao(situacaoDoEquipamento(d))}</div>
    <div class="detalhe-equipamento"><span>${esc(nome)}${esc(d.localizacao || 'Sem localização informada')} · Lume Access</span>
      ${papel() === 'SINDICO' ? `<button type="button" class="so-icone pequeno"${ac('renomear')} aria-label="Renomear equipamento">${icone('edit', 'cheio')}</button>` : ''}</div>
    ${App.tela.renomeando ? painel(`${campo('nomeDeExibicao', 'Nome de exibição', { padrao: d.nome, dica: 'Ex.: Portão de pedestres', limite: 60 })}
      <span class="apoio menor">O identificador do equipamento não muda.</span>
      <div class="lado-a-lado">${botao('Salvar nome', 'salvarNome', d.id)}${secundario('Cancelar', 'renomear')}</div>`) : ''}`;
}

function quadroDaCamera(d) {
  const pulso = App.pulso && d && App.pulso.dispositivoId === d.id && Date.now() - App.pulso.em < 900;
  return `<div class="camera ${pulso ? 'captando' : ''}">
    <img src="${IMAGEM_DA_CAMERA}" alt="Imagem demonstrativa da câmera na entrada">
    <span class="camera-nome">CAM ${d ? dois(d.id) : '01'} · ${esc(d?.localizacao || 'Hall de entrada')}</span>
    <span class="camera-rec"><i></i>REC</span>
    <span class="camera-hora" data-relogio>${comSegundos(agoraIso())}</span>
    <span class="camera-selo">Imagem demonstrativa</span></div>`;
}

function blocoDaCamera(d, visita) {
  const p = visita ? achar('visitantes', visita.visitanteId) : null;
  const m = d ? ultimaMovimentacao(d) : null;
  return painel(`${secao('Câmera e fotografia')}
    <div class="comparacao">
      <div>${legenda('Câmera (demonstração)')}${quadroDaCamera(d)}</div>
      <div>${legenda('Fotografia cadastrada')}${p ? fotoOuIniciais(p.foto, p.nome, 'quadro') : '<div class="sem-selecao">Selecione um visitante esperado.</div>'}</div>
    </div>
    <div class="ultima ${m ? 'com-dados' : ''}" aria-live="polite">${legenda('Última movimentação')}
      ${m ? `<b>${comSegundos(m.em)}</b><span>Movimentação detectada · sensor PIR · câmera acionada</span><small>Horário informado pelo equipamento: ${comSegundos(m.em)}</small>`
        : `<span>${d ? 'Nenhuma movimentação recebida.' : 'Nenhum equipamento selecionado.'}</span>`}</div>`);
}

function blocoDosVisitantes(selecionada) {
  const lista = visitasEsperadas();
  return painel(`${secao('Visitantes esperados hoje')}
    ${lista.length ? `<span class="apoio">${lista.length} visita(s). Toque para selecionar.</span>` : '<span class="apoio">Nenhum visitante esperado para hoje.</span>'}
    ${lista.map((v) => {
      const p = achar('visitantes', v.visitanteId);
      const marcada = selecionada?.id === v.id;
      return `<button type="button" class="visitante-esperado ${marcada ? 'marcado' : ''}"${ac('selecionarVisita', v.id)} aria-pressed="${marcada}"${emAberto(v) ? '' : ' disabled'}>
        ${fotoOuIniciais(p.foto, p.nome, 'media')}<span><b>${esc(p.nome)}</b>
        <small>Unidade ${esc(unidadeCurta(v.apartamentoId))} · autorizado por ${esc(nomeDoUsuario(v.autorizadoPor))}</small>
        <small>De ${diaEHora(v.inicio)} até ${diaEHora(v.fim)}</small>
        ${v.entrada ? `<small>Entrada ${diaEHora(v.entrada)}${v.saida ? ` · saída ${diaEHora(v.saida)}` : ''}</small>` : ''}
        <span class="selos">${situacao(STATUS_DE_VISITA[v.status])}${marcada ? '<em>Selecionado</em>' : ''}</span></span></button>`;
    }).join('')}`);
}

const faixaDoPortao = (tipo, nomeDoIcone, titulo, texto, extra = '') =>
  `<div class="faixa-portao ${tipo}" role="status"><b>${icone(nomeDoIcone)}${esc(titulo)}</b><span>${esc(texto)}</span>${extra}</div>`;

function blocoDaDecisao(d, visita) {
  const p = visita ? achar('visitantes', visita.visitanteId) : null;
  let corpo;
  if (papel() !== 'PORTARIA') corpo = '<span class="apoio">Consulta. Quem autoriza, recusa e registra entradas é o porteiro.</span>';
  else {
    const s = visita?.status;
    const passo = !visita ? 'Selecione um visitante na lista para liberar as ações.'
      : s === 'AUTORIZADA' ? 'Aguarda a sua decisão: autorize ou recuse.'
      : s === 'LIBERADA_PELA_PORTARIA' ? 'Entrada autorizada. Acione o portão, se precisar, e registre a entrada. Ainda é possível recusar.'
      : s === 'ENTRADA_REGISTRADA' ? 'Visitante no condomínio. Registre a saída quando acontecer.' : 'Esta visita já foi encerrada.';
    const envio = App.envio && d && App.envio.dispositivoId === d.id ? App.envio : null;
    const enviando = envio?.estado === 'enviando';
    const portaoLivre = d && equipamentoAtivo(d) && !enviando && (!visita || ['LIBERADA_PELA_PORTARIA', 'ENTRADA_REGISTRADA'].includes(s));
    const acao = (texto, operacao, pode, tipo, classe) => botao(texto, 'visita', `${operacao}:${visita?.id || 0}`, { tipo, desabilitado: !pode, classe });
    let situacaoDaAbertura;
    if (!d) situacaoDaAbertura = '<span class="nota">Sem equipamento associado: registre as entradas e saídas normalmente.</span>';
    else {
      situacaoDaAbertura = `${equipamentoAtivo(d) ? '' : faixaDoPortao('alerta', 'alert', 'Abertura indisponível', 'O equipamento está desativado.')}
        <span class="nota">Portão: acionamento demonstrativo no LED do protótipo. Transporte: Simulado (nada é enviado a um equipamento). Enviar o pedido não confirma abertura física.</span>
        ${enviando ? faixaDoPortao('neutra', 'clock', 'Enviando pedido ao servidor…', 'Aguarde a resposta.', progresso()) : ''}
        ${envio?.estado === 'enviado' ? faixaDoPortao('neutra', 'gate', 'Pedido registrado (simulado)', `Pedido de abertura registrado para ${d.deviceId}. Nenhum equipamento foi acionado.`, secundario('Dispensar', 'dispensarEnvio', null, { classe: 'dispensar' })) : ''}`;
    }
    corpo = `<span class="apoio">${passo}</span>
      <div class="acoes-da-portaria">
        ${acao('Autorizar entrada', 'autorizar', s === 'AUTORIZADA', 'primario', 'a1')}
        ${acao('Recusar entrada', 'recusar', ['AUTORIZADA', 'LIBERADA_PELA_PORTARIA'].includes(s), 'secundario', 'a2')}
        ${botao(enviando ? 'Enviando…' : 'Abrir portão', 'abrirPortao', d?.id, { desabilitado: !portaoLivre, classe: 'a3' })}
        ${acao('Registrar entrada', 'entrada', s === 'LIBERADA_PELA_PORTARIA', 'primario', 'a4')}
        ${acao('Registrar saída', 'saida', s === 'ENTRADA_REGISTRADA', 'primario', 'a5')}
      </div>${situacaoDaAbertura}`;
  }
  return painel(`${secao('Decisão e acesso')}${visita ? `<b class="selecionado">${esc(p.nome)} · unidade ${esc(unidadeCurta(visita.apartamentoId))} · ${STATUS_DE_VISITA[visita.status]}</b>` : ''}${corpo}`);
}

function itemDoHistorico(tipo, item, d) {
  const chave = `${tipo}:${item.id}`;
  const aberto = App.tela.aberto === chave;
  const movimento = tipo === 'movimentos';
  const quem = movimento ? '' : `Solicitado por ${nomeDoUsuario(item.solicitadoPor)}${item.visitaId ? ` · visita nº ${item.visitaId}` : ''}`;
  const detalhes = movimento
    ? [`Registro nº ${item.id} · tipo MOTION_DETECTED`, `Horário no equipamento: ${comSegundos(item.em)}`, `Recebido pelo servidor: ${comSegundos(item.em)}`, 'Sensor PIR · LED da câmera acionado (sem fotografia)']
    : [`Pedido nº ${item.id}`, quem, `Equipamento: ${d.deviceId}`];
  return `<div class="evento"><span class="selo-icone areia">${icone(movimento ? 'camera' : 'gate')}</span><div>
    <b>${movimento ? 'Movimentação detectada' : 'Abertura solicitada (simulada)'}</b><small>${comSegundos(item.em)}</small>
    ${aberto ? detalhes.map((t) => `<span>${esc(t)}</span>`).join('') : ''}
    ${link(aberto ? 'Ocultar detalhes' : 'Ver detalhes', 'detalharEvento', chave)}</div></div>`;
}

function blocoDoHistorico(d) {
  if (!d) return '';
  const tipo = App.tela.historico || 'movimentos';
  const todos = tipo === 'movimentos' ? movimentosDe(d.id) : comandosDe(d.id);
  const quantos = App.tela.quantos || 5;
  return painel(`${secao('Histórico do equipamento')}
    ${filtros([['movimentos', 'Movimentações'], ['comandos', 'Pedidos de abertura']], tipo, 'historico')}
    ${todos.length ? `<span class="apoio menor">Exibindo ${Math.min(quantos, todos.length)} de ${todos.length}</span>${todos.slice(0, quantos).map((x) => itemDoHistorico(tipo, x, d)).join('')}`
      : `<span class="apoio">${tipo === 'movimentos' ? 'Nenhuma movimentação registrada.' : 'Nenhum pedido de abertura registrado.'}</span>`}
    ${todos.length > quantos ? secundario('Carregar anteriores', 'maisEventos') : ''}`);
}

function blocoTecnico(d) {
  if (!d) return '';
  const m = ultimaMovimentacao(d);
  const linhas = [['Identificador', d.deviceId], ['Ativação', situacaoDoEquipamento(d)], ['Ativado em', dataHoraBr(d.ativadoEm)], ['Localização', d.localizacao || '—'], ['Número de série', d.serie || '—'],
    ['Endereço MAC', '00:00:00:00:00:00'], ['Endereço IP', '192.0.2.10'], ['Último contato', m ? comSegundos(m.em) : '—']];
  return painel(`${secao('Informações técnicas do equipamento')}
    ${link(App.tela.tecnicos ? 'Ocultar dados técnicos' : 'Mostrar dados técnicos', 'dadosTecnicos')}
    ${App.tela.tecnicos ? linhas.map(([r, v]) => `<div class="par"><small>${r}</small><span>${esc(v)}</span></div>`).join('') : ''}`);
}

Telas.CENTRAL = () => {
  if (!condominioAtivo() || !acessaPortaria()) return semAcessoAPortaria('Controle de acesso');
  const t = App.tela;
  t.atualizadoEm ||= agoraIso();
  const d = equipamentoEscolhido();
  const visita = t.visita ? achar('visitas', t.visita) : null;
  return `<div class="central" data-rolagem="central">
    <div class="central-topo"><div><h1>Controle de acesso</h1><small>Atualizado às ${t.atualizadoEm.slice(11, 19)}</small></div>
      ${link('Dispositivos', 'principal', 'DISPOSITIVOS')}
      <button type="button" class="so-icone ${t.atualizando ? 'girando' : ''}"${ac('atualizarCentral')} aria-label="Atualizar">${icone('refresh')}</button></div>
    <div class="central-corpo">
      <div class="central-esquerda" data-rolagem="central-esquerda">
        <div class="b-equipamento">${blocoDoEquipamento(d)}</div>
        <div class="b-camera">${blocoDaCamera(d, visita)}</div>
        <div class="b-historico">${blocoDoHistorico(d)}</div>
        <div class="b-tecnico">${blocoTecnico(d)}</div>
      </div>
      <div class="central-direita" data-rolagem="central-direita"><div class="b-visitantes">${blocoDosVisitantes(visita)}</div></div>
    </div>
    <div class="b-decisao">${blocoDaDecisao(d, visita)}</div>
  </div>`;
};

Acoes.escolherEquipamento = (id) => Object.assign(App.tela, { dispositivoId: Number(id), quantos: 5, aberto: null, renomeando: false });
Acoes.selecionarVisita = (id) => (App.tela.visita = App.tela.visita === Number(id) ? null : Number(id));
Acoes.historico = (tipo) => Object.assign(App.tela, { historico: tipo, quantos: 5, aberto: null });
Acoes.detalharEvento = (chave) => (App.tela.aberto = App.tela.aberto === chave ? null : chave);
Acoes.maisEventos = () => (App.tela.quantos = (App.tela.quantos || 5) + 10);
Acoes.dadosTecnicos = () => (App.tela.tecnicos = !App.tela.tecnicos);
Acoes.renomear = () => { App.tela.renomeando = !App.tela.renomeando; delete App.tela.campos.nomeDeExibicao; };
Acoes.salvarNome = (id) => {
  const d = achar('dispositivos', id);
  d.nome = valorDoCampo('nomeDeExibicao', d.nome).trim() || d.deviceId;
  App.tela.renomeando = false;
  avisar('Nome atualizado.');
};
Acoes.atualizarCentral = () => {
  const t = App.tela;
  t.atualizando = true;
  setTimeout(() => { t.atualizando = false; t.atualizadoEm = agoraIso(); render(); }, 600);
};

Acoes.abrirPortao = (id) => {
  const d = achar('dispositivos', id);
  const visita = App.tela.visita ? achar('visitas', App.tela.visita) : null;
  const relacionada = visita ? ` Visita relacionada: ${achar('visitantes', visita.visitanteId).nome}, unidade ${unidadeCurta(visita.apartamentoId)}.` : '';
  confirmar('Pedir a abertura do portão?',
    `O pedido será enviado para ${d.deviceId} (${d.nome}).${relacionada} O envio é simulado. É um acionamento demonstrativo. Confirme somente depois de verificar quem pede a entrada.`,
    () => {
      const envio = { dispositivoId: d.id, estado: 'enviando' };
      App.envio = envio;
      setTimeout(() => {
        if (App.envio !== envio) return;
        App.db.comandos.push({ id: proximoId('comandos'), dispositivoId: d.id, em: agoraIso(), solicitadoPor: App.sessao.usuarioId, visitaId: visita?.id || null });
        envio.estado = 'enviado';
        App.portao = { dispositivoId: d.id, em: Date.now() };
        salvar();
        render();
        setTimeout(render, 5200); // apaga o LED simulado do portão
      }, 1400);
    }, { textoConfirmar: 'Enviar pedido' });
};
Acoes.dispensarEnvio = () => (App.envio = null);

// ---------- Dispositivos ----------
Telas.DISPOSITIVOS = () => {
  if (!condominioAtivo() || !acessaPortaria()) return semAcessoAPortaria('Dispositivos');
  const todos = dispositivosDoCondominio();
  const busca = valorDoCampo('localizar');
  const lista = todos.filter((d) => contem(`${d.deviceId} ${d.nome} ${d.localizacao}`, busca));
  const cartoes = lista.map((d) => {
    const m = ultimaMovimentacao(d);
    return painel(`<div class="cabeca-cartao">${selo('camera', 'areia')}<div><h3 class="grande">${esc(d.deviceId)}</h3></div>${situacao(situacaoDoEquipamento(d))}</div>
      <span class="texto-14">${esc(d.nome !== d.deviceId ? `${d.nome} · ` : '')}${esc(d.localizacao || 'Sem localização informada')}</span><span class="apoio">Tipo: Lume Access</span>
      <div class="movimento-recente">${m ? `<b>Movimentação detectada</b><span>Recebida em ${comSegundos(m.em)}</span>` : '<span>Nenhuma movimentação recebida</span>'}</div>
      ${botao('Ver controle de acesso', 'ir', `CENTRAL::${d.id}`)}`, App.pulso && App.pulso.dispositivoId === d.id && Date.now() - App.pulso.em < 900 ? 'pulsando' : '');
  });
  return pagina(`${cabecalho('Dispositivos', 'Equipamentos Lume Access deste condomínio e a última movimentação recebida de cada um.')}
    ${todos.length > 4 ? campo('localizar', 'Localizar equipamento') : ''}
    ${todos.length ? grade(cartoes, 340) : estadoVazio('Nenhum equipamento associado', 'A portaria manual continua disponível.', 'sono')}
    <div class="pilha estreito">${secundario(App.tela.atualizando ? 'Atualizando…' : 'Atualizar', 'atualizarCentral', null, { desabilitado: App.tela.atualizando })}
      ${botao('Atender visitantes sem equipamento', 'principal', 'CENTRAL')}
      ${gerenciaEquipamentos() ? secundario('Gerenciar equipamentos', 'principal', 'EQUIPAMENTOS') : ''}</div>`);
};

// ---------- Equipamentos ----------
function limparConfiguracao() {
  ['cfgNome', 'cfgLocal', 'cfgArea'].forEach((n) => delete App.tela.campos[n]);
}

function detalheDoEquipamento(d) {
  if (!d) return painel('<span class="apoio">Selecione um equipamento para configurar e acompanhar.</span>');
  const nome = valorDoCampo('cfgNome', d.nome);
  const local = valorDoCampo('cfgLocal', d.localizacao);
  const area = String(valorDoCampo('cfgArea', d.areaComumId || ''));
  const mudou = nome !== d.nome || local !== d.localizacao || area !== String(d.areaComumId || '');
  const ativo = equipamentoAtivo(d);
  const movimentos = movimentosDe(d.id).slice(0, 4);
  return painel(`${secao(d.nome)}<span class="apoio">Identificador: ${esc(d.deviceId)} (não pode ser alterado)</span>
      ${campo('cfgNome', 'Nome de exibição', { padrao: d.nome, limite: 60 })}${campo('cfgLocal', 'Localização', { padrao: d.localizacao, limite: 80 })}
      ${selecao('cfgArea', 'Área comum (opcional)', [['', 'Nenhuma'], ...registros('areascomuns').map((a) => [a.id, a.nome])], { padrao: d.areaComumId || '', dica: 'Nenhuma' })}
      ${mudou ? '<span class="nao-gravado">Alterações ainda não gravadas.</span>' : ''}
      ${botao('Salvar configuração', 'salvarEquipamento', d.id, { desabilitado: !mudou })}
      ${ativo ? secundario('Desativar equipamento', 'desativar', d.id)
        : `<span class="apoio">Desativado: não aceita pedidos de abertura até ser reativado.</span>${botao('Reativar equipamento', 'reativar', d.id)}`}
      ${link('Desvincular do condomínio', 'desvincular', d.id, 'perigo')}`)
    + painel(`${secao('Situação operacional')}<span class="texto-14">Ativação: ${situacaoDoEquipamento(d)}</span><span class="texto-14">Transporte de comandos: Simulado</span>
      <span class="apoio">Abertura é pedida pela portaria; o equipamento não confirma a execução.</span>`)
    + painel(`${secao('Movimentações recebidas')}${movimentos.length
      ? movimentos.map((m) => `<div class="evento"><span class="selo-icone areia">${icone('camera')}</span><div><b>Movimentação detectada</b><small>${comSegundos(m.em)}</small></div></div>`).join('')
      : '<span class="apoio">Nenhuma movimentação registrada.</span>'}`);
}

Telas.EQUIPAMENTOS = () => {
  if (!gerenciaEquipamentos()) return pagina(`${cabecalho('Equipamentos')}<span class="apoio">Disponível para o síndico do condomínio.</span>`);
  const lista = dispositivosDoCondominio();
  const d = lista.find((x) => x.id === App.tela.equipamento) || null;
  App.tela.aoEscolher = null;
  const cartoes = painel(`${secao('Equipamentos do condomínio')}${lista.length ? lista.map((x) => `<button type="button" class="equipamento ${d?.id === x.id ? 'marcado' : ''}"${ac('escolherParaConfigurar', x.id)}>
      ${selo('camera', 'areia')}<span><b>${esc(x.nome)}</b><small>${esc(x.deviceId)}</small><small>${esc(x.localizacao || 'Sem localização informada')}</small></span>${situacao(situacaoDoEquipamento(x))}</button>`).join('')
    : '<span class="apoio">Nenhum equipamento associado. Informe abaixo o identificador gravado no programa do Arduino.</span>'}`);
  const associar = painel(`${secao('Associar equipamento')}<span class="apoio">Informe o mesmo identificador (DEVICE_ID) gravado no programa do Arduino. As movimentações dele passam a aparecer neste condomínio.</span>
    ${campo('novoId', 'Identificador do equipamento', { dica: 'Ex.: lume-portaria-01', limite: 60 })}${campo('novoNome', 'Nome de exibição (opcional)', { limite: 60 })}${campo('novoLocal', 'Localização (opcional)', { dica: 'Ex.: Entrada principal', limite: 80 })}
    ${botao(App.tela.associando ? 'Aguarde…' : 'Associar equipamento', 'associar', null, { desabilitado: App.tela.associando || !valorDoCampo('novoId').trim() })}`);
  const recebimento = painel(`${secao('Recebimento de movimentações')}<span class="texto-14">Servidor conectado ao broker MQTT e aguardando eventos.</span>
    <span class="apoio">Broker: definido na configuração do servidor</span><span class="apoio">Tópico: movimentações do identificador de cada equipamento</span>
    <span class="apoio">Acionamento demonstrativo do portão disponível para a portaria.</span>`);
  return pagina(`${cabecalho('Equipamentos', 'Associe e configure os equipamentos deste condomínio.')}
    <span class="apoio">O controle de visitantes pela portaria funciona mesmo sem equipamentos.</span>
    ${linha('Central de portaria', 'Acompanhar movimentações e visitantes', 'gate', 'principal', 'CENTRAL')}
    <div class="gestao"><div class="g-lista">${cartoes}</div><div class="g-detalhe">${detalheDoEquipamento(d)}</div><div class="g-associar">${associar}</div><div class="g-recebimento">${recebimento}</div></div>`);
};
Acoes.escolherParaConfigurar = (id) => { App.tela.equipamento = Number(id); limparConfiguracao(); };
Acoes.salvarEquipamento = (id) => {
  const d = achar('dispositivos', id);
  Object.assign(d, {
    nome: valorDoCampo('cfgNome', d.nome).trim() || d.deviceId, localizacao: valorDoCampo('cfgLocal', d.localizacao).trim(),
    areaComumId: Number(valorDoCampo('cfgArea', d.areaComumId || '')) || null,
  });
  limparConfiguracao();
  avisar('Configuração gravada.');
};
Acoes.desativar = (id) => {
  const d = achar('dispositivos', id);
  confirmar('Desativar equipamento?', `“${d.nome}” deixa de aceitar pedidos de abertura até ser reativado. Visitantes e cadastros continuam funcionando.`,
    () => { d.status = 'DESATIVADO'; avisar('Equipamento desativado.'); }, { textoConfirmar: 'Desativar' });
};
Acoes.reativar = (id) => { achar('dispositivos', id).status = 'ATIVADO'; avisar('Equipamento reativado.'); };
Acoes.desvincular = (id) => {
  const d = achar('dispositivos', id);
  confirmar('Desvincular equipamento?', `“${d.nome}” sai deste condomínio e fica livre para nova associação. As movimentações já recebidas continuam gravadas.`,
    () => { d.condominioId = null; App.tela.equipamento = null; avisar('Equipamento desvinculado.'); }, { textoConfirmar: 'Desvincular', perigo: true });
};
Acoes.associar = () => {
  const t = App.tela;
  const deviceId = valorDoCampo('novoId').trim();
  t.erros = {};
  if (!/^[\w.-]{3,60}$/.test(deviceId)) { t.erros.novoId = 'Use de 3 a 60 letras, números, ponto, hífen ou sublinhado.'; return; }
  const existente = App.db.dispositivos.find((d) => d.deviceId.toLowerCase() === deviceId.toLowerCase());
  if (existente?.condominioId) return mensagem('Não foi possível associar', 'Este identificador já está associado a um condomínio.', 'erro');
  t.associando = true;
  setTimeout(() => {
    if (App.tela !== t) return;
    const dados = { condominioId: App.sessao.condominioId, nome: valorDoCampo('novoNome').trim() || deviceId, localizacao: valorDoCampo('novoLocal').trim(), areaComumId: null, status: 'ATIVADO', ativadoEm: agoraIso() };
    let d = existente;
    if (d) Object.assign(d, dados);
    else {
      d = { id: proximoId('dispositivos'), deviceId, serie: '', ...dados };
      App.db.dispositivos.push(d);
    }
    Object.assign(t, { associando: false, campos: {}, equipamento: d.id });
    avisar('Equipamento associado.');
    salvar();
    // A primeira movimentação chega pouco depois, como no equipamento ligado.
    setTimeout(() => { if (simularMovimento(d.id)) render(); }, 4000);
  }, 700);
};
