// Cadastros do condomínio: listas, detalhes, formulários, agenda e ações de visita.
const VISIBILIDADES = [['RESTRITA', 'Somente autor e síndico'], ['PORTARIA', 'Autor, síndico e portaria'], ['CONDOMINIO', 'Todo o condomínio']];
const opcoes = (...textos) => textos.map((t) => [t, t]);
const nomeDoUsuario = (id) => achar('usuarios', id)?.nome || '—';
const tituloDoApartamento = (a) => `Bloco ${a.bloco} · Apto ${a.numero}`;

const opcoesDeUnidade = () => registros('apartamentos').map((a) => [a.id, tituloDoApartamento(a)]);
const opcoesDeVisitante = () => registros('visitantes').map((v) => [v.id, v.nome]);
const opcoesDeArea = () => registros('areascomuns').map((a) => [a.id, a.nome]);
const opcoesDeCobranca = () => registros('cobrancas').map((c) => [c.id, `${c.descricao} · ${unidadeCurta(c.apartamentoId)}`]);
const opcoesDePessoa = () => App.db.usuarios
  .filter((u) => App.db.vinculos.some((v) => v.usuarioId === u.id && v.condominioId === App.sessao.condominioId && v.status === 'Aprovado'))
  .map((u) => [u.id, u.nome]);

// c(nome, rótulo, extras): descrição de um campo de formulário.
const c = (nome, rotulo, extras = {}) => ({ nome, rotulo, obrigatorio: !/\(opcional\)|Referência/.test(rotulo), ...extras });
const condominioEmUso = () => c('condominioId', 'Condomínio', { tipo: 'condominio', obrigatorio: false });

