// Membros, moradores por unidade e pedidos de acesso.
const TIPOS_DE_OCUPACAO = [['PROPRIETARIO', 'Proprietário'], ['LOCATARIO', 'Locatário'], ['DEPENDENTE', 'Dependente']];
const SITUACOES_DO_PORTAL = {
  membros: ['Ativo', 'Suspenso', 'Encerrado'],
  ocupacoes: ['Vigente', 'Encerrada'],
  vinculos: ['Aguardando', 'Aprovado', 'Recusado', 'Encerrado'],
};
const dataComHora = (iso) => (iso ? `${dataBr(iso)} às ${iso.slice(11, 16)}` : '');
const apartamentoCompleto = (id) => (id ? `${nomeDaUnidade(id)} · ${achar('condominios', achar('apartamentos', id).condominioId).nome}` : '');

const MONTAR_LINHA = {
  membros(v) {
    const u = achar('usuarios', v.usuarioId);
    const c = achar('condominios', v.condominioId);
    const status = v.status === 'Aprovado' ? 'Ativo' : v.status;
    const unidade = v.apartamentoId ? nomeDaUnidade(v.apartamentoId) : '';
    const sindico = papel() === 'SINDICO';
    const acoes = !sindico || v.usuarioId === App.sessao.usuarioId ? []
      : status === 'Ativo' ? ['Suspender', 'Encerrar'] : status === 'Suspenso' ? ['Reativar', 'Encerrar'] : [];
    return {
      id: v.id, papel: v.papel, status, acoes,
      titulo: [u.nome, PAPEIS[v.papel], unidade].filter(Boolean).join(' · '), contexto: c.nome,
      dados: [['Condomínio', c.nome], ['Pessoa', u.nome], ['Telefone', sindico && u.telefone ? telefoneBr(u.telefone) : ''], ['E-mail', sindico ? u.email : ''], ['Perfil', PAPEIS[v.papel]], ['Unidades', unidade]],
    };
  },
  ocupacoes(o) {
    const v = achar('vinculos', o.vinculoId);
    const u = achar('usuarios', v.usuarioId);
    const status = o.fim ? 'Encerrada' : 'Vigente';
    return {
      id: o.id, status, acoes: o.fim ? [] : ['Encerrar'],
      titulo: `${u.nome} · ${nomeDaUnidade(o.apartamentoId)}`, contexto: apartamentoCompleto(o.apartamentoId),
      dados: [['Membro', u.nome], ['Apartamento', apartamentoCompleto(o.apartamentoId)], ['Tipo', TIPOS_DE_OCUPACAO.find((t) => t[0] === o.tipo)?.[1]],
        ['Responsável financeiro', o.responsavelFinanceiro === 'true' ? 'Sim' : 'Não'], ['Início', dataComHora(o.inicio)], ['Término', dataComHora(o.fim)]],
    };
  },
  vinculos(v) {
    const u = achar('usuarios', v.usuarioId);
    const c = achar('condominios', v.condominioId);
    const status = v.status === 'Suspenso' ? 'Aprovado' : v.status;
    const unidade = v.apartamentoId ? nomeDaUnidade(v.apartamentoId) : '';
    return {
      id: v.id, status, acoes: status === 'Aguardando' ? ['Aprovar', 'Recusar'] : [],
      titulo: `${u.nome} · ${unidade || PAPEIS[v.papel]}`, contexto: unidade || c.nome,
      dados: [['Pessoa', u.nome], ['E-mail', u.email], ['Condomínio', c.nome], ['Apartamento', unidade], ['Perfil', PAPEIS[v.papel]], ['Abertura', dataComHora(v.criadaEm)], ['Motivo', v.motivo]],
    };
  },
};

function linhasDoPortal(id) {
  const cid = App.sessao.condominioId;
  if (id === 'ocupacoes') {
    return App.db.ocupacoes.filter((o) => achar('vinculos', o.vinculoId)?.condominioId === cid).map(MONTAR_LINHA.ocupacoes).sort((a, b) => b.id - a.id);
  }
  return App.db.vinculos
    .filter((v) => v.condominioId === cid && (id === 'vinculos' || ['Aprovado', 'Suspenso', 'Encerrado'].includes(v.status)))
    .map(MONTAR_LINHA[id]).sort((a, b) => b.id - a.id);
}

