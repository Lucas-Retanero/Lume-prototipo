// Primeiro acesso, pedidos de ingresso, perfil, senha, ajuda, aprovações e finanças.
const localDoCondominio = (c) => [c.bairro, [c.cidade, c.uf].filter(Boolean).join('/')].filter(Boolean).join(' · ');

function comoComecar(podeVoltar) {
  const escolhas = [
    ['Participar como morador', 'Encontre seu condomínio e tenha acesso aos serviços da sua unidade.', 'home', 'pedirComo', 'MORADOR'],
    ['Participar como porteiro', 'Encontre o condomínio onde trabalha e utilize as ferramentas de portaria.', 'gate', 'pedirComo', 'PORTARIA'],
    ['Cadastrar um condomínio', 'Cadastre seu condomínio e comece a administrá-lo gratuitamente.', 'building', 'ir', 'FORM:condominios'],
  ].map(([t, d, i, a, arg]) => `<button type="button" class="escolha"${ac(a, arg)}><span>${icone(i)}</span><b>${t}</b><small>${d}</small></button>`);
  const botoes = [podeVoltar ? secundario('Voltar', 'voltarDaEscolha') : null, secundario('Meu perfil', 'ir', 'PERFIL'), secundario('Sair', 'sair')].filter(Boolean);
  return pagina(`${marca()}${cabecalho('Como deseja começar?', 'Uma só conta serve para vários condomínios, com um perfil em cada um.')}
    ${grade(escolhas, 260, 'igual')}${grade(botoes, 180)}`);
}

function cartaoDoPedido(v) {
  const c = achar('condominios', v.condominioId);
  const textos = {
    Aguardando: ['Aguardando aprovação', 'atencao', 'O responsável ainda não decidiu. Os dados do condomínio só aparecem depois da aprovação.'],
    Aprovado: ['Aprovada', 'confirmacao', 'O acesso está liberado nesta conta.'],
    Recusado: ['Recusada', 'erro', 'O pedido não foi aceito. Confira os dados com o responsável e, se quiser, envie outro.'],
  };
  const [titulo, tipo, explicacao] = textos[v.status] || [v.status, 'info', ''];
  return painel(`${secao(c.nome)}<span class="texto-14">Perfil solicitado: ${PAPEIS[v.papel]}</span>
    ${v.apartamentoId ? `<span class="texto-14">Unidade: ${nomeDaUnidade(v.apartamentoId)}</span>` : ''}
    ${aviso(titulo, tipo)}${explicacao ? `<span class="apoio">${explicacao}</span>` : ''}
    ${v.status === 'Aprovado' ? secundario('Abrir este condomínio', 'abrirCondominio', v.condominioId) : ''}
    ${v.status === 'Recusado' ? secundario('Fazer novo pedido', 'pedirComo', v.papel) : ''}`);
}

function listaDePedidos(pedidos) {
  return `${grade(pedidos.map(cartaoDoPedido), 320)}${App.tela.resultado ? aviso(...App.tela.resultado) : ''}
    ${secundario(App.tela.atualizando ? 'Atualizando…' : 'Atualizar situação', 'atualizarSituacao', null, { classe: 'estreito', desabilitado: App.tela.atualizando })}`;
}