const SERVICOS = {
  areascomuns: {
    colecao: 'areascomuns', titulo: 'Áreas comuns', singular: 'área comum', icone: 'sun', guia: 'Consulte a capacidade de cada espaço e os horários das reservas.',
    ficha: (a) => ({ titulo: a.nome, grupo: a.tipo, campos: [['Tipo', a.tipo], ['Capacidade', `${a.capacidade} pessoas`], ['Foto', '—']], vinculos: [['condominios', a.condominioId]] }),
    campos: () => [condominioEmUso(), c('nome', 'Nome'), c('tipo', 'Tipo'), c('capacidade', 'Capacidade', { tipo: 'number' }), c('referencia', 'Referência antiga de foto (texto)')],
  },
  reservas: {
    colecao: 'reservas', titulo: 'Reservas', singular: 'reserva', icone: 'cal', guia: 'Escolha o espaço e consulte a agenda antes de reservar.',
    ficha: (r) => ({ titulo: r.motivo, grupo: dataBr(r.inicio), campos: [['Início', dataHoraBr(r.inicio)], ['Término', dataHoraBr(r.fim)], ['Recorrência', r.recorrencia || '—']], vinculos: [['areascomuns', r.areaComumId], ['usuarios', r.usuarioId]] }),
    campos: () => [c('usuarioId', 'Usuário', { opcoes: papel() === 'MORADOR' ? [[eu().id, eu().nome]] : opcoesDePessoa(), numero: true }), c('areaComumId', 'Área comum', { opcoes: opcoesDeArea(), numero: true }),
      c('inicio', 'Data e hora de início', { tipo: 'datetime-local' }), c('fim', 'Data e hora de término', { tipo: 'datetime-local' }), c('motivo', 'Motivo'), c('recorrencia', 'Recorrência (opcional)')],
    validar: (d) => {
      if (d.fim <= d.inicio) return { fim: 'O término precisa ser depois do início.' };
      const ocupada = App.db.reservas.some((r) => r.id !== App.rota.id && r.areaComumId === d.areaComumId && r.inicio < d.fim && r.fim > d.inicio);
      return ocupada ? { inicio: 'O espaço já está reservado neste período.' } : null;
    },
  },
  visitantes: {
    colecao: 'visitantes', titulo: 'Visitantes', singular: 'visitante', icone: 'pass', guia: 'Guarde o nome, o documento e a foto de quem costuma visitar a unidade.',
    descricaoDoFormulario: 'A autorização de entrada é feita depois, em Visitas.',
    ficha: (v) => ({ titulo: v.nome, grupo: 'Cadastrado', foto: v.foto, comFoto: true, campos: [['Documento', documentoBr(v.documento)], ['Telefone', telefoneBr(v.telefone)], ['E-mail', v.email || '—'], ['Cadastro', dataHoraBr(v.dataRegistro)], ['Foto', v.foto ? 'Fotografia enviada' : '—']], vinculos: [] }),
    campos: () => [c('nome', 'Nome'), c('documento', 'Documento'), c('telefone', 'Telefone (opcional)', { modo: 'tel' }), c('email', 'E-mail (opcional)'), c('foto', 'Fotografia', { tipo: 'foto', obrigatorio: false }), c('referencia', 'Referência antiga de foto (texto)')],
    novo: () => ({ criadoPor: App.sessao.usuarioId, dataRegistro: agoraIso(), foto: null }),
  },
  visitas: {
    colecao: 'visitas', titulo: 'Visitas', singular: 'visita', icone: 'clock', guia: 'Agende a visita com antecedência; a portaria confere a foto na chegada.',
    tituloDoFormulario: 'Agendar visita', descricaoDoFormulario: 'Sem datas, a visita vale a partir de agora por 24 horas. A portaria confere a foto na chegada.',
    ficha: (v) => {
      const p = achar('visitantes', v.visitanteId);
      return {
        titulo: p.nome, grupo: STATUS_DE_VISITA[v.status], foto: p.foto, comFoto: true,
        campos: [['Unidade', unidadeCurta(v.apartamentoId)], ['Início', dataHoraBr(v.inicio)], ['Válida até', dataHoraBr(v.fim)], ['Autorizada por', nomeDoUsuario(v.autorizadoPor)], ['Documento', p.documento],
          v.entrada && ['Entrada', dataHoraBr(v.entrada)], v.saida && ['Saída', dataHoraBr(v.saida)], v.motivo && ['Motivo', v.motivo], ['Foto', p.foto ? 'Fotografia enviada' : '—']].filter(Boolean),
        vinculos: [['visitantes', v.visitanteId], ['apartamentos', v.apartamentoId]],
      };
    },
    campos: () => [c('visitanteId', 'Visitante', { opcoes: opcoesDeVisitante(), numero: true }), c('apartamentoId', 'Unidade de destino', { opcoes: opcoesDeUnidade(), numero: true }),
      c('inicio', 'Início (opcional)', { tipo: 'datetime-local' }), c('fim', 'Válida até (opcional)', { tipo: 'datetime-local' })],
    novo: () => ({ autorizadoPor: App.sessao.usuarioId, status: 'AUTORIZADA', entrada: null, saida: null, motivo: null }),
    preparar: (d) => {
      d.inicio = d.inicio || agoraIso();
      d.fim = d.fim || deslocar({ horas: 24 });
    },
  },
  encomendas: {
    colecao: 'encomendas', titulo: 'Encomendas', singular: 'encomenda', icone: 'box', guia: 'A portaria registra o recebimento e a retirada de cada encomenda.',
    ficha: (e) => ({ titulo: e.descricao, grupo: e.status, campos: [['Código', e.codigo], ['Recebida em', dataHoraBr(e.recebidaEm)], ['Retirada em', dataHoraBr(e.retiradaEm)]], vinculos: [['apartamentos', e.apartamentoId]] }),
    campos: () => [c('apartamentoId', 'Apartamento', { opcoes: opcoesDeUnidade(), numero: true }), c('codigo', 'Código'), c('descricao', 'Descrição'), c('recebidaEm', 'Recebida em', { tipo: 'datetime-local' }),
      c('retiradaEm', 'Retirada em', { tipo: 'datetime-local', obrigatorio: false }), c('status', 'Status', { opcoes: opcoes('Na portaria', 'Retirada') })],
    padroes: () => ({ status: 'Na portaria', recebidaEm: agoraIso().slice(0, 16) }),
  },
  ocorrencias: {
    colecao: 'ocorrencias', titulo: 'Ocorrências', singular: 'ocorrência', icone: 'flag', guia: 'Abra um relato para acompanhar o andamento da ocorrência.',
    ficha: (o) => ({ titulo: o.descricao, grupo: o.status, campos: [['Categoria', o.categoria], ['Situação', o.status], ['Abertura', dataHoraBr(o.criadaEm)], ['Quem pode ver', VISIBILIDADES.find((v) => v[0] === o.visibilidade)?.[1] || 'Não informada']].concat(o.resposta ? [['Resposta', o.resposta]] : []), vinculos: [['condominios', o.condominioId]] }),
    campos: () => [condominioEmUso(), c('categoria', 'Categoria', { opcoes: opcoes('Manutenção', 'Segurança', 'Barulho', 'Cobrança indevida', 'Limpeza', 'Outro') }),
      c('descricao', 'Descrição', { dica: 'Descreva com pelo menos 10 caracteres', limite: 255 }),
      c('visibilidade', 'Quem pode ver', { opcoes: VISIBILIDADES, obrigatorio: false, dica: App.rota.id ? 'Manter a atual' : VISIBILIDADES[0][1] }),
      ...(App.rota.id && papel() === 'SINDICO' ? [c('status', 'Status', { opcoes: opcoes('Aberta', 'Em andamento', 'Resolvida') })] : [])],
    novo: () => ({ autorId: App.sessao.usuarioId, status: 'Aberta', resposta: '', criadaEm: agoraIso() }),
    preparar: (d) => { d.visibilidade = d.visibilidade || 'RESTRITA'; },
    validar: (d) => (d.descricao.trim().length < 10 ? { descricao: 'Descreva com pelo menos 10 caracteres.' } : null),
  },
  cobrancas: {
    colecao: 'cobrancas', titulo: 'Cobranças', singular: 'cobrança', icone: 'wallet', guia: 'Confira a unidade, a competência e o vencimento.',
    ficha: (x) => ({ titulo: x.descricao, grupo: competenciaBr(x.competencia), campos: [['Valor', moeda(x.valor)], ['Vencimento', dataBr(x.vencimento)], ['Competência', competenciaBr(x.competencia)]], vinculos: [['apartamentos', x.apartamentoId]] }),
    campos: () => [c('apartamentoId', 'Apartamento', { opcoes: opcoesDeUnidade(), numero: true }), c('competencia', 'Competência (mês de referência)', { tipo: 'month' }), c('valor', 'Valor', { tipo: 'number', dinheiro: true }),
      c('descricao', 'Descrição'), c('vencimento', 'Data de vencimento', { tipo: 'date' })],
  },
  pagamentos: {
    colecao: 'pagamentos', titulo: 'Pagamentos', singular: 'pagamento', icone: 'wallet', guia: 'Cada pagamento identifica a cobrança de origem e quem o confirmou.',
    ficha: (p) => ({ titulo: moeda(p.valor), grupo: p.formaPagamento, campos: [['Valor', moeda(p.valor)], ['Data', dataBr(p.dataPagamento)], ['Forma', p.formaPagamento]], vinculos: [['cobrancas', p.cobrancaId], ['usuarios', p.confirmadoPorId]] }),
    campos: () => [c('cobrancaId', 'Cobrança', { opcoes: opcoesDeCobranca(), numero: true }), c('valor', 'Valor pago', { tipo: 'number', dinheiro: true }), c('dataPagamento', 'Data de pagamento', { tipo: 'date' }),
      c('formaPagamento', 'Forma de pagamento', { opcoes: opcoes('PIX', 'Dinheiro', 'Cartão', 'Transferência', 'Boleto', 'Outro') }), c('confirmadoPorId', 'Confirmado por', { opcoes: opcoesDePessoa(), numero: true })],
    padroes: () => ({ confirmadoPorId: App.sessao.usuarioId, dataPagamento: hojeIso() }),
  },
  despesas: {
    colecao: 'despesas', titulo: 'Despesas', singular: 'despesa', icone: 'chart', guia: 'Consulte a categoria, o vencimento e a data de pagamento.',
    ficha: (d) => ({ titulo: d.descricao, grupo: d.categoria, campos: [['Valor', moeda(d.valor)], ['Vencimento', dataBr(d.vencimento)], ['Pagamento', dataBr(d.dataPagamento)]], vinculos: [['condominios', d.condominioId]] }),
    campos: () => [condominioEmUso(), c('descricao', 'Descrição'), c('categoria', 'Categoria'), c('valor', 'Valor', { tipo: 'number', dinheiro: true }), c('vencimento', 'Vencimento', { tipo: 'date' }),
      c('dataPagamento', 'Data do pagamento (opcional)', { tipo: 'date' })],
  },
  usuarios: {
    colecao: 'usuarios', titulo: 'Usuários', singular: 'usuário', icone: 'person', guia: 'Moradores e porteiros do condomínio. O síndico pode cadastrar novas pessoas.',
    tituloDoFormulario: 'Cadastrar pessoa', tituloDaEdicao: 'Editar meus dados',
    ficha: (u) => ({ titulo: u.nome, grupo: 'Conta de usuário', foto: u.foto, comFoto: true, campos: [['E-mail', u.email], ['Telefone', telefoneBr(u.telefone)], ['CPF', cpfBr(u.cpf)], ['Cadastro', dataHoraBr(u.dataCadastro)], ['Foto', u.foto ? 'Fotografia enviada' : '—']], vinculos: [] }),
    campos: () => App.rota.id
      ? [c('nome', 'Nome'), c('cpf', 'CPF (opcional)'), c('email', 'E-mail'), c('telefone', 'Telefone (opcional)')]
      : [c('nome', 'Nome'), c('cpf', 'CPF (opcional)'), c('email', 'E-mail'), c('senha', 'Senha provisória', { tipo: 'password' }), c('confirmacao', 'Confirmar senha', { tipo: 'password' }), c('telefone', 'Telefone (opcional)'),
        c('papel', 'Perfil', { opcoes: [['MORADOR', 'Morador'], ['PORTARIA', 'Porteiro']] }),
        ...(valorDoCampo('papel', 'MORADOR') === 'MORADOR' ? [c('apartamentoId', 'Unidade', { opcoes: opcoesDeUnidade(), numero: true })] : [])],
    padroes: () => ({ papel: 'MORADOR' }),
    validar: (d) => {
      if (!emailValido(d.email)) return { email: 'Informe um e-mail válido.' };
      if (App.db.usuarios.some((u) => u.id !== App.rota.id && u.email.toLowerCase() === d.email.toLowerCase())) return { email: 'Já existe uma conta com este e-mail.' };
      if (!App.rota.id && d.senha.length < 6) return { senha: 'A senha precisa ter de 6 a 50 caracteres.' };
      if (!App.rota.id && d.senha !== d.confirmacao) return { confirmacao: 'As senhas ainda não são iguais.' };
      return null;
    },
    novo: () => ({ foto: null, dataCadastro: agoraIso() }),
    depois: (usuario, d) => {
      if (!d.papel) return;
      const id = proximoId('vinculos');
      App.db.vinculos.push({ id, usuarioId: usuario.id, condominioId: App.sessao.condominioId, papel: d.papel, apartamentoId: d.papel === 'MORADOR' ? d.apartamentoId : null, status: 'Aguardando', criadaEm: agoraIso(), motivo: '' });
      aprovarPedido(id);
      delete usuario.senha; delete usuario.confirmacao; delete usuario.papel; delete usuario.apartamentoId; delete usuario.condominioId;
    },
  },
  apartamentos: {
    colecao: 'apartamentos', titulo: 'Apartamentos', singular: 'apartamento', icone: 'home', guia: 'Identifique cada unidade pelo condomínio, bloco e número.',
    ficha: (a) => ({ titulo: tituloDoApartamento(a), grupo: a.bloco, campos: [['Andar', a.andar], ['Interfone', a.interfone || '—'], ['Número', String(a.numero)]], vinculos: [['condominios', a.condominioId]] }),
    campos: () => [condominioEmUso(), c('bloco', 'Bloco'), c('numero', 'Número', { tipo: 'number' }), c('andar', 'Andar'), c('interfone', 'Interfone', { obrigatorio: false })],
  },
  condominios: {
    colecao: 'condominios', titulo: 'Condomínios', singular: 'condomínio', icone: 'building', guia: 'Consulte o endereço e os apartamentos de cada condomínio.',
    ficha: (x) => ({ titulo: x.nome, grupo: x.cidade, campos: [['Endereço', `${x.rua}, ${x.numero}`], ['Bairro', x.bairro], ['Cidade', x.cidade], ['CNPJ', cnpjBr(x.cnpj)], ['UF', x.uf || '—'], ['CEP', cepBr(x.cep)], ['Descrição', x.descricao || '—'], ['Foto', '—']], vinculos: [] }),
    campos: () => [c('nome', 'Nome'), c('cnpj', 'CNPJ'), c('cep', 'CEP (opcional)'), c('rua', 'Rua'), c('numero', 'Número', { tipo: 'number' }), c('bairro', 'Bairro'), c('cidade', 'Cidade'), c('uf', 'UF (opcional)'), c('descricao', 'Descrição (opcional)'), c('referencia', 'Referência antiga de foto (texto)')],
    depois: (condominio) => {
      if (App.rota.id) return;
      delete condominio.condominioId;
      App.db.vinculos.push({ id: proximoId('vinculos'), usuarioId: App.sessao.usuarioId, condominioId: condominio.id, papel: 'SINDICO', apartamentoId: null, status: 'Aprovado', criadaEm: agoraIso(), motivo: '' });
      usarCondominio(condominio.id);
    },
  },
};

