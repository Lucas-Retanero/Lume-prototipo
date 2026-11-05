function metric(value, label, destination, ic = 'grid') {
  return act(
    '<span class="metric-icon">' +
      icon(ic) +
      '</span><b>' +
      E(value) +
      '</b><span>' +
      E(label) +
      '</span><small>Ver registros →</small>',
    destination,
    'stat-card',
  );
}
function adminHome() {
  const inScope = (m) => db[m].filter((r) => visible(m, r));
  const invoices = inScope('bills').filter((r) => !['Paga', 'Arquivado'].includes(r.status));
  const approvals =
    inScope('links').filter((r) => r.status === 'Aguardando').length +
    inScope('books').filter((r) => r.status === 'Aguardando').length;
  const outstanding = invoices.reduce(
    (sum, r) =>
      sum +
      Number(r.valor) -
      db.pays
        .filter((p) => p.cobranca === r.id && p.status === 'Conferido')
        .reduce((sum, p) => sum + Number(p.valor), 0),
    0,
  );
  return (
    head(
      'Administração · visão geral',
      'Tudo sob o seu cuidado.',
      'Condomínios, pessoas e conteúdo em uma visão integrada.',
    ) +
    '<div class="admin-intro"><div><span class="ey">Central de administração</span><h2>Uma gestão próxima.<br>Um condomínio bem cuidado.</h2><p>Revise as solicitações, acompanhe a operação e mantenha o site atualizado.</p>' +
    act('Abrir central administrativa', 'admin', 'primary') +
    '</div>' +
    art('feliz', '') +
    '</div>' +
    '<div class="stats">' +
    metric(
      inScope('condos').filter((r) => r.status === 'Ativo').length,
      'Condomínios ativos',
      'list/condos',
      'building',
    ) +
    metric(
      inScope('users').filter((r) => r.status === 'Ativo').length,
      'Contas ativas',
      'list/users',
      'person',
    ) +
    metric(approvals, 'Aprovações pendentes', 'approvals', 'check') +
    metric(mono(outstanding), 'Saldo a receber', 'list/bills', 'wallet') +
    '</div>' +
    '<div class="admin-columns"><section><div class="split"><h2>Prioridades de hoje</h2>' +
    badge('04 nov · demonstração') +
    '</div>' +
    row('Aprovações', approvals + ' solicitações aguardando análise', 'approvals', 'check') +
    row(
      'Central de suporte',
      inScope('tickets').filter((r) => r.status !== 'Resolvida').length +
        ' solicitações em aberto',
      'list/tickets',
      'flag',
    ) +
    row(
      'Pagamentos',
      inScope('pays').filter((r) => r.status === 'Em conferência').length +
        ' aguardando conferência',
      'list/pays',
      'wallet',
    ) +
    '</section><section class="editorial-card"><span class="ey">Site & comunicação</span><h2>O Lume também é web.</h2><p>Edite páginas, revise o conteúdo e publique para os visitantes do site.</p>' +
    act('Gerenciar conteúdo', 'list/pages', 'outline') +
    act('Ver site público', 'website', 'quiet') +
    '</section></div>' +
    '<h2>Atalhos de gestão</h2><div class="grid">' +
    tile('Permissões', 'permissions', 'lock') +
    tile('Regras do condomínio', 'policies', 'cal') +
    tile('Manutenções', 'list/maintenance', 'sun') +
    tile('Auditoria', 'audit', 'clock') +
    '</div>'
  );
}
function adminCenter() {
  if (role !== 3) return state('denied');
  const groups = [
    ['Condomínios e pessoas', ['condos', 'units', 'users', 'links']],
    [
      'Operação e convivência',
      ['spaces', 'books', 'visits', 'parcels', 'issues', 'maintenance'],
    ],
    ['Financeiro', ['bills', 'pays', 'costs']],
    ['Site e atendimento', ['pages', 'notices', 'tickets']],
    ['Cadastros complementares', ['cars', 'deps', 'pets']],
  ];
  return (
    head(
      'Administrador',
      'Central administrativa',
      'Todos os módulos do protótipo, organizados por atividade.',
    ) +
    groups
      .map(
        ([label, items]) =>
          '<section class="module-group"><h2>' +
          label +
          '</h2><div class="grid">' +
          items.map((m) => tile(S[m][0], 'list/' + m, S[m][2])).join('') +
          '</div></section>',
      )
      .join('') +
    '<h2>Governança do sistema</h2><div class="grid">' +
    tile('Permissões por perfil', 'permissions', 'lock') +
    tile('Regras de negócio', 'policies', 'cal') +
    tile('Configurações do site', 'siteconfig', 'grid') +
    tile('Histórico administrativo', 'audit', 'clock') +
    tile('Mapa das entidades', 'entities', 'link') +
    tile('Prévia do site', 'website', 'home') +
    '</div>'
  );
}
function approvalsPage() {
  if (role < 2) return state('denied');
  return (
    head('Gestão', 'Central de aprovações', 'Analise os vínculos e as reservas pendentes.') +
    ['links', 'books', 'pays']
      .map((m) => {
        const items = db[m].filter(
          (r) => visible(m, r) && ['Aguardando', 'Em conferência'].includes(r.status),
        );
        return (
          '<h2>' +
          S[m][0] +
          ' <span class="count">' +
          items.length +
          '</span></h2>' +
          (items.length
            ? items
                .map((r) =>
                  row(title(m, r), summary(m, r), 'detail/' + m + '/' + r.id, S[m][2]),
                )
                .join('')
            : '<p class="sub">Tudo em dia nesta categoria.</p>')
        );
      })
      .join('')
  );
}