function resultadosDoPortal(id, linhas, nomeDoIcone) {
  if (!linhas.length) return estadoVazio('Nenhum registro encontrado', 'Ajuste a busca ou o filtro. Os registros do condomínio aparecem aqui.');
  if (App.modo === 'desktop') {
    return `<div class="tabela" role="table"><div class="tabela-cabeca" role="row"><span>Registro</span><span>Referência</span><span>Situação</span><i></i></div>
      ${linhas.map((l) => `<button type="button" role="row" class="tabela-linha"${ac('ir', `DETALHE:${id}:${l.id}`)}>
        <b>${esc(l.titulo)}</b><span>${esc(l.contexto)}</span><span>${situacao(l.status)}</span>${icone('arrow', 'seta')}</button>`).join('')}</div>`;
  }
  return `<div class="resultados ${App.modo === 'web' ? 'em-cartoes' : 'em-lista'}">${linhas.map((l) => `<button type="button" class="cartao-portal"${ac('ir', `DETALHE:${id}:${l.id}`)}>
    ${selo(nomeDoIcone, 'areia')}<span class="texto"><b>${esc(l.titulo)}</b><small>${esc(l.contexto)}</small>${situacao(l.status)}</span>${icone('arrow', 'seta')}</button>`).join('')}</div>`;
}

function listaDoPortal(id) {
  const m = modulo(id);
  if (!m) return pagina(`${cabecalho('Registros')}${aviso('Serviço não disponível para o seu perfil neste condomínio.', 'atencao')}`);
  const busca = valorDoCampo('busca');
  const filtro = valorDoCampo('status');
  const achadas = linhasDoPortal(id).filter((l) => (!filtro || l.status === filtro) && contem(`${l.titulo} ${l.contexto} ${l.id}`, busca));
  const porPagina = 12;
  const paginas = Math.max(Math.ceil(achadas.length / porPagina), 1);
  const numero = Math.min(App.tela.numero || 1, paginas);
  App.tela.aoEscolher = () => (App.tela.numero = 1);
  return pagina(`${cabecalho(m.titulo)}
    ${m.criar ? botao('Adicionar registro', 'ir', id === 'vinculos' ? 'PRIMEIRO' : `FORM:${id}`, { classe: 'estreito' }) : ''}
    ${id === 'membros' && papel() !== 'PORTARIA' ? '<button type="button" class="botao secundario estreito" disabled><span>Convidar por link ou e-mail · Em breve</span></button>' : ''}
    <div class="busca-e-status">${campo('busca', 'Buscar', { dica: 'Nome, descrição ou código' })}
      ${selecao('status', 'Status', [['', 'Todos'], ...SITUACOES_DO_PORTAL[id].map((s) => [s, s])], { dica: 'Todos' })}</div>
    <div class="contagem"><span>${achadas.length} registro(s)</span>${link('Atualizar', 'recarregar', null, '', App.tela.carregando)}</div>
    ${App.tela.carregando ? `<div class="carregando-lista"><span>Carregando…</span>${progresso()}</div>` : ''}
    ${resultadosDoPortal(id, achadas.slice((numero - 1) * porPagina, numero * porPagina), m.icone)}
    ${achadas.length > porPagina ? `<div class="paginador">${link('Anterior', 'paginar', numero - 1, '', numero === 1)}<span>Página ${numero}</span>${link('Próxima', 'paginar', numero + 1, '', numero === paginas)}</div>` : ''}`);
}
Acoes.paginar = (n) => (App.tela.numero = Number(n));