function podeAlterar(id, item) {
  if (id === 'visitantes') return papel() !== 'MORADOR' || item.criadoPor === App.sessao.usuarioId;
  if (id === 'ocorrencias') return papel() === 'SINDICO' || item.autorId === App.sessao.usuarioId;
  if (id === 'reservas') return papel() !== 'MORADOR' || item.usuarioId === App.sessao.usuarioId;
  if (id === 'usuarios') return item.id === App.sessao.usuarioId;
  return true;
}
const podeEditar = (id, item) => !!modulo(id)?.editar && podeAlterar(id, item);
const podeExcluir = (id, item) => !!modulo(id)?.excluir && podeAlterar(id, item);

function cartaoDeRegistro(id, item) {
  const s = SERVICOS[id];
  const f = s.ficha(item);
  const marcaDoCartao = f.comFoto ? fotoOuIniciais(f.foto, f.titulo, 'cartao') : selo(s.icone, 'areia');
  return `<article class="registro" tabindex="0" role="button"${ac('ir', `DETALHE:${id}:${item.id}`)}>
    <div class="cabeca">${marcaDoCartao}<div class="titulos"><b>${esc(f.titulo)}</b>${f.grupo ? `<span class="grupo">${esc(f.grupo)}</span>` : ''}</div>
      ${podeEditar(id, item) ? `<button type="button" class="redondo"${ac('ir', `FORM:${id}:${item.id}`)} aria-label="Editar ${esc(f.titulo)}">${icone('edit', 'cheio')}</button>` : ''}
      ${podeExcluir(id, item) ? `<button type="button" class="redondo apagar"${ac('excluir', `${id}:${item.id}`)} aria-label="Excluir ${esc(f.titulo)}">${icone('trash')}</button>` : ''}</div>
    <div class="campos">${f.campos.slice(0, 3).map(([r, v]) => `<div class="par"><small>${esc(r)}</small><span>${esc(v)}</span></div>`).join('')}</div></article>`;
}

