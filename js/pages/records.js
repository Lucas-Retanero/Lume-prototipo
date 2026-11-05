function rows(m) {
  let rs = db[m].filter(
    (r) =>
      visible(m, r) &&
      (filter === 'Todos' ||
        effective(m, r) === filter ||
        (filter === 'Histórico' &&
          [
            'Retirada',
            'Finalizada',
            'Saiu',
            'Cancelada',
            'Recusada',
            'Resolvida',
            'Paga',
            'Conferido',
          ].includes(r.status))) &&
      norm([title(m, r), summary(m, r), r.status, r.documento].join(' ')).includes(
        norm(search),
      ),
  );
  return rs.length
    ? rs
        .map((r) =>
          row(
            title(m, r),
            effective(m, r) + ' · ' + summary(m, r),
            'detail/' + m + '/' + r.id,
            S[m][2],
          ),
        )
        .join('')
    : empty('Nenhum registro encontrado');
}
function effective(m, r) {
  return m === 'bills' && r.status !== 'Paga' && r.vencimento < day ? 'Vencida' : r.status;
}
function list(m) {
  let statuses = [
    ...new Set([
      'Todos',
      ...db[m].filter((r) => visible(m, r)).map((r) => effective(m, r)),
      ...(m === 'bills' ? ['Pendente', 'Vencida'] : []),
      'Histórico',
    ]),
  ];
  return (
    head(roles[role], role === 2 && m === 'users' ? 'Moradores' : S[m][0]) +
    provenance(m) +
    (writableMod(m)
      ? act(
          m === 'books'
            ? 'Escolher espaço'
            : m === 'issues'
              ? 'Relatar ocorrência'
              : 'Adicionar ' + S[m][1].toLowerCase(),
          m === 'books' ? 'list/spaces' : 'form/' + m,
        )
      : '') +
    (m === 'visits' && role === 1 ? act('Validar credencial', 'scan') : '') +
    '<label>Buscar<input id="search" type="search" placeholder="Buscar em ' +
    S[m][0].toLowerCase() +
    '" value="' +
    E(search) +
    '"></label><div class="chips">' +
    statuses
      .map((s) => btn(E(s), 'filter|' + s, 'chip ' + (s === filter ? 'on' : '')))
      .join('') +
    '</div><div id="results">' +
    rows(m) +
    '</div>'
  );
}
function linked(m, id) {
  if (!allowed(m)) return '';
  return db[m]
    .filter(id)
    .filter((r) => visible(m, r))
    .map((r) =>
      row(title(m, r), r.status + ' · ' + summary(m, r), 'detail/' + m + '/' + r.id, S[m][2]),
    )
    .join('');
}
function canEdit(m, r) {
  if (!visible(m, r)) return false;
  const extra = expandedEdit(m, r);
  if (extra !== null) return extra;
  if (m === 'pays' && r.status === 'Conferido') return false;
  if (m === 'users') return role === 3 || (role === 2 && r.papel === 'Morador');
  if (role === 0)
    return (
      ['cars', 'deps', 'pets', 'visits'].includes(m) &&
      visible(m, r) &&
      !['Arquivado', 'Entrou'].includes(r.status)
    );
  if (role === 1) return m === 'parcels' && r.status === 'Na portaria';
  return writableMod(m) || (role === 2 && m === 'condos');
}
function transitions(m, r) {
  if (!visible(m, r) || r.status === 'Arquivado') return [];
  let s = r.status;
  const a = [];
  if (m === 'visits') {
    if ([0, 3].includes(role) && ['Cadastrado', 'Cancelada', 'Saiu'].includes(s))
      a.push(['Autorizar visita', 'Autorizado']);
    if ([0, 3].includes(role) && s === 'Autorizado')
      a.push(['Cancelar autorização', 'Cancelada']);
    if ([1, 3].includes(role) && s === 'Autorizado')
      a.push(['Validar e registrar entrada', 'Entrou']);
    if ([1, 3].includes(role) && s === 'Entrou') a.push(['Registrar saída', 'Saiu']);
  }
  if (m === 'books') {
    if (role >= 2 && s === 'Aguardando')
      a.push(['Aprovar reserva', 'Aprovada'], ['Recusar reserva', 'Recusada']);
    if (role !== 1 && ['Aguardando', 'Aprovada'].includes(s))
      a.push(['Cancelar reserva', 'Cancelada']);
  }
  if (m === 'parcels' && [1, 3].includes(role) && s === 'Na portaria')
    a.push(['Confirmar retirada', 'Retirada']);
  if (m === 'issues' && role >= 2 && s !== 'Resolvida')
    a.push([
      s === 'Aberta' ? 'Iniciar análise' : 'Marcar como resolvida',
      s === 'Aberta' ? 'Em análise' : 'Resolvida',
    ]);
  if (m === 'links' && role >= 2 && s === 'Aguardando')
    a.push(['Aprovar vínculo', 'Aprovado'], ['Recusar vínculo', 'Recusado']);
  if (m === 'pays' && role >= 2 && s === 'Em conferência')
    a.push(['Conferir pagamento', 'Conferido']);
  if (
    [
      'condos',
      'units',
      'spaces',
      'costs',
      'bills',
      'parcels',
      'issues',
      'cars',
      'pets',
      'deps',
    ].includes(m) &&
    r.status !== 'Arquivado' &&
    (role === 3 ||
      (role === 2 && ['units', 'spaces', 'costs', 'bills', 'issues'].includes(m)) ||
      (role === 0 && ['cars', 'pets', 'deps'].includes(m)))
  )
    a.push(['Arquivar registro', 'Arquivado']);
  if (m === 'users' && role === 3 && r.id !== uid)
    a.push([
      s === 'Ativo' ? 'Desativar conta' : 'Reativar conta',
      s === 'Ativo' ? 'Desativado' : 'Ativo',
    ]);
  return [...a, ...expandedTransitions(m, r)];
}
function detail(m, r) {
  let links = '',
    extras = '';
  if (m === 'units') {
    links +=
      role >= 2
        ? linked('users', (x) => x.unidade == r.id)
        : row(me().nome, 'Moradora vinculada · evolução proposta', 'profile', 'person');
    links += linked('bills', (x) => x.unidade == r.id);
  }
  if (m === 'condos') links += linked('units', (x) => x.cond == r.id);
  if (m === 'visits' && r.ultimaVisita)
    extras += kv('Última visita', fmt('data', r.ultimaVisita));
  if (m === 'spaces') {
    extras +=
      '<div class="artroom"><svg viewBox="0 0 220 90" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 78h180M37 78V29L108 9l71 20v49M52 78V36h33v42m9 0V36h34v42m10 0V36h25v42M28 30l80-26 80 26M29 84h158"/></svg><small>ESPAÇO DE CONVIVÊNCIA</small></div>';
    if (role !== 1 && r.status === 'Ativa')
      extras += act('Consultar disponibilidade', 'calendar/' + r.id);
    links += linked('books', (x) => x.area == r.id);
  }
  if (m === 'visits' && ['Autorizado', 'Entrou'].includes(r.status))
    extras += act('Ver credencial ilustrativa', 'qr/' + r.id);
  if (m === 'bills') {
    links += linked('pays', (x) => x.cobranca == r.id);
    if (r.status !== 'Paga') extras += act('Instruções de pagamento', 'instructions/' + r.id);
  }
  if (m === 'users' && role === 3) extras += btn('Alterar permissões', 'permission|' + r.id);
  let fields = S[m][3].split(' ').filter((k) => r[k] != null && r[k] !== '' && k !== 'foto');
  let vals = fields
    .map((k) => {
      let lab = m === 'issues' && k === 'usuario' ? 'Solicitante' : names[k] || k;
      if (rel[k] && allowed(rel[k]) && get(rel[k], r[k]) && visible(rel[k], get(rel[k], r[k])))
        return row(fmt(k, r[k]), lab, 'detail/' + rel[k] + '/' + r[k], S[rel[k]][2]);
      return kv(lab, fmt(k, r[k]));
    })
    .join('');
  return (
    head(S[m][1] + '  /  Nº ' + String(r.id).padStart(3, '0'), title(m, r)) +
    badge(effective(m, r)) +
    provenance(m) +
    extras +
    '<div class="card">' +
    vals +
    '</div>' +
    extraDetails(m, r) +
    transitions(m, r)
      .map(([label, s]) => btn(label, 'confirm|' + m + '|' + r.id + '|' + s, 'primary'))
      .join('') +
    (canEdit(m, r)
      ? act('Editar ' + S[m][1].toLowerCase(), 'form/' + m + '/' + r.id, 'outline')
      : '') +
    (links ? '<h2>Relacionados</h2>' + links : '') +
    '<h2>Histórico</h2><div class="timeline">' +
    (r.hist?.length
      ? r.hist
      : [
          r.criada || r.recebida
            ? 'Registro de ' + fmt('data', r.criada || r.recebida)
            : 'Registro inicial da demonstração.',
        ]
    )
      .map((t) => '<p>' + E(t) + '</p>')
      .join('') +
    '</div>' +
    (['books', 'visits', 'issues', 'parcels'].includes(m)
      ? note('Evolução proposta · histórico de eventos e identificação do responsável.')
      : '')
  );
}