function detalheDoPortal(id, registro) {
  const m = modulo(id);
  const l = m && linhasDoPortal(id).find((x) => x.id === registro);
  if (!l) return pagina(`${cabecalho('Registro indisponível')}${secundario('Voltar', 'voltar')}`);
  const dados = l.dados.filter(([, v]) => v);
  const botoes = l.acoes.map((a) => (a === 'Aprovar' || a === 'Reativar' ? botao : secundario)(a, 'portal', `${id}:${a}:${l.id}`, { classe: 'estreito' })).join('');
  return pagina(`${cabecalho(l.titulo, l.status, m.titulo)}${grupoDeDados('Informações', dados)}${botoes}`, 'media');
}

Acoes.portal = (par) => {
  const [id, operacao, registro] = par.split(':');
  const alvo = achar(id === 'ocupacoes' ? 'ocupacoes' : 'vinculos', registro);
  const titulo = MONTAR_LINHA[id](alvo).titulo;
  const pedeMotivo = id !== 'ocupacoes' && (operacao === 'Recusar' || operacao === 'Encerrar');
  abrirDialogo({
    titulo: operacao, texto: titulo,
    corpo: pedeMotivo ? () => campoDeDialogo('motivo', 'Motivo', 'Opcional', 200) : null,
    botoes: [{ texto: 'Cancelar', estilo: 'contorno' }, {
      texto: 'Confirmar', estilo: 'primario',
      acao: (campos) => {
        if (operacao === 'Aprovar') aprovarPedido(alvo.id);
        else if (operacao === 'Recusar') Object.assign(alvo, { status: 'Recusado', motivo: campos.motivo || '' });
        else if (id === 'ocupacoes') alvo.fim = agoraIso();
        else {
          alvo.status = { Suspender: 'Suspenso', Reativar: 'Aprovado', Encerrar: 'Encerrado' }[operacao];
          if (campos.motivo) alvo.motivo = campos.motivo;
          if (operacao === 'Encerrar') App.db.ocupacoes.filter((o) => o.vinculoId === alvo.id && !o.fim).forEach((o) => (o.fim = agoraIso()));
        }
        avisar(operacao === 'Aprovar' ? 'Solicitação aprovada.' : operacao === 'Recusar' ? 'Solicitação recusada.' : 'Situação atualizada.');
        salvar();
      },
    }],
  });
};

function formularioDoPortal(id) {
  const m = modulo(id);
  if (id !== 'ocupacoes' || !m?.criar) return pagina(`${cabecalho('Novo registro')}${secundario('Voltar', 'voltar')}`);
  const membros = App.db.vinculos.filter((v) => v.condominioId === App.sessao.condominioId && v.status === 'Aprovado' && v.papel === 'MORADOR')
    .map((v) => [v.id, MONTAR_LINHA.membros(v).titulo]);
  return pagina(`${cabecalho('Novo registro', undefined, m.titulo)}
    ${painel(`${selecao('vinculoId', 'Membro *', membros)}${selecao('apartamentoId', 'Apartamento *', opcoesDeUnidade())}
      ${selecao('tipo', 'Tipo *', TIPOS_DE_OCUPACAO)}${selecao('responsavelFinanceiro', 'Responsável financeiro', [['true', 'Sim'], ['false', 'Não']])}`)}
    <div class="pilha estreito">${botao('Salvar', 'gravar')}${secundario('Cancelar', 'voltar')}</div>`, 'media');
}

function gravarNoPortal() {
  const t = App.tela;
  t.erros = {};
  ['vinculoId', 'apartamentoId', 'tipo'].forEach((n) => { if (!valorDoCampo(n)) t.erros[n] = 'Preencha este campo.'; });
  if (Object.keys(t.erros).length) return mensagem('Aviso', 'Confira os campos destacados antes de gravar.', 'atencao');
  App.db.ocupacoes.push({
    id: proximoId('ocupacoes'), vinculoId: Number(valorDoCampo('vinculoId')), apartamentoId: Number(valorDoCampo('apartamentoId')),
    tipo: valorDoCampo('tipo'), responsavelFinanceiro: valorDoCampo('responsavelFinanceiro') || 'false', inicio: agoraIso(), fim: null,
  });
  voltar();
  avisar('Registro salvo.');
  salvar();
}
