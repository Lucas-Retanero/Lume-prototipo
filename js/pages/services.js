function qr(id) {
  let r = get('visits', id),
    pattern = '';
  for (let y = 0; y < 21; y++)
    for (let x = 0; x < 21; x++) {
      let finder = [
        [0, 0],
        [14, 0],
        [0, 14],
      ].find(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
      let on = finder
        ? (() => {
            let d = Math.max(Math.abs(x - finder[0] - 3), Math.abs(y - finder[1] - 3));
            return d === 3 || d <= 1;
          })()
        : (x * 7 + y * 11 + x * y + id) % 5 < 2;
      if (on) pattern += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
  return (
    head('Visitantes', 'Credencial de visita') +
    '<div class="card center"><span class="ey">Residencial Aurora</span><h2>' +
    E(r.nome) +
    '</h2><svg class="qr" viewBox="0 0 21 21" shape-rendering="crispEdges" fill="#5a3c37" aria-label="QR ilustrativo">' +
    pattern +
    '</svg><p><b>LUM-V' +
    String(id).padStart(4, '0') +
    '</b></p>' +
    badge(r.status) +
    kv('Apartamento', fmt('unidade', r.unidade)) +
    kv('Responsável', fmt('usuario', r.usuario)) +
    '</div>' +
    tip('Credencial ilustrativa. A portaria valida o código manualmente na demonstração.')
  );
}
function state(k) {
  let d = {
    loading: ['Carregando', 'Buscando informações do condomínio.'],
    error: ['Algo deu errado', 'Não conseguimos concluir a solicitação.'],
    success: ['Tudo certo', 'A alteração foi salva.'],
    offline: ['Sem conexão', 'Confira a conexão e tente novamente.'],
    denied: ['Acesso restrito', 'Este recurso não faz parte do seu perfil.'],
    expired: ['Sessão expirada', 'Entre novamente para continuar.'],
    empty: ['Nenhum registro', 'Os próximos registros aparecerão aqui.'],
  }[k] || ['Página indisponível', 'Volte para o início.'];
  return (
    '<div class="center">' +
    art(
      k === 'success'
        ? 'feliz'
        : k === 'loading' || k === 'empty'
          ? 'sono'
          : k === 'denied'
            ? 'alerta'
            : k === 'offline' || k === 'error'
              ? 'triste'
              : 'duvida',
    ) +
    '</div>' +
    head('Estado do aplicativo', ...d) +
    (k === 'loading'
      ? '<div class="loading"></div><div class="loading" style="width:65%"></div>'
      : '') +
    (k === 'expired'
      ? btn('Entrar novamente', 'logout', 'primary')
      : act(['offline', 'error'].includes(k) ? 'Tentar novamente' : 'Ir para o início', 'home'))
  );
}
function other(p, id) {
  const evolution = evolutionPage(p, id);
  if (evolution !== null) return evolution;
  if (p === 'home') return home();
  if (p === 'services') return services();
  if (p === 'profile') return profile();
  if (p === 'report') return role !== 1 ? report() : state('denied');
  if (p === 'qr') {
    let r = get('visits', id);
    return allowed('visits') &&
      r &&
      visible('visits', r) &&
      ['Autorizado', 'Entrou'].includes(r.status)
      ? qr(+id)
      : state('denied');
  }
  if (p === 'calendar' || p === 'reserve') {
    if (!allowed('spaces') || role === 1 || !get('spaces', id)) return state('denied');
    return p === 'calendar' ? calendar(id) : reserve(id);
  }
  if (p === 'scan')
    return role === 1 || role === 3
      ? head(
          'Portaria',
          'Validar credencial',
          'Informe o código que aparece na credencial do visitante.',
        ) +
          tip('Leitura ilustrativa · a demonstração usa digitação manual.') +
          '<form data-form="scan"><label>Código da credencial<input name="codigo" placeholder="LUM-V0001" required></label><button class="primary">Consultar autorização</button></form>' +
          act('Buscar por nome ou documento', 'list/visits', 'outline')
      : state('denied');
  if (p === 'instructions') {
    let r = get('bills', id);
    if (!allowed('bills') || !r || !visible('bills', r)) return state('denied');
    return (
      head('Financeiro', 'Como pagar', r.descricao) +
      '<div class="card">' +
      kv('Apartamento', fmt('unidade', r.unidade)) +
      kv('Valor', mono(r.valor)) +
      kv('Vencimento', fmt('vencimento', r.vencimento)) +
      '</div>' +
      tip(
        'Demonstração · em produção, utilize os dados de Pix ou boleto fornecidos pela administração. Nenhuma transação é realizada aqui.',
      ) +
      btn(role === 0 ? 'Informar pagamento' : 'Registrar pagamento', 'pay|' + id, 'primary')
    );
  }
  if (p === 'payment') {
    let r = get('bills', id);
    if (!allowed('bills') || !r || !visible('bills', r) || r.status === 'Paga')
      return state('denied');
    return (
      head('Financeiro', 'Informar pagamento', r.descricao) +
      kv('Valor da cobrança', mono(r.valor)) +
      '<form data-form="payment">' +
      field('formaPagamento', 'Pix') +
      field('dataPagamento', day) +
      tip('Evolução proposta · o lançamento aguarda conferência da administração.') +
      '<button class="primary">Enviar para conferência</button></form>'
    );
  }
  if (p === 'notifications') {
    let rows = [];
    for (let m of ['parcels', 'books', 'issues', 'links'])
      if (allowed(m))
        for (let r of db[m].filter((x) => visible(m, x)))
          rows.push(
            row(
              title(m, r),
              r.status + ' · ' + summary(m, r),
              'detail/' + m + '/' + r.id,
              S[m][2],
            ),
          );
    return (
      head('Minha conta', 'Notificações') +
      tip('Evolução proposta · atualizações do cenário local.') +
      rows.join('')
    );
  }
  if (p === 'editprofile' || p === 'security')
    return (
      head('Minha conta', p === 'security' ? 'Segurança' : 'Editar perfil') +
      tip('Evolução proposta · atualização da própria conta.') +
      '<form data-form="' +
      p +
      '">' +
      (p === 'security'
        ? field('senha', '', { label: 'Nova senha de demonstração' })
        : ['nome', 'telefone', 'email'].map((k) => field(k, me()[k])).join('')) +
      '<button class="primary">Salvar alterações</button></form>'
    );
  if (p === 'settings')
    return (
      head('Minha conta', 'Configurações') +
      row(
        'Preferências de avisos',
        db.prefs[uid] === false ? 'Desativados' : 'Ativados',
        'preferences',
        'bell',
      ) +
      row('Estados do aplicativo', 'Explorar feedbacks e recuperação', 'states', 'grid') +
      (role === 3
        ? row(
            'Configurações administrativas',
            'Orientação de primeiro acesso',
            'adminsettings',
            'grid',
          ) + row('Histórico administrativo', 'Eventos desta demonstração', 'audit', 'clock')
        : '')
    );
  if (p === 'preferences')
    return (
      head('Configurações', 'Avisos do aplicativo') +
      tip('Preferência conceitual salva neste dispositivo.') +
      btn(db.prefs[uid] === false ? 'Ativar avisos' : 'Desativar avisos', 'toggle', 'primary')
    );
  if (p === 'adminsettings')
    return role === 3
      ? head('Administrador', 'Configurações administrativas') +
          tip('Evolução proposta · mensagens exibidas na demonstração.') +
          '<form data-form="adminsettings"><label>Orientação de primeiro acesso<textarea name="orientacao" required maxlength="180">' +
          E(
            db.orientacao ||
              'Seu pedido de vínculo foi encaminhado. O síndico pode analisá-lo em Serviços → Vínculos.',
          ) +
          '</textarea></label><button class="primary">Salvar orientação</button></form>'
      : state('denied');
  if (p === 'audit')
    return role === 3
      ? head('Administração', 'Histórico administrativo') +
          tip('Trilha conceitual de ações realizadas neste navegador.') +
          (db.log.length
            ? '<div class="timeline">' +
              db.log.map((x) => '<p>' + E(x) + '</p>').join('') +
              '</div>'
            : empty('Sem ações registradas'))
      : state('denied');
  if (p === 'states')
    return (
      head('Demonstração', 'Estados do aplicativo') +
      [
        ['empty', 'Vazio'],
        ['loading', 'Carregamento'],
        ['error', 'Erro'],
        ['success', 'Sucesso'],
        ['denied', 'Ação não autorizada'],
        ['expired', 'Sessão expirada'],
        ['offline', 'Falha de conexão'],
      ]
        .map(([k, t]) => row(t, 'Visualizar estado', 'state/' + k, 'grid'))
        .join('')
    );
  if (p === 'state') return state(id);
  return state('denied');
}