function painelDeEsperados() {
  if (!['PORTARIA', 'SINDICO'].includes(papel())) return '';
  const dia = App.tela.diaConsultado || hojeIso();
  const lista = visitasEsperadas(dia);
  return painel(`${secao('Visitantes esperados')}${campo('dia', 'Dia (vazio mostra hoje)', { tipo: 'date' })}${link('Consultar', 'consultarDia')}
    ${App.tela.consultando ? progresso() : lista.length ? lista.map((v) => {
      const p = achar('visitantes', v.visitanteId);
      return `<div class="esperado">${fotoOuIniciais(p.foto, p.nome, 'pequena')}${linha(p.nome, `Unidade ${unidadeCurta(v.apartamentoId)} · ${STATUS_DE_VISITA[v.status]} · até ${dataHoraBr(v.fim)} · autorizado por ${nomeDoUsuario(v.autorizadoPor)}`, 'pass', 'ir', `DETALHE:visitas:${v.id}`)}</div>`;
    }).join('') : '<span class="apoio">Ninguém é esperado neste dia.</span>'}`);
}
Acoes.consultarDia = () => {
  const t = App.tela;
  t.diaConsultado = valorDoCampo('dia');
  t.consultando = true;
  setTimeout(() => { t.consultando = false; render(); }, 500);
};

