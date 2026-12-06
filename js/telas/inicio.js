// Painel inicial de cada perfil e a central de serviços.
function blocoDoMorador(titulo, itens, vazio, desenhar) {
  return `<div class="bloco">${secao(titulo)}${itens.length
    ? itens.slice(0, 3).map(desenhar).join('') + (itens.length > 3 ? `<span class="apoio">Mais ${itens.length - 3} na lista completa.</span>` : '')
    : `<span class="apoio folga">${vazio}</span>`}</div>`;
}

function painelDoMorador() {
  const agora = agoraIso();
  const blocos = [];
  if (modulo('visitas')) {
    const visitas = registros('visitas').filter(emAberto).sort((a, b) => a.inicio.localeCompare(b.inicio));
    blocos.push(blocoDoMorador('Próximas visitas', visitas, 'Nenhuma visita agendada.', (v) =>
      linha(achar('visitantes', v.visitanteId).nome, `${dataHoraBr(v.inicio)}, ${STATUS_DE_VISITA[v.status]}`, 'pass', 'ir', `DETALHE:visitas:${v.id}`)));
  }
  if (modulo('reservas')) {
    const reservas = registros('reservas').filter((r) => r.usuarioId === App.sessao.usuarioId && r.fim >= agora).sort((a, b) => a.inicio.localeCompare(b.inicio));
    blocos.push(blocoDoMorador('Próximas reservas', reservas, 'Nenhuma reserva futura.', (r) =>
      linha(achar('areascomuns', r.areaComumId)?.nome || 'Área comum', dataHoraBr(r.inicio), 'cal', 'ir', `DETALHE:reservas:${r.id}`)));
  }
  if (modulo('cobrancas')) {
    const abertas = registros('cobrancas').filter((c) => c.valor - pagoDaCobranca(c.id) > 0.004).sort((a, b) => a.vencimento.localeCompare(b.vencimento));
    blocos.push(blocoDoMorador('Cobranças em aberto', abertas, 'Nenhuma cobrança em aberto.', (c) =>
      linha(c.descricao, `${moeda(c.valor)}, ${c.vencimento < hojeIso() ? 'venceu' : 'vence'} em ${dataBr(c.vencimento)}`, 'wallet', 'ir', `DETALHE:cobrancas:${c.id}`)));
  }
  return grade(blocos, 300);
}

function painelDoPorteiro() {
  const esperadas = visitasEsperadas();
  const equipamentos = dispositivosDoCondominio();
  const ultimas = equipamentos.map((d) => ({ d, m: movimentosDe(d.id)[0] })).filter((x) => x.m).sort((a, b) => b.m.em.localeCompare(a.m.em)).slice(0, 3);
  return `${secao('Agora na portaria')}${grade([
    indicador(esperadas.filter((v) => ['AUTORIZADA', 'LIBERADA_PELA_PORTARIA'].includes(v.status)).length, 'Visitantes esperados', 'pass', 'ir', 'CENTRAL'),
    indicador(esperadas.filter((v) => v.status === 'ENTRADA_REGISTRADA').length, 'Visitantes presentes', 'person', 'ir', 'CENTRAL'),
    indicador(equipamentos.length, 'Equipamentos', 'camera', 'ir', 'DISPOSITIVOS'),
  ], 200)}${secao('Últimas movimentações')}${!equipamentos.length
    ? '<span class="apoio">Nenhum equipamento associado a este condomínio. A portaria manual continua disponível.</span>'
    : !ultimas.length ? '<span class="apoio">Nenhuma movimentação recebida ainda.</span>'
      : `<div class="pilha">${ultimas.map(({ d, m }) => linha(d.deviceId, `Última movimentação recebida em ${comSegundos(m.em)}`, 'camera', 'ir', `CENTRAL::${d.id}`)).join('')}</div>`}`;
}