function pedidoDeIngresso() {
  const morador = App.rota.funcao !== 'PORTARIA';
  const escolhido = App.tela.condominio ? achar('condominios', App.tela.condominio) : null;
  const meus = meusVinculos();
  let corpo;
  if (!escolhido) {
    const busca = valorDoCampo('buscaCondominio');
    const achados = App.db.condominios.filter((c) => contem(`${c.nome} ${c.bairro} ${c.cidade}`, busca));
    corpo = `${campo('buscaCondominio', 'Buscar condomínio', { dica: 'Nome, bairro ou cidade' })}
      ${achados.length ? grade(achados.map((c) => `<button type="button" class="resultado"${ac('escolherCondominio', c.id)}>${fotoDoCondominio('media')}
        <span><b>${esc(c.nome)}</b><small>${esc(localDoCondominio(c))}</small><em>Selecionar</em></span></button>`), 320)
        : estadoVazio('Nenhum condomínio encontrado', 'Confira o nome ou tente pelo bairro ou pela cidade.')}`;
  } else {
    let unidades = '';
    if (morador) {
      const todas = App.db.apartamentos.filter((a) => a.condominioId === escolhido.id);
      const livres = todas.filter((a) => !meus.some((v) => v.apartamentoId === a.id && ['Aguardando', 'Aprovado'].includes(v.status)));
      if (!todas.length) unidades = aviso('Este condomínio ainda não cadastrou unidades. Peça ao síndico para cadastrar a sua e tente novamente.', 'atencao');
      else if (!livres.length) unidades = aviso('Você já tem pedido ou acesso em todas as unidades deste condomínio.');
      else {
        const blocos = [...new Set(livres.map((a) => a.bloco))].sort();
        const bloco = valorDoCampo('bloco') || (blocos.length === 1 ? blocos[0] : '');
        unidades = selecao('bloco', 'Bloco', blocos.map((b) => [b, b]), { padrao: bloco });
        if (bloco) unidades += selecao('unidade', 'Apartamento', livres.filter((a) => a.bloco === bloco).map((a) => [a.id, String(a.numero)]));
      }
    }
    const pode = (!morador || valorDoCampo('unidade')) && !App.tela.enviando;
    corpo = `${painel(`<div class="cabeca-cartao topo-alinhado">${fotoDoCondominio('media')}<div><h3 class="grande">${esc(escolhido.nome)}</h3>
        <small>${esc(localDoCondominio(escolhido))}</small><b class="texto-14">Perfil solicitado: ${morador ? 'Morador' : 'Porteiro'}</b></div></div>
      ${unidades}${secundario('Escolher outro condomínio', 'escolherCondominio', 0, { classe: 'estreito' })}`)}
      ${botao(App.tela.enviando ? 'Enviando…' : 'Solicitar ingresso', 'solicitarIngresso', null, { desabilitado: !pode, classe: 'estreito' })}`;
  }
  return pagina(`${cabecalho(morador ? 'Participar como morador' : 'Participar como porteiro',
    morador ? 'Encontre o condomínio, indique a sua unidade e envie o pedido.' : 'Encontre o condomínio onde trabalha e envie o pedido. Porteiros não informam apartamento.')}
    ${corpo}${secundario('Voltar', 'voltarDoPedido', null, { classe: 'estreito' })}`);
}

Telas.PRIMEIRO = () => {
  const meus = meusVinculos();
  const etapa = App.rota.etapa || (meus.length ? 'ACOMPANHAR' : 'COMECAR');
  if (etapa === 'FORMULARIO') return pedidoDeIngresso();
  if (etapa === 'COMECAR') return comoComecar(!!App.rota.anterior || meusCondominios().length > 0);
  if (etapa === 'MEUS') {
    const itens = meusCondominios();
    if (!itens.length && !meus.length) return comoComecar(false);
    const pendentes = meus.filter((v) => v.status !== 'Aprovado');
    const cartoes = itens.map((c) => {
      const emUso = c.id === App.sessao.condominioId;
      return `<button type="button" class="cartao-condominio ${emUso ? 'em-uso' : ''}"${ac('abrirCondominio', c.id)}>
        <span class="cima">${fotoDoCondominio('media')}<span><b>${esc(c.nome)}</b><small>${esc(localDoCondominio(c))}</small>
          <strong>Perfil: ${c.papeis.map((p) => PAPEIS[p]).join(', ')}</strong>${c.unidade ? `<span>Unidade: ${esc(c.unidade)}</span>` : ''}</span></span>
        <span class="baixo"><em>${emUso ? 'Em uso. Continuar' : 'Acessar'}</em>${icone('arrow')}</span></button>`;
    });
    return pagina(`${cabecalho('Meus condomínios', 'Escolha o condomínio que deseja acessar.')}
      ${itens.length ? grade(cartoes, 320) : aviso('Nenhum condomínio liberou o seu acesso ainda.')}
      ${pendentes.length ? secao('Solicitações sem acesso') + listaDePedidos(pendentes) : ''}
      ${botao('Adicionar condomínio', 'adicionarCondominio', 'MEUS', { classe: 'estreito' })}
      ${grade([secundario('Meu perfil', 'ir', 'PERFIL'), secundario('Sair', 'sair')], 180)}`);
  }
  return pagina(`${cabecalho('Minhas solicitações', 'Acompanhe os pedidos de ingresso e abra os condomínios já aprovados.')}
    ${meus.length ? '' : aviso('Você ainda não enviou nenhuma solicitação.')}
    ${listaDePedidos(meus)}
    ${botao('Adicionar condomínio', 'adicionarCondominio', 'ACOMPANHAR', { classe: 'estreito' })}
    ${secundario('Voltar para Meus condomínios', 'etapa', 'MEUS', { classe: 'estreito' })}`);
};