Telas.LISTA = () => {
  const id = App.rota.modulo;
  const m = modulo(id);
  if (!SERVICOS[id]) return listaDoPortal(id);
  const s = SERVICOS[id];
  if (!m) return pagina(`${cabecalho(s.titulo)}${aviso('Serviço não disponível para o seu perfil neste condomínio.', 'atencao')}`);
  const busca = valorDoCampo('busca');
  const filtro = App.tela.filtro || '';
  const todos = registros(s.colecao);
  const grupos = [...new Set(todos.map((x) => s.ficha(x).grupo).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const itens = todos.filter((x) => {
    const f = s.ficha(x);
    return (!filtro || f.grupo === filtro) && contem([f.titulo, f.grupo, x.id, ...f.campos.map((p) => p[1]), ...f.vinculos.map(([k, v]) => { const alvo = achar(SERVICOS[k].colecao, v); return alvo ? SERVICOS[k].ficha(alvo).titulo : ''; })].join(' '), busca);
  });
  const principal = id === 'reservas' ? ['Escolher espaço', 'ir', 'AGENDA'] : id === 'ocorrencias' ? ['Relatar ocorrência', 'ir', 'FORM:ocorrencias']
    : id === 'visitas' ? ['Agendar visita', 'ir', 'FORM:visitas'] : [`Adicionar ${s.singular}`, 'ir', `FORM:${id}`];
  return pagina(`${cabecalho(s.titulo)}
    <div class="guia-em-linha">${mascote('feliz')}<p>${s.guia}</p></div>
    ${m.criar ? botao(principal[0], principal[1], principal[2], { classe: 'estreito' }) : ''}
    ${id === 'visitas' ? painelDeEsperados() : ''}
    ${campo('busca', 'Buscar', { dica: id === 'visitantes' ? 'Nome ou documento do visitante' : `Buscar em ${s.titulo.toLowerCase()}` })}
    ${grupos.length ? filtros([['', 'Todos'], ...grupos.map((g) => [g, g])], filtro, 'filtrar') : ''}
    <div class="contagem"><span>${itens.length} registro(s)</span>${link('Atualizar', 'recarregar', null, '', App.tela.carregando)}</div>
    ${App.tela.carregando ? `<div class="carregando-lista"><span>Carregando…</span>${progresso()}</div>` : ''}
    ${!itens.length ? (busca || filtro
      ? estadoVazio('Nada com esse filtro', 'Altere a busca ou limpe os filtros para ver os outros registros.', 'duvida', 'Limpar filtros', 'limparFiltros')
      : estadoVazio('Nenhum registro por aqui ainda', m.criar ? 'Use o botão principal acima para fazer o primeiro cadastro.' : 'Os registros aparecem aqui assim que forem cadastrados no condomínio.', 'sono'))
      : grade(itens.map((x) => cartaoDeRegistro(id, x)), 270)}`);
};
Acoes.filtrar = (v) => (App.tela.filtro = v);
Acoes.limparFiltros = () => { App.tela.filtro = ''; App.tela.campos.busca = ''; };

const GRUPO_DO_CAMPO = {
  Endereço: 'Endereço', Bairro: 'Endereço', Cidade: 'Endereço', UF: 'Endereço', CEP: 'Endereço',
  Início: 'Datas e horários', Término: 'Datas e horários', 'Válida até': 'Datas e horários', Entrada: 'Datas e horários', Saída: 'Datas e horários', Recorrência: 'Datas e horários', Abertura: 'Datas e horários', 'Recebida em': 'Datas e horários', 'Retirada em': 'Datas e horários',
  Valor: 'Valores', Vencimento: 'Valores', Competência: 'Valores', Pagamento: 'Valores', Data: 'Valores', Forma: 'Valores',
  'E-mail': 'Contato', Telefone: 'Contato', Interfone: 'Contato',
};

function excluirRegistro(colecao, id) {
  App.db[colecao] = App.db[colecao].filter((x) => x.id !== id);
  salvar();
}

Telas.DETALHE = () => {
  const { modulo: id, id: registro } = App.rota;
  if (!SERVICOS[id]) return detalheDoPortal(id, registro);
  const s = SERVICOS[id];
  const item = achar(s.colecao, registro);
  if (!item) return pagina(`${cabecalho('Registro indisponível')}${secundario('Voltar', 'voltar')}`);
  const f = s.ficha(item);
  const grupos = {};
  f.campos.filter(([r]) => !(f.comFoto && r === 'Foto')).forEach(([r, v]) => (grupos[GRUPO_DO_CAMPO[r] || 'Informações'] ||= []).push([r, v]));
  const principal = `${f.comFoto ? fotoOuIniciais(f.foto, f.titulo, 'grande') : ''}${Object.entries(grupos).map(([t, d]) => grupoDeDados(t, d)).join('')}<span class="apoio menor">Registro nº ${registro}</span>`;
  let lateral = '';
  if (id === 'areascomuns' && modulo('reservas')?.criar) lateral += botao('Consultar agenda e reservar', 'agendaDaArea', registro);
  if (id === 'visitantes' && modulo('visitas')?.criar) lateral += botao('Agendar visita', 'novaCom', `visitas|visitanteId|${registro}`);
  if (id === 'visitas') lateral += acoesDaVisita(item);
  if (id === 'cobrancas' && modulo('pagamentos')?.criar) lateral += botao('Registrar pagamento', 'novaCom', `pagamentos|cobrancaId|${registro}`);
  if (id === 'encomendas' && item.status === 'Na portaria' && papel() === 'PORTARIA') lateral += botao('Confirmar retirada', 'retirar', registro);
  if (id === 'ocorrencias' && papel() === 'SINDICO' && item.status !== 'Resolvida') {
    if (item.status === 'Aberta') lateral += secundario('Atender', 'tratar', `atender:${registro}`);
    lateral += botao('Resolver', 'tratar', `resolver:${registro}`);
  }
  if (podeEditar(id, item)) lateral += secundario(`Editar ${s.singular}`, 'ir', `FORM:${id}:${registro}`);
  if (podeExcluir(id, item)) lateral += link('Excluir registro', 'excluir', `${id}:${registro}`, 'perigo');
  const ligados = f.vinculos.map(([k, v]) => [k, achar(SERVICOS[k].colecao, v)]).filter(([, x]) => x);
  if (ligados.length) lateral += secao('Ligado a') + ligados.map(([k, x]) => linha(SERVICOS[k].ficha(x).titulo, SERVICOS[k].titulo, SERVICOS[k].icone, 'ir', `DETALHE:${k}:${x.id}`)).join('');
  const relacionados = Object.keys(SERVICOS).filter(modulo).flatMap((k) => registros(SERVICOS[k].colecao)
    .filter((x) => SERVICOS[k].ficha(x).vinculos.some(([mk, mv]) => mk === id && mv === registro)).map((x) => [k, x]));
  if (relacionados.length) lateral += secao('Relacionados') + relacionados.slice(0, 12).map(([k, x]) => linha(SERVICOS[k].ficha(x).titulo, SERVICOS[k].titulo, SERVICOS[k].icone, 'ir', `DETALHE:${k}:${x.id}`)).join('');
  return pagina(`${cabecalho(f.titulo, f.grupo, s.titulo)}${duasColunas(principal, lateral)}`);
};

Acoes.excluir = (par) => {
  const [id, registro] = par.split(':');
  const s = SERVICOS[id];
  const item = achar(s.colecao, registro);
  confirmar(`Excluir ${s.singular}?`, `“${s.ficha(item).titulo}” sairá da listagem.`, () => {
    if (id === 'usuarios' && item.id === App.sessao.usuarioId) return mensagem('Não foi possível excluir', 'A conta em uso não pode ser excluída.', 'erro');
    if (id === 'visitantes' && App.db.visitas.some((v) => v.visitanteId === item.id)) return mensagem('Não foi possível excluir', 'Este visitante tem visitas registradas.', 'erro');
    excluirRegistro(s.colecao, item.id);
    if (App.rota.pagina === 'DETALHE') voltar();
    avisar('Registro excluído.');
  }, { textoConfirmar: 'Excluir', perigo: true });
};
Acoes.agendaDaArea = (id) => { ir('AGENDA'); App.tela.campos.area = id; };
Acoes.novaCom = (par) => {
  const [id, nome, valor] = par.split('|');
  ir('FORM', { modulo: id });
  App.tela.campos[nome] = valor;
};
Acoes.retirar = (id) => {
  const e = achar('encomendas', id);
  abrirDialogo({ titulo: 'Confirmar retirada', texto: `${e.codigo} · ${e.descricao}`, botoes: [{ texto: 'Cancelar', estilo: 'contorno' }, { texto: 'Confirmar', estilo: 'primario', acao: () => {
    Object.assign(e, { status: 'Retirada', retiradaEm: agoraIso() });
    avisar('Situação atualizada.');
    salvar();
  } }] });
};
Acoes.tratar = (par) => {
  const [op, id] = par.split(':');
  const o = achar('ocorrencias', id);
  const resolver = op === 'resolver';
  abrirDialogo({
    titulo: resolver ? 'Resolver' : 'Atender', texto: o.descricao,
    corpo: () => campoDeDialogo('resposta', 'Resposta da administração', resolver ? 'Obrigatória' : 'Opcional'),
    botoes: [{ texto: 'Cancelar', estilo: 'contorno' }, { texto: 'Confirmar', estilo: 'primario', valido: (d) => !resolver || !!(d.resposta || '').trim() || !!o.resposta, acao: (d) => {
      Object.assign(o, { status: resolver ? 'Resolvida' : 'Em andamento', resposta: (d.resposta || '').trim() || o.resposta });
      avisar('Situação atualizada.');
      salvar();
    } }],
  });
};

// ---------- Visitas ----------
const VISITA = {
  autorizar: (v) => Object.assign(v, { status: 'LIBERADA_PELA_PORTARIA' }),
  entrada: (v) => Object.assign(v, { status: 'ENTRADA_REGISTRADA', entrada: agoraIso() }),
  saida: (v) => Object.assign(v, { status: 'FINALIZADA', saida: agoraIso() }),
  recusar: (v, motivo) => Object.assign(v, { status: 'RECUSADA', motivo }),
  cancelar: (v, motivo) => Object.assign(v, { status: 'CANCELADA', motivo: motivo || null }),
};
const RESULTADO_DA_VISITA = { autorizar: 'Entrada autorizada: %. Se houver equipamento, peça o acionamento; depois registre a entrada.', entrada: 'Entrada registrada: %.', saida: 'Saída registrada: %.', recusar: 'Entrada recusada: %.', cancelar: 'Autorização cancelada: %.' };

function operarVisita(operacao, id, motivo) {
  const v = achar('visitas', id);
  VISITA[operacao](v, motivo);
  salvar();
  mensagem('Portaria', RESULTADO_DA_VISITA[operacao].replace('%', achar('visitantes', v.visitanteId).nome), 'confirmacao');
}

function acoesDaVisita(v) {
  const porteiro = papel() === 'PORTARIA';
  let html = '';
  if (porteiro && v.status === 'AUTORIZADA') html += botao('Autorizar entrada', 'visita', `autorizar:${v.id}`);
  if (porteiro && v.status === 'LIBERADA_PELA_PORTARIA') html += botao('Registrar entrada', 'visita', `entrada:${v.id}`);
  if (porteiro && v.status === 'ENTRADA_REGISTRADA') html += botao('Registrar saída', 'visita', `saida:${v.id}`);
  if (porteiro && ['AUTORIZADA', 'LIBERADA_PELA_PORTARIA'].includes(v.status)) html += secundario('Recusar entrada', 'visita', `recusar:${v.id}`);
  if (!porteiro && v.status === 'AUTORIZADA') html += secundario('Cancelar autorização', 'visita', `cancelar:${v.id}`);
  return html;
}

Acoes.visita = (par) => {
  const [operacao, id] = par.split(':');
  const v = achar('visitas', id);
  const nome = achar('visitantes', v.visitanteId).nome;
  if (operacao === 'autorizar') return operarVisita(operacao, v.id);
  const titulos = { entrada: 'Registrar entrada', saida: 'Registrar saída', recusar: 'Recusar entrada', cancelar: 'Cancelar autorização' };
  const perguntas = { entrada: `Confirma que ${nome} entrou no condomínio? O registro não depende do acionamento do portão.`, saida: `Confirma que ${nome} saiu do condomínio?` };
  abrirDialogo({
    titulo: titulos[operacao], texto: `${nome} · unidade ${unidadeCurta(v.apartamentoId)}`,
    corpo: () => perguntas[operacao] ? `<p>${esc(perguntas[operacao])}</p>` : campoDeDialogo('motivo', 'Motivo', operacao === 'recusar' ? 'Obrigatório' : 'Opcional'),
    botoes: [{ texto: 'Voltar', estilo: 'contorno' }, { texto: 'Confirmar', estilo: 'primario', valido: (d) => operacao !== 'recusar' || !!(d.motivo || '').trim(), acao: (d) => operarVisita(operacao, v.id, (d.motivo || '').trim()) }],
  });
};

// ---------- Formulários ----------
function desenharCampo(d, valores) {
  const padrao = valores[d.nome] ?? '';
  if (d.tipo === 'condominio') return `<label class="campo"><span class="rotulo">Condomínio</span><span class="caixa"><input disabled value="${esc(condominioAtivo()?.nome || '')}" aria-label="Condomínio"></span></label>`;
  if (d.opcoes) return selecao(d.nome, d.rotulo, d.opcoes, { padrao, dica: d.dica });
  if (d.tipo === 'foto') {
    const foto = valorDoCampo(d.nome, padrao);
    return `<div class="campo"><span class="rotulo">Fotografia</span><div class="envio-de-foto">${fotoOuIniciais(foto, valorDoCampo('nome', valores.nome || ''), 'media')}
      <label class="botao secundario arquivo"><span>${foto ? 'Trocar fotografia' : 'Escolher fotografia'}</span><input type="file" accept="image/*" data-foto="${d.nome}"></label></div></div>`;
  }
  return campo(d.nome, d.rotulo, { tipo: d.tipo || 'text', padrao, dica: d.dica, limite: d.limite, modo: d.dinheiro ? 'decimal' : d.modo });
}

Telas.FORM = () => {
  const { modulo: id, id: registro } = App.rota;
  if (!SERVICOS[id]) return formularioDoPortal(id);
  const s = SERVICOS[id];
  const item = registro ? achar(s.colecao, registro) : null;
  const valores = item ? { ...item } : (s.padroes?.() || {});
  ['inicio', 'fim', 'recebidaEm', 'retiradaEm'].forEach((k) => { if (valores[k]) valores[k] = valores[k].slice(0, 16); });
  if (id === 'visitas' && !registro && papel() === 'MORADOR' && minhasUnidades().length === 1) valores.apartamentoId = minhasUnidades()[0];
  if (id === 'reservas' && !registro) valores.usuarioId = App.sessao.usuarioId;
  const titulo = registro ? (s.tituloDaEdicao || `Editar ${s.singular}`) : (s.tituloDoFormulario || `Cadastrar ${s.singular}`);
  let campos = s.campos().map((d) => desenharCampo(d, valores));
  if (id === 'visitas') {
    const escolhido = achar('visitantes', valorDoCampo('visitanteId', valores.visitanteId));
    const extra = `${!registros('visitantes').length ? '<span class="apoio">Nenhum visitante cadastrado ainda. Cadastre a pessoa, com a fotografia, para agendar.</span>' : ''}
      ${escolhido ? `<div class="escolhido">${fotoOuIniciais(escolhido.foto, escolhido.nome, 'pequena')}<div><b>${esc(escolhido.nome)}</b><small>${esc(escolhido.foto ? escolhido.documento : `${escolhido.documento} · sem fotografia`)}</small></div></div>` : ''}
      ${secundario('Cadastrar novo visitante', 'ir', 'FORM:visitantes')}`;
    campos.splice(1, 0, extra);
  }
  const gravando = App.tela.gravando;
  return `<div class="pagina formulario-base" data-rolagem="pagina"><div class="tela-base"><div class="principal">
      ${cabecalho(titulo, s.descricaoDoFormulario)}
      <form class="cartao-formulario" data-enviar="gravar">${campos.join('')}
        <div class="acoes-do-formulario">${botao(gravando ? 'Gravando…' : 'Gravar', 'gravar', null, { desabilitado: gravando })}${secundario('Limpar Campos', 'limparFormulario')}</div>
        ${link('← Voltar à listagem', 'descartar', null, 'discreto')}</form></div>
    ${guiaLumi(s.guia)}</div></div>`;
};
Acoes.limparFormulario = () => { App.tela.campos = {}; App.tela.erros = {}; };
Acoes.descartar = () => confirmar('Descartar preenchimento?', 'Os campos preenchidos nesta tela serão descartados.', () => voltar(), { textoConfirmar: 'Descartar', perigo: true });

Acoes.gravar = () => {
  const { modulo: id, id: registro } = App.rota;
  if (!SERVICOS[id]) return gravarNoPortal(id);
  const s = SERVICOS[id];
  const t = App.tela;
  const item = registro ? achar(s.colecao, registro) : null;
  const base = item ? { ...item } : (s.padroes?.() || {});
  if (id === 'visitas' && !item && papel() === 'MORADOR' && minhasUnidades().length === 1) base.apartamentoId = minhasUnidades()[0];
  if (id === 'reservas' && !item) base.usuarioId = App.sessao.usuarioId;
  const dados = {};
  t.erros = {};
  s.campos().filter((d) => d.tipo !== 'condominio').forEach((d) => {
    let v = valorDoCampo(d.nome, base[d.nome] ?? '');
    if (d.obrigatorio && !String(v).trim()) t.erros[d.nome] = 'Preencha este campo.';
    if (d.dinheiro) v = Number(String(v).replace(',', '.'));
    else if ((d.numero || d.tipo === 'number') && v !== '') v = Number(v);
    dados[d.nome] = typeof v === 'string' && d.tipo !== 'password' ? v.trim() : v;
  });
  if (!Object.keys(t.erros).length) Object.assign(t.erros, s.validar?.({ ...base, ...dados }) || {});
  if (Object.keys(t.erros).length) return mensagem('Aviso', 'Confira os campos destacados antes de gravar.', 'atencao');
  t.gravando = true;
  setTimeout(() => {
    if (App.tela !== t) return;
    delete dados.referencia;
    s.preparar?.(dados);
    if (item) Object.assign(item, dados);
    else {
      const novo = { id: proximoId(s.colecao), condominioId: App.sessao.condominioId, ...(s.novo?.() || {}), ...(s.padroes?.() || {}), ...dados };
      if (id === 'visitas' && papel() === 'MORADOR' && !novo.apartamentoId) novo.apartamentoId = minhasUnidades()[0];
      App.db[s.colecao].push(novo);
      s.depois?.(novo, dados);
    }
    if (id === 'condominios' && !registro) trocar('INICIO');
    else voltar();
    avisar('Registro salvo.');
    salvar();
    render();
  }, 600);
};

// ---------- Agenda ----------
Telas.AGENDA = () => {
  const t = App.tela;
  const hoje = hojeIso();
  const dia = t.dia || hoje;
  const mes = t.mes || hoje.slice(0, 7);
  const [ano, numeroDoMes] = mes.split('-').map(Number);
  const primeiro = new Date(ano, numeroDoMes - 1, 1);
  const dias = new Date(ano, numeroDoMes, 0).getDate();
  const celulas = [...Array(primeiro.getDay()).fill(null), ...Array.from({ length: dias }, (_, i) => `${mes}-${dois(i + 1)}`)];
  const area = Number(valorDoCampo('area'));
  const horarios = [8, 10, 12, 14, 16, 18, 20].map((h) => {
    const a = `${dia}T${dois(h)}:00:00`;
    const b = `${dia}T${dois(h + 2)}:00:00`;
    const livre = a > agoraIso() && !App.db.reservas.some((r) => r.areaComumId === area && r.inicio < b && r.fim > a);
    return `<button type="button" class="filtro horario ${t.horario === h && livre ? 'ativo' : ''}"${ac('horario', h)}${livre ? '' : ' disabled'}>${livre ? `${h}h – ${h + 2}h` : `${h}h · indisponível`}</button>`;
  });
  t.aoEscolher = () => (t.horario = null);
  return pagina(`${cabecalho('Agenda dos espaços', 'Escolha o dia e um período de duas horas.')}
    ${selecao('area', 'Área comum', opcoesDeArea())}
    ${registros('areascomuns').length ? '' : '<span class="apoio">Nenhuma área comum cadastrada.</span>'}
    ${painel(`<div class="mes">${link('‹', 'mudarMes', -1, '', mes <= hoje.slice(0, 7))}<b>${MESES[numeroDoMes - 1]} de ${ano}</b>${link('›', 'mudarMes', 1)}</div>
      <div class="calendario">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d) => `<span>${d}</span>`).join('')}
      ${celulas.map((d) => d ? `<button type="button" class="${d === dia ? 'marcado' : ''}"${ac('dia', d)}${d < hoje ? ' disabled' : ''}>${Number(d.slice(8))}</button>` : '<i></i>').join('')}</div>`)}
    ${area ? `${secao(`Horários de ${dataBr(dia)}`)}${grade(horarios, 110)}
      ${t.horario ? botao('Revisar reserva', 'revisarReserva') : ''}${link('Informar outro período', 'outroPeriodo')}` : ''}`);
};
Acoes.mudarMes = (passo) => {
  const [ano, mes] = (App.tela.mes || hojeIso().slice(0, 7)).split('-').map(Number);
  const d = new Date(ano, mes - 1 + Number(passo), 1);
  App.tela.mes = `${d.getFullYear()}-${dois(d.getMonth() + 1)}`;
};
Acoes.dia = (d) => { App.tela.dia = d; App.tela.horario = null; };
Acoes.horario = (h) => (App.tela.horario = Number(h));
Acoes.revisarReserva = () => {
  const { dia = hojeIso(), horario } = App.tela;
  const area = valorDoCampo('area');
  ir('FORM', { modulo: 'reservas' });
  Object.assign(App.tela.campos, { areaComumId: area, inicio: `${dia}T${dois(horario)}:00`, fim: `${dia}T${dois(horario + 2)}:00` });
};
Acoes.outroPeriodo = () => {
  const area = valorDoCampo('area');
  ir('FORM', { modulo: 'reservas' });
  App.tela.campos.areaComumId = area;
};