function painelDoSindico() {
  const pendentes = pendencias().length;
  const membros = linhasDoPortal('membros').filter((m) => m.status === 'Ativo');
  const cartoes = [
    ['Moradores', membros.filter((m) => m.papel === 'MORADOR').length, 'person', 'lista', 'membros'],
    ['Porteiros', membros.filter((m) => m.papel === 'PORTARIA').length, 'gate', 'lista', 'membros'],
    ['Apartamentos', registros('apartamentos').length, 'home', 'lista', 'apartamentos'],
    ['Áreas comuns', registros('areascomuns').length, 'sun', 'lista', 'areascomuns'],
    ['Reservas registradas', registros('reservas').length, 'cal', 'lista', 'reservas'],
    ['Ocorrências registradas', registros('ocorrencias').length, 'flag', 'lista', 'ocorrencias'],
    ['Cobranças lançadas', registros('cobrancas').length, 'wallet', 'lista', 'cobrancas'],
    ['Despesas lançadas', registros('despesas').length, 'chart', 'lista', 'despesas'],
    ['Equipamentos associados', dispositivosDoCondominio().length, 'camera', 'ir', 'EQUIPAMENTOS'],
  ].map(([r, v, i, a, arg]) => indicador(v, r, i, a, arg));
  const passos = [
    !registros('apartamentos').length && linha('Cadastre as unidades', 'Moradores escolhem a unidade ao pedir ingresso', 'home', 'ir', 'FORM:apartamentos'),
    !registros('areascomuns').length && linha('Cadastre as áreas comuns', 'Elas ficam disponíveis para reservas', 'sun', 'ir', 'FORM:areascomuns'),
    membros.length <= 1 && linha('Traga moradores e porteiros', 'Aprove pedidos ou cadastre as pessoas diretamente', 'person', 'ir', 'APROVACOES'),
    !dispositivosDoCondominio().length && linha('Associe um equipamento (opcional)', 'A portaria manual funciona sem equipamentos', 'camera', 'ir', 'EQUIPAMENTOS'),
  ].filter(Boolean);
  const titulo = pendentes === 0 ? 'Nenhum pedido pendente' : pendentes === 1 ? '1 pedido aguardando você' : `${pendentes} pedidos aguardando você`;
  return `${destaque(titulo, 'Abrir aprovações', 'Solicitações de ingresso', 'ir', 'APROVACOES')}
    ${secao('O condomínio em números')}${grade(cartoes, 200)}
    ${passos.length ? secao('Primeiros passos') + passos.join('') : ''}`;
}

const GRUPOS_DO_PAINEL = {
  MORADOR: [['Meu dia a dia', ['visitas', 'visitantes', 'reservas', 'encomendas']], ['Condomínio e conta', ['areascomuns', 'ocorrencias', 'cobrancas', 'condominios']]],
  PORTARIA: [['Operação', ['visitas', 'visitantes', 'encomendas', 'ocorrencias']], ['Consulta', ['apartamentos', 'membros']]],
  SINDICO: [['Condomínio e pessoas', ['condominios', 'apartamentos', 'vinculos', 'usuarios', 'membros', 'ocupacoes']], ['Convivência', ['areascomuns', 'reservas', 'ocorrencias']],
    ['Portaria', ['visitas', 'visitantes', 'encomendas']], ['Financeiro', ['cobrancas', 'pagamentos', 'despesas']]],
};

const atalhosDe = (ids) => ids.map(modulo).filter(Boolean).map((m) => atalho(m.titulo, m.icone, 'lista', m.id));
const linhaDeEquipamentos = () => (gerenciaEquipamentos() ? linha('Equipamentos', 'Associar e configurar o Lume Access', 'camera', 'ir', 'EQUIPAMENTOS') : '');