const mudarEtapa = (etapa, extras = {}) => { App.rota = { ...App.rota, etapa, ...extras }; limparTela(); };
Acoes.sair = () => sair();
Acoes.etapa = (e) => mudarEtapa(e);
Acoes.adicionarCondominio = (de) => mudarEtapa('COMECAR', { anterior: de });
Acoes.voltarDaEscolha = () => (App.rota.anterior ? mudarEtapa(App.rota.anterior, { anterior: null }) : voltar());
Acoes.pedirComo = (funcao) => mudarEtapa('FORMULARIO', { funcao, daEscolha: (App.rota.etapa || 'COMECAR') === 'COMECAR' });
Acoes.voltarDoPedido = () => (App.rota.daEscolha ? mudarEtapa('COMECAR') : mudarEtapa('ACOMPANHAR'));
Acoes.escolherCondominio = (id) => { App.tela.condominio = Number(id) || null; App.tela.campos = {}; };
Acoes.abrirCondominio = (id) => { usarCondominio(id); trocar('INICIO'); };
Acoes.atualizarSituacao = () => {
  const t = App.tela;
  t.atualizando = true;
  t.resultado = null;
  setTimeout(() => {
    t.atualizando = false;
    t.resultado = meusVinculos().some((v) => v.status === 'Aguardando')
      ? ['Situação atualizada: seus pedidos continuam aguardando decisão.', 'info']
      : ['Situação atualizada.', 'info'];
    render();
  }, 700);
};
Acoes.solicitarIngresso = () => {
  const t = App.tela;
  const morador = App.rota.funcao !== 'PORTARIA';
  t.enviando = true;
  setTimeout(() => {
    const condominioId = t.condominio;
    if (!morador && meusVinculos().some((v) => v.condominioId === condominioId && v.papel === 'PORTARIA' && ['Aguardando', 'Aprovado'].includes(v.status))) {
      t.enviando = false;
      mensagem('Não foi possível enviar o pedido', 'Já existe um pedido seu em andamento para este condomínio, perfil ou unidade, ou você já tem acesso. Confira em Minhas solicitações.', 'erro');
      return render();
    }
    App.db.vinculos.push({
      id: proximoId('vinculos'), usuarioId: App.sessao.usuarioId, condominioId, papel: morador ? 'MORADOR' : 'PORTARIA',
      apartamentoId: morador ? Number(t.campos.unidade) : null, status: 'Aguardando', criadaEm: agoraIso(), motivo: '',
    });
    mudarEtapa('ACOMPANHAR');
    mensagem('Solicitação enviada!', 'O responsável pelo condomínio analisará seu pedido de ingresso. Você poderá acessar os recursos do condomínio após a aprovação.', 'confirmacao', 'Acompanhar solicitação');
    salvar();
    render();
  }, 800);
};

// ---------- Perfil e senha ----------
Telas.PERFIL = () => {
  const me = eu();
  const ativo = condominioAtivo();
  const nome = valorDoCampo('nome', me.nome);
  const telefone = valorDoCampo('telefone', me.telefone);
  const erroNome = nome !== me.nome && (nome.trim().length < 3 || /\d/.test(nome)) ? 'Informe o nome com 3 a 100 letras.' : undefined;
  const erroTelefone = telefone && telefone !== me.telefone && ![10, 11].includes(digitos(telefone).length) ? 'Informe o DDD e o número, com 10 ou 11 dígitos.' : undefined;
  const principal = painel(`${secao('Dados pessoais')}
      ${campo('nome', 'Nome', { padrao: me.nome, erro: erroNome, limite: 100 })}
      ${campo('telefone', 'Telefone (opcional)', { padrao: me.telefone, erro: erroTelefone, modo: 'tel', limite: 15 })}
      ${botao('Salvar perfil', 'salvarPerfil', null, { desabilitado: !nome.trim() || !!erroNome || !!erroTelefone })}
      ${App.tela.salvo ? aviso('Perfil atualizado.', 'confirmacao') : ''}`)
    + painel(`${secao('Fotografia')}${fotoOuIniciais(me.foto, me.nome, 'perfil')}
      <label class="botao secundario estreito arquivo"><span>${me.foto ? 'Trocar fotografia' : 'Escolher fotografia'}</span><input type="file" accept="image/*" data-foto="perfil"></label>
      ${me.foto ? link('Remover fotografia', 'removerFoto', null, 'perigo') : ''}`);
  const meu = ativo ? meusCondominios().find((c) => c.id === ativo.id) : null;
  const lateral = painel(`${secao('Acesso em uso')}${ativo
      ? `<b class="texto-16">${esc(ativo.nome)}</b><span class="apoio">${[PAPEIS[papel()], ativo.unidade].filter(Boolean).join(', ')}</span>`
      : '<span class="apoio">Você ainda não participa de um condomínio.</span>'}
      ${meu && meu.papeis.length > 1 ? selecao('perfilEmUso', 'Perfil em uso', meu.papeis.map((p) => [p, PAPEIS[p]]), { padrao: papel() }) : ''}
      ${meusCondominios().length ? linha('Meus condomínios', 'Trocar de condomínio ou adicionar outro', 'building', 'principal', 'PRIMEIRO:MEUS') : ''}
      ${linha('Vínculos e unidades', 'Consultar ou solicitar acesso', 'home', 'ir', 'PRIMEIRO')}`)
    + painel(`${secao('Segurança')}${linha('Alterar minha senha', 'Depois de trocar, é preciso entrar de novo', 'lock', 'ir', 'SENHA')}${secundario('Sair da conta', 'sair')}`);
  App.tela.aoEscolher = (campoEscolhido) => {
    if (campoEscolhido === 'perfilEmUso') { App.sessao.papel = App.tela.campos.perfilEmUso; salvar(); }
  };
  return pagina(`${cabecalho('Meu perfil', me.email)}${duasColunas(principal, lateral)}`);
};
Acoes.salvarPerfil = () => {
  const me = eu();
  me.nome = valorDoCampo('nome', me.nome).trim();
  me.telefone = digitos(valorDoCampo('telefone', me.telefone));
  App.tela.salvo = true;
  salvar();
};
Acoes.removerFoto = () => { eu().foto = null; salvar(); };

Telas.SENHA = () => {
  const atual = valorDoCampo('atual');
  const nova = valorDoCampo('nova');
  const repetir = valorDoCampo('repetir');
  return pagina(`${cabecalho('Alterar senha', 'Após salvar, entre novamente com a nova senha.')}
    ${campo('atual', 'Senha atual', { tipo: 'password', limite: 50 })}
    ${campo('nova', 'Nova senha', { tipo: 'password', dica: 'De 8 a 50 caracteres', limite: 50, erro: nova && nova.length < 8 ? 'A nova senha precisa ter pelo menos 8 caracteres.' : undefined })}
    ${campo('repetir', 'Confirmar senha', { tipo: 'password', limite: 50, erro: repetir && repetir !== nova ? 'As senhas ainda não são iguais.' : undefined })}
    ${botao('Salvar nova senha', 'trocarSenha', null, { desabilitado: !(nova.length >= 8 && nova === repetir && atual) })}`);
};
Acoes.trocarSenha = () => {
  sair();
  ir('LOGIN');
  App.tela.recado = 'Senha alterada. Entre novamente.';
};