Telas.INICIO = () => {
  const p = papel();
  const semCondominio = !condominioAtivo();
  const saudacao = cabecalho(`Olá, ${primeiroNome(eu().nome)}.`, semCondominio ? 'Sua conta está pronta. Entre num condomínio ou cadastre o seu.' : undefined);
  if (semCondominio) {
    const meus = meusVinculos();
    const pedido = meus.some((v) => v.status === 'Aguardando');
    const recusado = !pedido && meus.some((v) => v.status === 'Recusado');
    return pagina(`${saudacao}
      ${destaque(pedido ? 'Aguardando aprovação' : recusado ? 'Pedido não aprovado' : 'Encontre o seu condomínio',
        pedido || recusado ? 'Acompanhar solicitações' : 'Encontrar condomínio',
        pedido ? 'Solicitação enviada' : recusado ? 'Solicitação recusada' : '', 'ir', 'PRIMEIRO')}
      ${linha('Cadastrar meu condomínio', 'Você passa a ser o síndico e já pode organizar unidades e moradores', 'building', 'ir', 'FORM:condominios')}
      ${linha('Atualizar situação', 'Consultar a decisão sobre o pedido', 'refresh', 'atualizarInicio')}`);
  }
  let topo = '';
  if (p === 'MORADOR') {
    const unidade = minhasUnidades()[0];
    topo = unidade
      ? destaque(nomeDaUnidade(unidade), 'Ver detalhes', 'Minha unidade', 'ir', `DETALHE:apartamentos:${unidade}`)
      : destaque(meusVinculos().some((v) => v.status === 'Aguardando') ? 'Vínculo em análise' : 'Vincule sua unidade', 'Consultar vínculo', '', 'ir', 'PRIMEIRO');
    const acoes = [['Agendar visita', 'pass', 'visitas'], ['Cadastrar visitante', 'person', 'visitantes'], ['Relatar ocorrência', 'flag', 'ocorrencias']]
      .filter(([, , id]) => modulo(id)?.criar).map(([t, i, id]) => acaoRapida(t, i, 'ir', `FORM:${id}`));
    topo += secao('Ações rápidas') + grade(acoes, 230) + painelDoMorador();
  } else if (p === 'PORTARIA') {
    topo = destaque('Controle de acesso', 'Atender a portaria', '', 'ir', 'CENTRAL') + painelDoPorteiro();
  } else {
    topo = painelDoSindico() + linha('Central de portaria', 'Visitantes esperados, movimentações e portão', 'gate', 'ir', 'CENTRAL');
  }
  let resumo = '';
  if (p !== 'SINDICO') {
    const numeros = [
      p === 'PORTARIA' ? indicador(registros('apartamentos').length, 'Unidades', 'home', 'lista', 'apartamentos') : null,
      indicador(registros('encomendas').filter((e) => e.status === 'Na portaria').length, 'Encomendas na portaria', 'box', 'lista', 'encomendas'),
      indicador(registros('ocorrencias').filter((o) => o.status === 'Aberta').length, 'Ocorrências abertas', 'flag', 'lista', 'ocorrencias'),
    ].filter(Boolean);
    resumo = secao('Resumo') + grade(numeros, 200);
  }
  const grupos = (GRUPOS_DO_PAINEL[p] || []).map(([t, ids]) => { const itens = atalhosDe(ids); return itens.length ? secao(t) + grade(itens) : ''; }).join('');
  return pagina(`${saudacao}${topo}${linhaDeEquipamentos()}${resumo}${grupos}
    ${linha('Como funciona', 'O que você faz neste condomínio', 'flag', 'ir', 'COMO')}
    ${secundario('Ver todos os serviços', 'ir', 'SERVICOS', { classe: 'estreito' })}`);
};
Acoes.atualizarInicio = () => avisar('Situação atualizada.');

Telas.SERVICOS = () => {
  const grupos = [['Convivência', ['areascomuns', 'reservas', 'ocorrencias']], ['Portaria', ['visitantes', 'visitas', 'encomendas']],
    ['Financeiro', ['cobrancas', 'pagamentos', 'despesas']], ['Cadastros', ['condominios', 'apartamentos', 'usuarios', 'membros', 'ocupacoes', 'vinculos']]];
  return pagina(`${cabecalho('Central de serviços')}
    ${acessaPortaria() ? linha('Central de portaria', 'Visitantes esperados, movimentações e portão', 'gate', 'ir', 'CENTRAL') : ''}
    ${linhaDeEquipamentos()}
    ${grupos.map(([t, ids]) => { const itens = atalhosDe(ids); return itens.length ? secao(t) + grade(itens) : ''; }).join('')}
    ${linha('Participar de um condomínio', 'Solicitar e acompanhar pedidos', 'home', 'ir', 'PRIMEIRO')}
    ${papel() === 'SINDICO' && condominioAtivo() ? linha('Aprovações', 'Pedidos de moradores e porteiros', 'check', 'ir', 'APROVACOES') : ''}
    ${modulo('cobrancas') ? linha('Finanças', 'Cobranças, pagamentos e despesas', 'chart', 'ir', 'FINANCAS') : ''}`);
};