// ---------- Como funciona ----------
const PASSOS = {
  MORADOR: [
    ['Cadastre seus visitantes', 'Informe o nome e a foto uma vez. O cadastro serve para as próximas visitas.'],
    ['Agende a visita', 'Escolha o visitante, o dia, o horário e a unidade. A portaria passa a esperar por ele, sem código para informar.'],
    ['Acompanhe a chegada', 'Em Visitas você vê quando a portaria libera, quando a pessoa entra e quando sai.'],
    ['Use o condomínio', 'Reserve áreas comuns, veja encomendas na portaria, relate ocorrências e consulte as suas cobranças.'],
  ],
  PORTARIA: [
    ['Veja quem é esperado', 'A Central de portaria mostra as visitas do dia e as movimentações recebidas do Lume Access.'],
    ['Compare a foto', 'Escolha o visitante e compare a foto cadastrada com a imagem demonstrativa da câmera. Não há reconhecimento facial.'],
    ['Decida', 'Autorize ou recuse a entrada. A decisão fica registrada.'],
    ['Acione e registre', 'Depois de autorizar, peça o acionamento demonstrativo se houver equipamento. Registre a entrada e, mais tarde, a saída.'],
    ['Sem equipamento', 'A portaria manual funciona do mesmo jeito, só pelas visitas.'],
  ],
  SINDICO: [
    ['Organize o condomínio', 'Cadastre as unidades e as áreas comuns.'],
    ['Receba as pessoas', 'Moradores e porteiros pedem ingresso e você decide em Aprovações.'],
    ['Acompanhe a rotina', 'Reservas, ocorrências e finanças ficam no mesmo lugar. Pagamentos são registrados por você.'],
    ['Portaria e Lume Access', 'Os equipamentos são opcionais. Quem libera visitantes é o porteiro; você consulta a movimentação.'],
  ],
  nenhum: [
    ['Uma conta só', 'A mesma conta participa de vários condomínios, com um perfil em cada um.'],
    ['Peça ingresso ou cadastre', 'Encontre o seu condomínio como morador ou porteiro, ou cadastre um e administre como síndico.'],
    ['Aguarde a aprovação', 'Os dados do condomínio só aparecem depois que o responsável aceita o pedido.'],
  ],
};
Telas.COMO = () => {
  const p = condominioAtivo() ? papel() : null;
  return pagina(`${cabecalho('Como funciona', p ? `O que você faz como ${PAPEIS[p].toLowerCase()}.` : 'O caminho até o seu condomínio.')}
    ${PASSOS[p || 'nenhum'].map(([t, d], i) => `<div class="passo"><span>${i + 1}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}`);
};

// ---------- Aprovações ----------
const tituloDoPedido = (v) => `${achar('usuarios', v.usuarioId).nome} · ${v.apartamentoId ? nomeDaUnidade(v.apartamentoId) : PAPEIS[v.papel]}`;

Telas.APROVACOES = () => {
  const pedidos = pendencias();
  const sindico = papel() === 'SINDICO';
  if (!sindico) return pagina(`${cabecalho('Aprovações', 'Pedidos de moradores e porteiros para entrar no seu condomínio.')}<span class="apoio">Nenhuma aprovação pendente.</span>`);
  const dado = (r, v) => (v ? `<div class="par"><small>${r}</small><span>${esc(v)}</span></div>` : '');
  const cartoes = pedidos.map((v) => painel(`<b class="texto-16">${esc(tituloDoPedido(v))}</b>
    ${dado('Perfil solicitado', PAPEIS[v.papel])}${dado('Unidade', v.apartamentoId ? nomeDaUnidade(v.apartamentoId) : '')}${dado('Pedido em', `${dataBr(v.criadaEm)} às ${v.criadaEm.slice(11, 16)}`)}
    <div class="lado-a-lado">${botao('Aprovar', 'decidir', 'aprovar:' + v.id)}${secundario('Recusar', 'decidir', 'recusar:' + v.id)}</div>`));
  const membros = linhasDoPortal('membros').filter((m) => m.status === 'Ativo');
  return pagina(`${cabecalho('Aprovações', 'Pedidos de moradores e porteiros para entrar no seu condomínio.')}
    ${secao('Solicitações pendentes')}
    ${pedidos.length ? `<span class="apoio">${pedidos.length === 1 ? '1 solicitação aguardando decisão' : `${pedidos.length} solicitações aguardando decisão`}</span>${cartoes.join('')}`
      : estadoVazio('Nenhuma solicitação pendente', 'Quando um morador ou porteiro pedir para entrar no condomínio, o pedido aparece aqui.', 'sono')}
    ${secundario('Atualizar solicitações', 'recarregar')}
    ${secao('Membros ativos')}${resultadosDoPortal('membros', membros.slice(0, 8), 'person')}
    ${membros.length > 8 ? `<span class="apoio">Exibindo 8 de ${membros.length} membros.</span>` : ''}
    ${secundario('Ver todos os membros', 'lista', 'membros')}
    ${secundario('Histórico de solicitações', 'lista', 'vinculos')}
    ${linha('Cadastrar morador ou porteiro', 'Cadastro direto, sem esperar um pedido de ingresso', 'person', 'ir', 'FORM:usuarios')}`);
};

function aprovarPedido(id, dados = {}) {
  const v = achar('vinculos', id);
  v.status = 'Aprovado';
  if (v.apartamentoId) {
    App.db.ocupacoes.push({
      id: proximoId('ocupacoes'), vinculoId: v.id, apartamentoId: v.apartamentoId, tipo: dados.tipo || 'PROPRIETARIO',
      responsavelFinanceiro: dados.financeiro || 'true', inicio: agoraIso(), fim: null,
    });
  }
}
Acoes.decidir = (par) => {
  const [operacao, id] = par.split(':');
  const v = achar('vinculos', id);
  const aprovar = operacao === 'aprovar';
  const resumo = [tituloDoPedido(v).split(' · ')[0], PAPEIS[v.papel], v.apartamentoId ? nomeDaUnidade(v.apartamentoId) : ''].filter(Boolean).join(' · ');
  abrirDialogo({
    titulo: aprovar ? 'Aprovar solicitação' : 'Recusar solicitação', texto: resumo,
    corpo: () => aprovar
      ? (v.apartamentoId ? selecaoDeDialogo('tipo', 'Tipo de ocupação (opcional)', [['PROPRIETARIO', 'Proprietário'], ['LOCATARIO', 'Locatário'], ['DEPENDENTE', 'Dependente']])
        + selecaoDeDialogo('financeiro', 'Responsável financeiro (opcional)', [['true', 'Sim'], ['false', 'Não']]) : '')
      : campoDeDialogo('motivo', 'Motivo (opcional)', '', 200),
    botoes: [{ texto: 'Cancelar', estilo: 'contorno' }, {
      texto: aprovar ? 'Aprovar' : 'Recusar', estilo: 'primario',
      acao: (campos) => {
        if (aprovar) aprovarPedido(v.id, campos);
        else Object.assign(v, { status: 'Recusado', motivo: campos.motivo || '' });
        avisar(aprovar ? 'Solicitação aprovada.' : 'Solicitação recusada.');
        salvar();
      },
    }],
  });
};
Acoes.recarregar = () => {
  App.tela.carregando = true;
  setTimeout(() => { App.tela.carregando = false; render(); }, 600);
};

// ---------- Finanças ----------
const pagoDaCobranca = (id) => App.db.pagamentos.filter((p) => p.cobrancaId === id).reduce((s, p) => s + p.valor, 0);

Telas.FINANCAS = () => {
  const sindico = papel() === 'SINDICO';
  const aberto = registros('cobrancas').reduce((s, c) => s + Math.max(c.valor - pagoDaCobranca(c.id), 0), 0);
  const pago = registros('pagamentos').reduce((s, p) => s + p.valor, 0);
  const totais = [
    indicador(moeda(aberto), sindico ? 'A receber' : 'Em aberto', 'wallet', 'lista', 'cobrancas'),
    indicador(moeda(pago), sindico ? 'Recebido' : 'Pago', 'wallet', 'lista', 'pagamentos'),
    modulo('despesas') ? indicador(moeda(registros('despesas').filter((d) => !d.dataPagamento).reduce((s, d) => s + d.valor, 0)), 'Despesas a pagar', 'chart', 'lista', 'despesas') : null,
  ].filter(Boolean);
  return pagina(`${cabecalho('Finanças', sindico ? 'Cobranças das unidades, pagamentos conferidos e despesas.' : 'Suas cobranças e os pagamentos registrados.')}
    ${grade(totais, 200)}${secao('Lançamentos')}
    ${grade(['cobrancas', 'pagamentos', 'despesas'].map(modulo).filter(Boolean).map((m) => linha(m.titulo, sindico ? 'Consultar e registrar' : 'Consultar', m.icone, 'lista', m.id)), 260)}`);
};
